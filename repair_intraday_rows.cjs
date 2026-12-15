#!/usr/bin/env node
/* eslint-disable no-console */
/**
 * repair_intraday_rows.cjs   (2026-12-15)
 * ===========================================================================
 * Repairs rows that the Daily cron wrote from INTRADAY prices (2026-12-01 and
 * 2026-12-02: runs landed at 11:39 and 13:15 ET, before the close, and no
 * post-close FULL run ever re-recorded them; BACKUP runs exit when the row exists).
 * Overwrites them IN PLACE with official closes, then re-chains every later row.
 *
 * WHAT IT TOUCHES (UPDATE only: no insert, no delete)
 *   Fix set = the --dates rows (intraday) + the NEXT business day after the last of
 *   them (its stored daily_change_pct was measured off the intraday prior prices).
 *   On each fix-set row:
 *     portfolio_holdings : price (close), daily_change_pct, market_value, weight_pct
 *     daily_snapshots    : spy_value, spy_cumulative_return_pct, spy_rsi, rsi_signal,
 *                          technicals (all fields derived from closes), portfolio_value,
 *                          daily_return_pct, cumulative_return_pct, portfolio[].weight_pct,
 *                          macro_signals.spy.{price,pct_off_ath} + macro_signals.rsi
 *                          (the two duplicates of the SPY price / RSI; every other
 *                          macro key is left alone)
 *   RE-CHAIN: every stored row after the fix set, up to the last row (2026-12-14):
 *     portfolio_value, daily_return_pct, cumulative_return_pct, portfolio[].weight_pct,
 *     and holdings weight_pct / market_value. Prices and daily_change_pct on those
 *     days are already correct and are NOT changed (each is proven to be a one-session
 *     move before anything is written).
 *   NEVER changed: id, created_at, narrative / polymarket / bullish signals, momentum_*,
 *     portfolio_version, portfolio[].category / target_weight_pct / adjustments, shares,
 *     signal_sources, tickers, and the signals table.
 *
 * MATH (identical to the cron / backfill_gap_closes.cjs)
 *   move(t)  = round2((px_today / px_prev - 1) * 100)      px_prev = prior row's stored price
 *   daily    = round2(sum(mv*(1+move)) / sum(mv) - 1)       value = round2(prev_value*(1+daily/100))
 *   weight   = round2(mv'/sum(mv') * 100)                   mv    = round2(weight/100*value)
 *   cum      = round2((value-100000)/1000)                  spyCum = round2((spy-733.24)/733.24*100)
 *   spy_rsi  = cron calculateRSI() on the last 250 TD closes up to the date
 *   technicals = cron computeDMAs() on the last 265 TD closes up to the date
 *
 * SAFETY (every abort happens before any write)
 *   - any row dated after 2026-12-14 (the v3.17 Dec-15 row) -> abort
 *   - portfolio_version or ticker set changes inside the window -> abort
 *   - a Twelve Data close missing for any window date -> abort
 *   - a target row (snapshot or its holdings) missing -> abort
 *   - --dates must be consecutive weekdays, directly after a stored row
 *   - replay proof: every stored row (bad ones too) is reproduced exactly from its
 *     original prior row with the model above, so the model IS the cron's
 *   - stored prices on every NON-fix row match TD closes within 0.15%
 *   - the corrected chain is self-verified in memory before the first write
 *   - the write path needs SUPABASE_SERVICE_KEY; --apply refuses without it
 *   - --apply saves a full backup file and prints a RESTORE_JSON line per row
 *     (original values of every field it changes), then re-reads the DB and checks
 *     every column of every row in the window (untouched ones must be byte-identical)
 *   - idempotent: a second run finds nothing to change
 *
 * USAGE (repo root; reads .env.local like the other backfills)
 *   node repair_intraday_rows.cjs --dates=2026-12-01,2026-12-02            # dry run
 *   node repair_intraday_rows.cjs --dates=2026-12-01,2026-12-02 --apply    # write
 *
 * TEST HOOKS (dry run only; --apply refuses them)
 *   --series-file=PATH   JSON {SYMBOL: [{date, close}, ...]} used instead of Twelve Data
 *   SUPABASE_READ_KEY    read-only key used when SUPABASE_SERVICE_KEY is absent
 */

const fs = require('fs')
const path = require('path')

const STARTING_VALUE = 100000
const SPY_INCEPTION_EXPECTED = 733.24
const MAX_CHAIN_DATE = '2026-12-14'   // last row this repair may touch; the v3.17 Dec-15 row must not exist yet
const SOURCE_TOL_PCT = 0.15           // stored price vs TD close on rows that are NOT being fixed, %
const ONE_DAY_TOL_PP = 0.15           // stored daily_change_pct vs TD one-session move, pp (re-chained rows)
const REPLAY_TOL_PP = 0.011           // replayed vs stored daily_return_pct
const REPLAY_TOL_USD = 0.05           // replayed vs stored portfolio_value
const KEEP_PX_TOL = 0.011             // a stored price/SPY within this of the close is already the close: keep it
const TD_PACE_MS = 8000               // Twelve Data free tier: 8 calls/min

// --- column classification (abort on anything unlisted) ---------------------
const SNAP_DB_GENERATED = new Set(['id', 'created_at'])
const SNAP_PATCHED = new Set([
  'portfolio_value', 'spy_value', 'daily_return_pct', 'cumulative_return_pct',
  'spy_cumulative_return_pct', 'portfolio', 'technicals', 'spy_rsi', 'rsi_signal', 'macro_signals',
])
const SNAP_LEFT_ALONE = new Set([
  'snapshot_date', 'portfolio_version', 'momentum_value', 'momentum_cumulative_return_pct',
  'momentum_daily_return_pct', 'momentum_members',
  'polymarket_signals', 'narrative_signals', 'bullish_assets',
])
const HOLD_DB_GENERATED = new Set(['id', 'created_at'])
const HOLD_PATCHED = new Set(['weight_pct', 'price', 'market_value', 'daily_change_pct'])
const HOLD_LEFT_ALONE = new Set(['snapshot_date', 'ticker', 'shares', 'signal_sources'])

// --- args -------------------------------------------------------------------
function arg(name) {
  const hit = process.argv.find((a) => a.startsWith('--' + name + '='))
  return hit ? hit.slice(name.length + 3) : null
}
const FLAG = (name) => process.argv.includes('--' + name)
const APPLY = FLAG('apply')
const SERIES_FILE = arg('series-file')

function die(msg) {
  console.error('\nABORT: ' + msg + '\nNothing written.')
  process.exit(1)
}

const TARGETS = (arg('dates') || '').split(',').map((s) => s.trim()).filter(Boolean).sort()
if (!TARGETS.length || TARGETS.some((d) => !/^\d{4}-\d{2}-\d{2}$/.test(d))) {
  die('--dates=YYYY-MM-DD[,YYYY-MM-DD...] is required (the intraday rows, e.g. 2026-12-01,2026-12-02).')
}
if (APPLY && SERIES_FILE) die('--series-file is a dry-run test hook; --apply refuses it.')

// --- env --------------------------------------------------------------------
function loadEnv(p) {
  const out = {}
  if (!fs.existsSync(p)) return out
  for (const line of fs.readFileSync(p, 'utf8').split('\n')) {
    const t = line.trim()
    if (!t || t.startsWith('#')) continue
    const i = t.indexOf('=')
    if (i < 0) continue
    let v = t.slice(i + 1).trim()
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1)
    out[t.slice(0, i).trim()] = v
  }
  return out
}
const env = { ...loadEnv(path.join(process.cwd(), '.env.local')), ...process.env }
const URL_ = env.VITE_SUPABASE_URL || env.SUPABASE_URL
const SERVICE_KEY = env.SUPABASE_SERVICE_KEY
const KEY = SERVICE_KEY || (!APPLY ? env.SUPABASE_READ_KEY : null)
const TD_KEY = env.TWELVE_DATA_KEY
if (!URL_) die('VITE_SUPABASE_URL / SUPABASE_URL not set.')
if (APPLY && !SERVICE_KEY) die('--apply needs SUPABASE_SERVICE_KEY.')
if (!KEY) die('SUPABASE_SERVICE_KEY not set (dry run may use SUPABASE_READ_KEY).')
if (!TD_KEY && !SERIES_FILE) die('TWELVE_DATA_KEY not set.')

// Reuse the cron's own math so RSI / technicals match a live night exactly.
const cronPath = path.join(process.cwd(), 'server', 'daily-cron.cjs')
if (!fs.existsSync(cronPath)) die('server/daily-cron.cjs not found — run from the repo root.')
const { calculateRSI, getRSISignal, computeDMAs } = require(cronPath)

// --- supabase REST (reads: any key; the single write verb is guarded) -------
const HEADERS = { apikey: KEY, 'Content-Type': 'application/json' }
if (!String(KEY).startsWith('sb_publishable_')) HEADERS.Authorization = 'Bearer ' + KEY
async function sbGet(table, qs) {
  const res = await fetch(URL_ + '/rest/v1/' + table + '?' + qs, { headers: HEADERS })
  if (!res.ok) throw new Error('GET ' + table + ' -> ' + res.status + ' ' + (await res.text()))
  return res.json()
}
async function sbPatchById(table, id, extraQs, body) {
  if (!APPLY || !SERVICE_KEY) throw new Error('internal: write attempted without --apply + SUPABASE_SERVICE_KEY')
  const wh = { apikey: SERVICE_KEY, 'Content-Type': 'application/json', Prefer: 'return=representation' }
  if (!SERVICE_KEY.startsWith('sb_publishable_')) wh.Authorization = 'Bearer ' + SERVICE_KEY
  const qs = 'id=eq.' + encodeURIComponent(id) + (extraQs ? '&' + extraQs : '')
  const res = await fetch(URL_ + '/rest/v1/' + table + '?' + qs, { method: 'PATCH', headers: wh, body: JSON.stringify(body) })
  if (!res.ok) throw new Error('PATCH ' + table + '?' + qs + ' -> ' + res.status + ' ' + (await res.text()))
  const out = await res.json()
  if (!Array.isArray(out) || out.length !== 1) throw new Error('PATCH ' + table + '?' + qs + ': expected 1 row updated, got ' + (out && out.length))
  return out[0]
}

// --- Twelve Data ------------------------------------------------------------
async function tdSeries(symbol) {
  const url = 'https://api.twelvedata.com/time_series?symbol=' + encodeURIComponent(symbol) + '&interval=1day&outputsize=300&apikey=' + TD_KEY
  let res = await fetch(url)
  if (res.status === 429) {
    console.warn('  TD ' + symbol + ': 429, backing off 60s once')
    await new Promise((r) => setTimeout(r, 60000))
    res = await fetch(url)
  }
  if (!res.ok) throw new Error('Twelve Data ' + symbol + ': HTTP ' + res.status)
  const data = await res.json()
  if (data && data.status && data.status !== 'ok') throw new Error('Twelve Data ' + symbol + ': ' + data.status + ' ' + (data.message || ''))
  const series = ((data && data.values) || [])
    .map((v) => ({ date: String(v.datetime).slice(0, 10), close: parseFloat(v.close) }))
    .filter((p) => p.date && Number.isFinite(p.close))
    .reverse()
  if (!series.length) throw new Error('Twelve Data ' + symbol + ': no values')
  return series
}

// --- helpers ----------------------------------------------------------------
const r2 = (x) => Math.round(x * 100) / 100
const pad = (s, n) => String(s).padEnd(n)
const lpad = (s, n) => String(s).padStart(n)
const sgn = (x, d = 2) => (x >= 0 ? '+' : '') + Number(x).toFixed(d)
const clone = (x) => (x == null ? x : JSON.parse(JSON.stringify(x)))
// order-insensitive for object keys (Postgres jsonb reorders keys), order-sensitive for arrays
const canon = (x) => (Array.isArray(x) ? x.map(canon) : x && typeof x === 'object' ? Object.fromEntries(Object.keys(x).sort().map((k) => [k, canon(x[k])])) : x)
const same = (a, b) => JSON.stringify(canon(a)) === JSON.stringify(canon(b))
const isWeekday = (d) => { const wd = new Date(d + 'T12:00:00Z').getUTCDay(); return wd !== 0 && wd !== 6 }
function bizNext(d) {
  const x = new Date(d + 'T12:00:00Z')
  do { x.setUTCDate(x.getUTCDate() + 1) } while (x.getUTCDay() === 0 || x.getUTCDay() === 6)
  return x.toISOString().slice(0, 10)
}
function businessDaysBetween(a, b) {
  const out = []
  const d = new Date(a + 'T12:00:00Z')
  const end = new Date(b + 'T12:00:00Z')
  d.setUTCDate(d.getUTCDate() + 1)
  while (d < end) {
    if (d.getUTCDay() !== 0 && d.getUTCDay() !== 6) out.push(d.toISOString().slice(0, 10))
    d.setUTCDate(d.getUTCDate() + 1)
  }
  return out
}
function classify(keys, sets, label) {
  const unknown = keys.filter((k) => !sets.some((s) => s.has(k)))
  if (unknown.length) die(label + ': unclassified column(s): ' + unknown.join(', ') + '.\n  The schema changed. Classify each at the top of this file before writing.')
  console.log('  ' + label + ': all ' + keys.length + ' columns classified.')
}
// leaf-level diff of two JSON values -> ["path: old > new", ...]
function leafDiff(a, b, p = '') {
  if (a !== null && b !== null && typeof a === 'object' && typeof b === 'object') {
    const keys = [...new Set([...Object.keys(a), ...Object.keys(b)])]
    return keys.flatMap((k) => leafDiff(a[k], b[k], p ? p + '.' + k : k))
  }
  return same(a, b) ? [] : [p + ': ' + JSON.stringify(a) + ' > ' + JSON.stringify(b)]
}

// The cron's drift model (calculatePnL, same version + same tickers => DRIFT day).
// prev: { value, mv: {t: market_value} }   moves: {t: pct, rounded 2dp like daily_change_pct}
function driftStep(prev, moves, tickers) {
  let invested = 0, held = 0
  const mvRaw = {}
  for (const t of tickers) {
    const m = prev.mv[t]
    invested += m
    held += m * (1 + moves[t] / 100)
    mvRaw[t] = m * (1 + moves[t] / 100)
  }
  const daily = invested > 0 ? r2(((held - invested) / invested) * 100) : 0
  const value = r2(prev.value * (1 + daily / 100))
  const sum = tickers.reduce((s, t) => s + mvRaw[t], 0)
  const weight = {}, mv = {}
  for (const t of tickers) {
    weight[t] = sum > 0 ? r2((mvRaw[t] / sum) * 100) : 0
    mv[t] = r2((weight[t] / 100) * value)
  }
  return { daily, value, cum: r2(((value - STARTING_VALUE) / STARTING_VALUE) * 100), weight, mv }
}
function withWeights(portfolioJson, weight) {
  if (!Array.isArray(portfolioJson)) return portfolioJson
  return portfolioJson.map((p) => (p && weight[p.ticker] != null ? { ...p, weight_pct: weight[p.ticker] } : p))
}

// --- main -------------------------------------------------------------------
async function main() {
  console.log('='.repeat(88))
  console.log('REPAIR INTRADAY ROWS ' + TARGETS.join(', ') + '   ' + (APPLY ? 'APPLY (will write)' : 'DRY RUN (no writes)'))
  console.log('='.repeat(88))

  // --- targets must be consecutive weekdays
  for (const d of TARGETS) if (!isWeekday(d)) die(d + ' is a weekend.')
  for (let i = 1; i < TARGETS.length; i++) {
    if (bizNext(TARGETS[i - 1]) !== TARGETS[i]) die('--dates must be consecutive weekdays: ' + TARGETS[i - 1] + ' then ' + TARGETS[i] + '.')
  }
  const minD = TARGETS[0], maxD = TARGETS[TARGETS.length - 1]
  const NEXTD = bizNext(maxD)
  const FIX = [...TARGETS, NEXTD]
  if (maxD >= MAX_CHAIN_DATE) die('target ' + maxD + ' is not before ' + MAX_CHAIN_DATE + '.')

  // 1. load window
  const [first] = await sbGet('daily_snapshots', 'spy_value=not.is.null&select=snapshot_date,spy_value&order=snapshot_date.asc&limit=1')
  if (!first) die('no inception snapshot with spy_value')
  const SPY_INC = Number(first.spy_value)
  if (SPY_INC !== SPY_INCEPTION_EXPECTED) die('inception SPY is ' + SPY_INC + ', expected ' + SPY_INCEPTION_EXPECTED + '.')
  const [p0] = await sbGet('daily_snapshots', 'snapshot_date=lt.' + minD + '&select=snapshot_date&order=snapshot_date.desc&limit=1')
  if (!p0) die('no snapshot before ' + minD)
  const P0 = p0.snapshot_date
  const snaps = await sbGet('daily_snapshots', 'snapshot_date=gte.' + P0 + '&select=*&order=snapshot_date.asc')
  const holdsAll = await sbGet('portfolio_holdings', 'snapshot_date=gte.' + P0 + '&select=*&order=snapshot_date.asc,ticker.asc')
  const snapBy = Object.fromEntries(snaps.map((s) => [s.snapshot_date, s]))
  const holdBy = {}
  for (const h of holdsAll) (holdBy[h.snapshot_date] = holdBy[h.snapshot_date] || []).push(h)
  const timeline = snaps.map((s) => s.snapshot_date)
  const LAST = timeline[timeline.length - 1]

  console.log('\nCHECKS')
  // guard: nothing after the allowed last row (the v3.17 Dec-15 row must never be touched)
  const lateS = timeline.filter((d) => d > MAX_CHAIN_DATE)
  const lateH = Object.keys(holdBy).filter((d) => d > MAX_CHAIN_DATE)
  if (lateS.length || lateH.length) die('rows exist after ' + MAX_CHAIN_DATE + ' (snapshots [' + lateS.join(', ') + '], holdings [' + lateH.join(', ') + ']). The v3.17 rebalance row must not be re-chained: run this repair before the next cron writes.')
  console.log('  no snapshot or holdings row after ' + MAX_CHAIN_DATE + '; last row = ' + LAST + '.')

  // guard: target rows (and the next-day row) exist, with holdings
  const missingRows = FIX.filter((d) => !snapBy[d] || !(holdBy[d] && holdBy[d].length))
  if (missingRows.length) die('row(s) missing (snapshot or holdings): ' + missingRows.join(', '))
  // fix set must directly follow P0 in the stored timeline with no unlisted business day
  if (!same(timeline.slice(1, 1 + FIX.length), FIX)) die('stored timeline after ' + P0 + ' is ' + timeline.slice(1, 1 + FIX.length).join(',') + ', expected ' + FIX.join(',') + ' (gap or extra row).')
  for (let i = 1; i < timeline.length; i++) {
    const gap = businessDaysBetween(timeline[i - 1], timeline[i])
    if (gap.length) console.warn('  WARNING: no row for business day(s) ' + gap.join(', ') + ' between ' + timeline[i - 1] + ' and ' + timeline[i] + ' (holiday?).')
  }
  console.log('  window ' + timeline.join(' > '))
  console.log('  fix set ' + FIX.join(', ') + '  (' + TARGETS.join(', ') + ' intraday; ' + NEXTD + ' measured off them); re-chain ' + (timeline.slice(1 + FIX.length).join(', ') || 'none'))

  // guard: schema, version, tickers
  classify(Object.keys(snapBy[P0]), [SNAP_DB_GENERATED, SNAP_PATCHED, SNAP_LEFT_ALONE], 'daily_snapshots')
  classify(Object.keys(holdBy[P0][0]), [HOLD_DB_GENERATED, HOLD_PATCHED, HOLD_LEFT_ALONE], 'portfolio_holdings')
  const versions = [...new Set(snaps.map((s) => s.portfolio_version))]
  if (versions.length !== 1) die('portfolio_version changes inside the window: ' + versions.join(' | '))
  const tickers = holdBy[P0].map((h) => h.ticker).sort()
  for (const s of snaps) {
    const hs = holdBy[s.snapshot_date]
    const tk = hs.map((h) => h.ticker).sort().join(',')
    if (tk !== tickers.join(',')) die('ticker set differs on ' + s.snapshot_date + ': ' + tk + ' vs ' + tickers.join(','))
    if (new Set(hs.map((h) => h.ticker)).size !== hs.length) die('duplicate holdings rows on ' + s.snapshot_date)
  }
  console.log('  version ' + versions[0] + ', ' + tickers.length + ' tickers (' + tickers.join(' ') + ') constant across window; no duplicate rows.')
  const techTickers = Object.keys(snapBy[P0].technicals || {})
  if (!techTickers.length) die('prior row ' + P0 + ' has no technicals to mirror.')
  for (const d of FIX) {
    if (!same(Object.keys(snapBy[d].technicals || {}).sort(), techTickers.slice().sort())) die('technicals ticker set on ' + d + ' differs from ' + P0 + '.')
  }

  // 2. closes
  const symbols = [...new Set([...tickers, ...techTickers, 'SPY'])]
  const series = {}
  if (SERIES_FILE) {
    const all = JSON.parse(fs.readFileSync(SERIES_FILE, 'utf8'))
    console.log('\nCLOSES from --series-file ' + SERIES_FILE + ' (TEST HOOK, not Twelve Data)')
    for (const s of symbols) {
      if (!all[s]) die('series file has no ' + s)
      series[s] = all[s].map((p) => ({ date: p.date, close: Number(p.close) })).sort((a, b) => (a.date < b.date ? -1 : 1))
    }
  } else {
    console.log('\nTWELVE DATA: ' + symbols.length + ' series (' + symbols.join(' ') + '), ~' + Math.round((symbols.length - 1) * TD_PACE_MS / 1000) + 's paced')
    for (let i = 0; i < symbols.length; i++) {
      series[symbols[i]] = await tdSeries(symbols[i])
      const s = series[symbols[i]]
      console.log('  ' + pad(symbols[i], 6) + ' ' + s.length + ' rows, ' + s[0].date + ' .. ' + s[s.length - 1].date)
      if (i < symbols.length - 1) await new Promise((r) => setTimeout(r, TD_PACE_MS))
    }
  }
  const closeOn = (sym, d) => { const hit = series[sym].find((p) => p.date === d); return hit ? hit.close : null }
  const upTo = (sym, d, n) => series[sym].filter((p) => p.date <= d).slice(-n)
  for (const d of timeline) for (const sym of [...new Set([...tickers, 'SPY', ...(FIX.includes(d) ? techTickers : [])])]) {
    if (closeOn(sym, d) == null) die('Twelve Data has no ' + sym + ' close for ' + d)
  }
  console.log('  closes present for every ticker + SPY on every window date.')

  // 3. source identity on rows that are NOT being fixed
  console.log('\nSOURCE CHECK: stored price vs close on rows kept as-is (tolerance ' + SOURCE_TOL_PCT + '%)')
  const bad = []
  for (const s of snaps) {
    const d = s.snapshot_date
    if (TARGETS.includes(d)) continue
    let worst = { sym: '', dev: 0 }
    for (const h of holdBy[d]) {
      const dev = (h.price / closeOn(h.ticker, d) - 1) * 100
      if (Math.abs(dev) > Math.abs(worst.dev)) worst = { sym: h.ticker, dev }
      if (Math.abs(dev) > SOURCE_TOL_PCT) bad.push(d + ' ' + h.ticker + ' stored ' + h.price + ' vs close ' + closeOn(h.ticker, d) + ' (' + sgn(dev, 3) + '%)')
    }
    const spyDev = (s.spy_value / closeOn('SPY', d) - 1) * 100
    if (Math.abs(spyDev) > SOURCE_TOL_PCT) bad.push(d + ' SPY stored ' + s.spy_value + ' vs close ' + closeOn('SPY', d) + ' (' + sgn(spyDev, 3) + '%)')
    console.log('  ' + d + '  worst holding ' + pad(worst.sym, 5) + lpad(sgn(worst.dev, 3), 8) + '%   SPY ' + lpad(sgn(spyDev, 3), 8) + '%')
  }
  if (bad.length) die('stored prices disagree with closes on rows this repair does not fix:\n  ' + bad.join('\n  '))
  console.log('  OK.')

  // 4. replay proof: every stored row (the bad ones too) reproduces from its ORIGINAL prior row
  const fromStored = (s, hs) => ({
    date: s.snapshot_date,
    value: Number(s.portfolio_value),
    spy: Number(s.spy_value),
    cum: Number(s.cumulative_return_pct),
    mv: Object.fromEntries(hs.map((h) => [h.ticker, Number(h.market_value)])),
    price: Object.fromEntries(hs.map((h) => [h.ticker, Number(h.price)])),
    weight: Object.fromEntries(hs.map((h) => [h.ticker, Number(h.weight_pct)])),
  })
  console.log('\nREPLAY PROOF: stored daily_change_pct on the prior state must give each stored row\'s own daily / value')
  for (let i = 1; i < timeline.length; i++) {
    const d = timeline[i]
    const orig = fromStored(snapBy[timeline[i - 1]], holdBy[timeline[i - 1]])
    const chg = Object.fromEntries(holdBy[d].map((h) => [h.ticker, Number(h.daily_change_pct)]))
    const rp = driftStep(orig, chg, tickers)
    const dd = Math.abs(rp.daily - snapBy[d].daily_return_pct)
    const dv = Math.abs(rp.value - snapBy[d].portfolio_value)
    console.log('  ' + d + '  daily ' + lpad(sgn(rp.daily), 6) + ' vs ' + lpad(sgn(snapBy[d].daily_return_pct), 6) + '   value ' + lpad(rp.value.toFixed(2), 9) + ' vs ' + lpad(Number(snapBy[d].portfolio_value).toFixed(2), 9))
    if (dd > REPLAY_TOL_PP || dv > REPLAY_TOL_USD) {
      die('replay of ' + d + ' from ' + timeline[i - 1] + ' gives daily ' + rp.daily + ' / value ' + rp.value + ', stored ' + snapBy[d].daily_return_pct + ' / ' + snapBy[d].portfolio_value + '.\n  The drift model here does not match what the cron did on ' + d + ' (rebalance? manual edit?).')
    }
  }
  console.log('  OK: model reproduces every stored row.')

  // 5. walk the corrected chain
  let st = fromStored(snapBy[P0], holdBy[P0])
  const ops = []
  for (let i = 1; i < timeline.length; i++) {
    const d = timeline[i]
    const prevD = timeline[i - 1]
    const s = snapBy[d]
    const hs = holdBy[d]
    const isFix = FIX.includes(d)

    let moves, newPrice = null, snapPatch = {}, extra = null
    if (isFix) {
      newPrice = {}
      moves = {}
      for (const h of hs) {
        const t = h.ticker
        const close = closeOn(t, d)
        newPrice[t] = Math.abs(Number(h.price) - close) <= KEEP_PX_TOL ? Number(h.price) : r2(close)
        moves[t] = r2((newPrice[t] / st.price[t] - 1) * 100)
      }
    } else {
      moves = Object.fromEntries(hs.map((h) => [h.ticker, Number(h.daily_change_pct)]))
      let worst1 = { t: '', dev: 0 }
      for (const t of tickers) {
        const td = (closeOn(t, d) / closeOn(t, prevD) - 1) * 100
        const dev = moves[t] - td
        if (Math.abs(dev) > Math.abs(worst1.dev)) worst1 = { t, dev }
      }
      if (Math.abs(worst1.dev) > ONE_DAY_TOL_PP) {
        die(d + ' stored daily_change_pct for ' + worst1.t + ' differs from the close-to-close ' + prevD + '->' + d + ' move by ' + sgn(worst1.dev, 3) + 'pp — not a one-session move.\n  Re-chaining it would carry a wrong move.')
      }
      extra = worst1
    }

    const step = driftStep(st, moves, tickers)
    snapPatch.portfolio_value = step.value
    snapPatch.daily_return_pct = step.daily
    snapPatch.cumulative_return_pct = step.cum
    snapPatch.portfolio = withWeights(clone(s.portfolio), step.weight)

    if (isFix) {
      const spyClose = closeOn('SPY', d)
      const spy = Math.abs(Number(s.spy_value) - spyClose) <= KEEP_PX_TOL ? Number(s.spy_value) : r2(spyClose)
      snapPatch.spy_value = spy
      snapPatch.spy_cumulative_return_pct = r2(((spy - SPY_INC) / SPY_INC) * 100)
      const spySeries = upTo('SPY', d, 250)
      const rsi = spySeries.length >= 15 ? calculateRSI(spySeries) : null
      if (rsi == null) die('not enough SPY history for RSI on ' + d)
      snapPatch.spy_rsi = rsi
      snapPatch.rsi_signal = getRSISignal(rsi)
      const technicals = {}
      for (const t of techTickers) {
        const ser = upTo(t, d, 265)
        technicals[t] = ser.length ? computeDMAs(ser) : null
      }
      snapPatch.technicals = technicals
      const macro = clone(s.macro_signals)
      if (macro && typeof macro === 'object') {
        if (macro.spy) {
          const ath = Math.max(Number(macro.spy.ath) || 0, spy)
          macro.spy = { ...macro.spy, price: spy, pct_off_ath: r2(((spy - ath) / ath) * 100) }
        }
        if (macro.rsi) macro.rsi = { ...macro.rsi, value: rsi, signal: getRSISignal(rsi) }
      }
      snapPatch.macro_signals = macro
    }

    // keep only fields that actually change
    const snapOld = {}
    for (const k of Object.keys(snapPatch)) {
      if (same(snapPatch[k], s[k])) delete snapPatch[k]
      else snapOld[k] = s[k]
    }
    const holdOps = []
    for (const h of hs) {
      const t = h.ticker
      const patch = { weight_pct: step.weight[t], market_value: step.mv[t] }
      if (isFix) { patch.price = newPrice[t]; patch.daily_change_pct = moves[t] }
      const old = {}
      for (const k of Object.keys(patch)) {
        if (same(Number(patch[k]), Number(h[k]))) delete patch[k]
        else old[k] = Number(h[k])
      }
      if (Object.keys(patch).length) holdOps.push({ id: h.id, t, patch, old })
    }
    ops.push({
      d, isFix, snapId: s.id, snapPatch, snapOld, holdOps, step, moves, extra,
      prevPx: { ...st.price }, newPrice,
      oldRow: { daily: s.daily_return_pct, value: s.portfolio_value, cum: s.cumulative_return_pct, spy: s.spy_value, spyCum: s.spy_cumulative_return_pct, rsi: s.spy_rsi },
    })

    // advance state
    st = {
      date: d, value: step.value, cum: step.cum, mv: step.mv, weight: step.weight,
      price: isFix ? newPrice : st.price,
      spy: isFix ? snapPatch.spy_value ?? Number(s.spy_value) : Number(s.spy_value),
    }
    if (!isFix) st.price = Object.fromEntries(hs.map((h) => [h.ticker, Number(h.price)]))
  }

  // 6. self-verify the corrected chain in memory
  console.log('\nSELF-CHECK of the corrected chain (in memory, before any write)')
  let okChain = true
  let prevVal = Number(snapBy[P0].portfolio_value)
  for (const op of ops) {
    const val = op.step.value
    const exp = r2(prevVal * (1 + op.step.daily / 100))
    const sumMv = Object.values(op.step.mv).reduce((a, b) => a + b, 0)
    const sumW = Object.values(op.step.weight).reduce((a, b) => a + b, 0)
    const cumExp = r2(((val - STARTING_VALUE) / STARTING_VALUE) * 100)
    const problems = []
    if (Math.abs(exp - val) > 0.011) problems.push('value chain')
    if (Math.abs(cumExp - op.step.cum) > 0.011) problems.push('cum')
    // weights/mv are rounded to 2dp per ticker (7 tickers x 0.005pp), exactly like the cron, so allow that much slack
    if (Math.abs(sumMv - val) > val * 0.00035 + 0.05) problems.push('sum(mv) ' + sumMv.toFixed(2) + ' vs value')
    if (Math.abs(sumW - 100) > 0.04) problems.push('sum(weights) ' + sumW.toFixed(2))
    if (problems.length) okChain = false
    console.log('  ' + op.d + '  value ' + lpad(val.toFixed(2), 9) + '  sum(mv) ' + lpad(sumMv.toFixed(2), 9) + '  sum(w) ' + lpad(sumW.toFixed(2), 6) + (problems.length ? '  <-- ' + problems.join(', ') : ''))
    prevVal = val
  }
  if (!okChain) die('corrected chain failed its self-check.')
  console.log('  OK.')

  // 7. report
  for (const op of ops) {
    console.log('\n' + (op.isFix ? 'FIX     ' : 'RECHAIN ') + op.d + (TARGETS.includes(op.d) ? '  (intraday row)' : op.isFix ? '  (next-day row, measured off intraday prices)' : ''))
    if (op.isFix) {
      console.log('  ' + pad('TICKER', 7) + lpad('PX old', 10) + lpad('PX new', 10) + lpad('MOVE old', 10) + lpad('MOVE new', 10) + lpad('MV old', 11) + lpad('MV new', 11) + lpad('WT old', 8) + lpad('WT new', 8))
      for (const t of tickers) {
        const h = holdBy[op.d].find((x) => x.ticker === t)
        console.log('  ' + pad(t, 7) + lpad(Number(h.price).toFixed(2), 10) + lpad(op.newPrice[t].toFixed(2), 10) + lpad(sgn(h.daily_change_pct), 10) + lpad(sgn(op.moves[t]), 10) + lpad(Number(h.market_value).toFixed(2), 11) + lpad(op.step.mv[t].toFixed(2), 11) + lpad(Number(h.weight_pct).toFixed(2), 8) + lpad(op.step.weight[t].toFixed(2), 8))
      }
    } else {
      console.log('  prices / daily_change_pct unchanged (one-session move proven, worst ' + op.extra.t + ' ' + sgn(op.extra.dev, 3) + 'pp vs close-to-close)')
      console.log('  ' + pad('TICKER', 7) + lpad('MV old', 11) + lpad('MV new', 11) + lpad('WT old', 8) + lpad('WT new', 8))
      for (const t of tickers) {
        const h = holdBy[op.d].find((x) => x.ticker === t)
        console.log('  ' + pad(t, 7) + lpad(Number(h.market_value).toFixed(2), 11) + lpad(op.step.mv[t].toFixed(2), 11) + lpad(Number(h.weight_pct).toFixed(2), 8) + lpad(op.step.weight[t].toFixed(2), 8))
      }
    }
    console.log('  snapshot fields changed:')
    const keys = Object.keys(op.snapPatch)
    if (!keys.length) console.log('    (none)')
    for (const k of keys) {
      if (k === 'technicals') {
        const dl = leafDiff(op.snapOld.technicals, op.snapPatch.technicals)
        console.log('    technicals: ' + dl.length + ' leaf change(s)' + (dl.length ? ':' : ''))
        for (const l of dl.slice(0, 80)) console.log('        ' + l)
        if (dl.length > 80) console.log('        ... +' + (dl.length - 80) + ' more')
      } else if (k === 'macro_signals') {
        for (const l of leafDiff(op.snapOld.macro_signals, op.snapPatch.macro_signals, 'macro_signals')) console.log('    ' + l)
      } else if (k === 'portfolio') {
        const dl = leafDiff(op.snapOld.portfolio, op.snapPatch.portfolio, 'portfolio').map((l) => l.replace(/^portfolio\.(\d+)\.weight_pct/, (m, i) => 'portfolio[' + (op.snapPatch.portfolio[i] && op.snapPatch.portfolio[i].ticker) + '].weight_pct'))
        for (const l of dl) console.log('    ' + l)
      } else {
        console.log('    ' + pad(k, 28) + op.snapOld[k] + '  >  ' + op.snapPatch[k])
      }
    }
    console.log('  holdings rows changed: ' + op.holdOps.length + ' of ' + tickers.length)
  }

  console.log('\nSUMMARY')
  console.log('  ' + pad('DATE', 11) + pad('KIND', 8) + lpad('DAILY old>new', 17) + lpad('VALUE old>new', 24) + lpad('CUM old>new', 19) + lpad('SPY old>new', 17) + lpad('RSI old>new', 15))
  for (const op of ops) {
    const o = op.oldRow
    const spyNew = op.snapPatch.spy_value != null ? op.snapPatch.spy_value : o.spy
    const rsiNew = op.snapPatch.spy_rsi != null ? op.snapPatch.spy_rsi : o.rsi
    console.log('  ' + pad(op.d, 11) + pad(op.isFix ? 'FIX' : 'RECHAIN', 8) + lpad(sgn(o.daily) + '>' + sgn(op.step.daily), 17) + lpad(Number(o.value).toFixed(2) + '>' + op.step.value.toFixed(2), 24) + lpad(sgn(o.cum) + '>' + sgn(op.step.cum), 19) + lpad(o.spy + '>' + spyNew, 17) + lpad(o.rsi + '>' + rsiNew, 15))
  }
  const lastOp = ops[ops.length - 1]
  const nChanged = ops.reduce((n, op) => n + (Object.keys(op.snapPatch).length ? 1 : 0), 0)
  const nHold = ops.reduce((n, op) => n + op.holdOps.length, 0)
  console.log('\n  FINAL ' + LAST + ' portfolio_value: $' + Number(lastOp.oldRow.value).toFixed(2) + '  >  $' + lastOp.step.value.toFixed(2) + '   (change ' + (lastOp.step.value - Number(lastOp.oldRow.value) >= 0 ? '+' : '-') + '$' + Math.abs(lastOp.step.value - Number(lastOp.oldRow.value)).toFixed(2) + ')')
  console.log('  FINAL ' + LAST + ' cumulative_return: ' + sgn(lastOp.oldRow.cum) + '%  >  ' + sgn(lastOp.step.cum) + '%')
  console.log('  Writes planned: ' + nChanged + ' daily_snapshots row(s), ' + nHold + ' portfolio_holdings row(s). Insert/delete: none.')

  if (nChanged === 0 && nHold === 0) {
    console.log('\nNothing to change (already repaired). Done.')
    return
  }
  if (!APPLY) {
    console.log('\nDRY RUN — nothing written. Re-run with --apply.')
    return
  }

  // 8. backup, then write in timeline order
  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  const backup = path.join(process.cwd(), 'pnl-backup-repair-' + stamp + '.json')
  fs.writeFileSync(backup, JSON.stringify({ targets: TARGETS, snapshots: snaps, holdings: holdsAll }, null, 2))
  console.log('\nBackup of all ' + snaps.length + ' snapshots + ' + holdsAll.length + ' holdings in the window: ' + path.basename(backup) + ' (runner disk; the RESTORE_JSON lines below are the durable copy)')
  for (const op of ops) {
    console.log('RESTORE_JSON ' + JSON.stringify({ table: 'daily_snapshots', id: op.snapId, snapshot_date: op.d, fields: op.snapOld }))
    for (const ho of op.holdOps) console.log('RESTORE_JSON ' + JSON.stringify({ table: 'portfolio_holdings', id: ho.id, snapshot_date: op.d, ticker: ho.t, fields: ho.old }))
  }
  try {
    for (const op of ops) {
      if (Object.keys(op.snapPatch).length) await sbPatchById('daily_snapshots', op.snapId, 'snapshot_date=eq.' + op.d, op.snapPatch)
      for (const ho of op.holdOps) await sbPatchById('portfolio_holdings', ho.id, 'snapshot_date=eq.' + op.d + '&ticker=eq.' + encodeURIComponent(ho.t), ho.patch)
      console.log('  wrote ' + op.d + ' (snapshot ' + (Object.keys(op.snapPatch).length ? 'updated' : 'unchanged') + ', ' + op.holdOps.length + ' holdings updated)')
    }
  } catch (e) {
    console.error('\nWRITE FAILED mid-run: ' + e.message + '\nSome rows may be updated. Restore from the RESTORE_JSON lines above (or ' + path.basename(backup) + ').')
    process.exit(1)
  }

  // 9. verify against the DB: patched fields equal expectation, every other column byte-identical
  console.log('\nVERIFY (re-read from the database)')
  const snaps2 = await sbGet('daily_snapshots', 'snapshot_date=gte.' + P0 + '&select=*&order=snapshot_date.asc')
  const holds2 = await sbGet('portfolio_holdings', 'snapshot_date=gte.' + P0 + '&select=*&order=snapshot_date.asc,ticker.asc')
  let ok = true
  const fail = (m) => { ok = false; console.log('  MISMATCH ' + m) }
  if (snaps2.length !== snaps.length) fail('snapshot row count ' + snaps2.length + ' vs ' + snaps.length)
  if (holds2.length !== holdsAll.length) fail('holdings row count ' + holds2.length + ' vs ' + holdsAll.length)
  const opBy = Object.fromEntries(ops.map((o) => [o.d, o]))
  for (const s0 of snaps) {
    const s1 = snaps2.find((x) => x.id === s0.id)
    if (!s1) { fail('snapshot id ' + s0.id + ' (' + s0.snapshot_date + ') missing'); continue }
    const op = opBy[s0.snapshot_date]
    for (const k of Object.keys(s0)) {
      const want = op && k in op.snapPatch ? op.snapPatch[k] : s0[k]
      if (!same(s1[k], want)) fail(s0.snapshot_date + ' snapshot.' + k)
    }
  }
  for (const h0 of holdsAll) {
    const h1 = holds2.find((x) => x.id === h0.id)
    if (!h1) { fail('holding id ' + h0.id + ' missing'); continue }
    const op = opBy[h0.snapshot_date]
    const ho = op && op.holdOps.find((x) => x.id === h0.id)
    for (const k of Object.keys(h0)) {
      const want = ho && k in ho.patch ? ho.patch[k] : h0[k]
      if (!same(typeof want === 'number' || typeof h1[k] === 'number' ? Number(h1[k]) : h1[k], typeof want === 'number' || typeof h1[k] === 'number' ? Number(want) : want)) fail(h0.snapshot_date + ' ' + h0.ticker + '.' + k)
    }
  }
  for (const r of snaps2) {
    console.log('  ' + r.snapshot_date + '  pf ' + lpad(Number(r.portfolio_value).toFixed(2), 10) + '  day ' + lpad(sgn(r.daily_return_pct), 6) + '%  cum ' + lpad(sgn(r.cumulative_return_pct), 7) + '%  SPY ' + lpad(r.spy_value, 7) + ' ' + lpad(sgn(r.spy_cumulative_return_pct), 6) + '%  RSI ' + r.spy_rsi)
  }
  console.log(ok ? '\nDone. All patched fields match; every other column unchanged.' : '\nVERIFY PROBLEM — restore from the RESTORE_JSON lines above if needed.')
  if (!ok) process.exit(1)
}

main().catch((e) => { console.error('\nFATAL: ' + e.message); process.exit(1) })
