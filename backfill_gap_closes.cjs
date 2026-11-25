#!/usr/bin/env node
/* eslint-disable no-console */
/**
 * backfill_gap_closes.cjs   (2026-11-25)
 * ===========================================================================
 * Backfills one or more missing sessions from Twelve Data official closes,
 * then RE-CHAINS every stored row after an interior gap so the thematic
 * equity curve is continuous.
 *
 * WHY A THIRD SCRIPT
 *   backfill_missing_day.cjs  — one INTERIOR day, inserts it, but does not
 *                               re-chain the rows after it (in August the next
 *                               row was overwritten by that night's cron).
 *   backfill_trailing_day.cjs — one TRAILING day, from a live Finnhub quote
 *                               taken between T's close and T+1's open.
 *   Nov 2026 has both kinds at once: 11-16 is interior (11-17..11-20 exist and
 *   were chained off 11-13, so 11-16's move is missing from all four), and
 *   11-23 + 11-24 are a two-session trailing gap. Neither script covers that.
 *
 * METHOD
 *   Missing day D:   move(t) = TDclose_D(t) / price_prev(t) - 1, where price_prev
 *                    is the stored price of the prior row (or the TD close just
 *                    written for a prior backfilled day). Then the cron's own
 *                    drift model: mv' = mv * (1+move), daily = sum(mv')/sum(mv)-1,
 *                    value = prev_value * (1+daily), weight = mv'/sum(mv').
 *   Stored day N after an inserted day (re-chain): replay N with its OWN stored
 *                    daily_change_pct (Finnhub c/pc, a one-day move) on the new
 *                    prior state. Only portfolio_value, daily_return_pct,
 *                    cumulative_return_pct and weights / market values change.
 *                    Prices, moves, SPY and momentum are untouched.
 *
 * PROOFS RUN BEFORE ANY WRITE (all abort on failure)
 *   1. Targets absent from both tables.
 *   2. One portfolio_version and one ticker set across the whole window
 *      (a rebalance inside the window invalidates drift replay).
 *   3. No unlisted business-day gaps in the timeline (--force-gap for holidays).
 *   4. Source identity: every stored price and SPY value in the window matches
 *      the Twelve Data close for that date within 0.15%.
 *   5. Replay: each re-chained row, replayed from its ORIGINAL prior row,
 *      reproduces its stored daily_return_pct and portfolio_value exactly.
 *      This proves the drift model here IS the cron's.
 *   6. One-day check: each re-chained row's stored daily_change_pct equals
 *      the TD one-session move from the (now filled) prior day.
 *   7. Interior cross-check: for an interior D, the close back-solved from
 *      the next row (price_N / (1 + chg_N)) matches the TD close.
 *   8. Every column on the prior row is classified (schema-change guard).
 *
 * WHAT GETS WRITTEN ON A BACKFILLED ROW
 *   computed : P&L fields, spy_value, portfolio weights, technicals (as-of D
 *              from TD series, same computeDMAs as the cron), spy_rsi /
 *              rsi_signal (same calculateRSI), macro_signals (carried from the
 *              prior row with spy price / %off-ATH / rsi updated to D)
 *   carried  : portfolio_version, momentum_* (FLAT — same convention as the
 *              August backfills; the sleeve's per-name book isn't reconstructed)
 *   null     : polymarket_signals, narrative_signals, bullish_assets
 *              (point-in-time voice/crowd reads; not reconstructable)
 *   macro_signals is CARRIED, not nulled: main() reads the latest row's
 *   macro_signals.regime.above as the regime hysteresis input with no
 *   not-null filter, and the Dashboard inflation / Fear & Greed tiles read it.
 *
 * USAGE (must be in the repo root: it requires server/daily-cron.cjs and reads
 * .env.local for VITE_SUPABASE_URL, SUPABASE_SERVICE_KEY, TWELVE_DATA_KEY)
 *   cd ~/Desktop/alphaplaybook
 *   node backfill_gap_closes.cjs --dates=2026-11-16,2026-11-23,2026-11-24            # dry run
 *   node backfill_gap_closes.cjs --dates=2026-11-16,2026-11-23,2026-11-24 --apply    # write
 *
 * MUST RUN BEFORE the next cron writes a snapshot after the gap (it aborts if it did).
 * --apply first saves every row it may touch to pnl-backup-gaps-<ts>.json
 * (gitignored by the pnl-backup-* rule).
 */

const fs = require('fs')
const path = require('path')

const STARTING_VALUE = 100000
const SOURCE_TOL_PCT = 0.15     // stored price vs TD close, %
const ONE_DAY_TOL_PP = 0.15     // stored daily_change_pct vs TD one-session move, pp
const REPLAY_TOL_PP = 0.011     // replayed vs stored daily_return_pct
const REPLAY_TOL_USD = 0.05     // replayed vs stored portfolio_value
const TD_PACE_MS = 8000         // Twelve Data free tier: 8 calls/min

// --- column classification (abort on anything unlisted) ---------------------
const SNAP_DB_GENERATED = new Set(['id', 'created_at'])
const SNAP_COMPUTED = new Set([
  'snapshot_date', 'portfolio_value', 'spy_value', 'daily_return_pct',
  'cumulative_return_pct', 'spy_cumulative_return_pct', 'portfolio',
  'technicals', 'spy_rsi', 'rsi_signal', 'macro_signals',
])
const SNAP_CARRY_FORWARD = new Set([
  'portfolio_version', 'momentum_value', 'momentum_cumulative_return_pct', 'momentum_members',
])
const SNAP_CARRY_ZERO = new Set(['momentum_daily_return_pct'])
const SNAP_NULLABLE = new Set(['polymarket_signals', 'narrative_signals', 'bullish_assets'])

const HOLD_DB_GENERATED = new Set(['id', 'created_at'])
const HOLD_COMPUTED = new Set(['snapshot_date', 'ticker', 'weight_pct', 'price', 'market_value', 'daily_change_pct'])
const HOLD_CARRY_FORWARD = new Set(['shares', 'signal_sources'])

// --- args -------------------------------------------------------------------
function arg(name) {
  const hit = process.argv.find((a) => a.startsWith(`--${name}=`))
  return hit ? hit.slice(name.length + 3) : null
}
const FLAG = (name) => process.argv.includes(`--${name}`)
const APPLY = FLAG('apply')
const FORCE_GAP = FLAG('force-gap')

function die(msg) {
  console.error(`\nABORT: ${msg}\nNothing written.`)
  process.exit(1)
}

const TARGETS = (arg('dates') || '').split(',').map((s) => s.trim()).filter(Boolean).sort()
if (!TARGETS.length || TARGETS.some((d) => !/^\d{4}-\d{2}-\d{2}$/.test(d))) {
  die('--dates=YYYY-MM-DD[,YYYY-MM-DD...] is required.')
}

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
const KEY = env.SUPABASE_SERVICE_KEY
const TD_KEY = env.TWELVE_DATA_KEY
if (!URL_ || !KEY) die('VITE_SUPABASE_URL / SUPABASE_SERVICE_KEY not found in .env.local')
if (!TD_KEY) die('TWELVE_DATA_KEY not found in .env.local')

// Reuse the cron's own math so backfilled technicals / RSI match a live night.
const cronPath = path.join(process.cwd(), 'server', 'daily-cron.cjs')
if (!fs.existsSync(cronPath)) die('server/daily-cron.cjs not found — run from the repo root (cd ~/Desktop/alphaplaybook).')
const { calculateRSI, getRSISignal, computeDMAs } = require(cronPath)

// --- supabase REST ----------------------------------------------------------
const HEADERS = { apikey: KEY, Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' }
async function sbGet(table, qs) {
  const res = await fetch(`${URL_}/rest/v1/${table}?${qs}`, { headers: HEADERS })
  if (!res.ok) throw new Error(`GET ${table} -> ${res.status} ${await res.text()}`)
  return res.json()
}
async function sbInsert(table, rows) {
  const res = await fetch(`${URL_}/rest/v1/${table}`, {
    method: 'POST', headers: { ...HEADERS, Prefer: 'return=representation' }, body: JSON.stringify(rows),
  })
  if (!res.ok) throw new Error(`POST ${table} -> ${res.status} ${await res.text()}`)
  const out = await res.json()
  if (!Array.isArray(out) || out.length !== rows.length) throw new Error(`POST ${table}: expected ${rows.length} rows back, got ${out?.length}`)
  return out
}
async function sbPatch(table, qs, body) {
  const res = await fetch(`${URL_}/rest/v1/${table}?${qs}`, {
    method: 'PATCH', headers: { ...HEADERS, Prefer: 'return=representation' }, body: JSON.stringify(body),
  })
  if (!res.ok) throw new Error(`PATCH ${table}?${qs} -> ${res.status} ${await res.text()}`)
  const out = await res.json()
  if (!Array.isArray(out) || out.length !== 1) throw new Error(`PATCH ${table}?${qs}: expected 1 row updated, got ${out?.length}`)
  return out
}

// --- Twelve Data ------------------------------------------------------------
async function tdSeries(symbol) {
  const url = `https://api.twelvedata.com/time_series?symbol=${encodeURIComponent(symbol)}&interval=1day&outputsize=300&apikey=${TD_KEY}`
  let res = await fetch(url)
  if (res.status === 429) {
    console.warn(`  TD ${symbol}: 429, backing off 60s once`)
    await new Promise((r) => setTimeout(r, 60000))
    res = await fetch(url)
  }
  if (!res.ok) throw new Error(`Twelve Data ${symbol}: HTTP ${res.status}`)
  const data = await res.json()
  if (data?.status && data.status !== 'ok') throw new Error(`Twelve Data ${symbol}: ${data.status} ${data.message || ''}`)
  const series = (data?.values || [])
    .map((v) => ({ date: String(v.datetime).slice(0, 10), close: parseFloat(v.close) }))
    .filter((p) => p.date && Number.isFinite(p.close))
    .reverse()
  if (!series.length) throw new Error(`Twelve Data ${symbol}: no values`)
  return series
}

// --- helpers ----------------------------------------------------------------
const r2 = (x) => Math.round(x * 100) / 100
const pad = (s, n) => String(s).padEnd(n)
const lpad = (s, n) => String(s).padStart(n)
const sgn = (x, d = 2) => `${x >= 0 ? '+' : ''}${Number(x).toFixed(d)}`
const clone = (x) => (x == null ? x : JSON.parse(JSON.stringify(x)))

function isWeekday(d) {
  const wd = new Date(`${d}T12:00:00Z`).getUTCDay()
  return wd !== 0 && wd !== 6
}
function businessDaysBetween(a, b) {
  const out = []
  const d = new Date(`${a}T12:00:00Z`)
  const end = new Date(`${b}T12:00:00Z`)
  d.setUTCDate(d.getUTCDate() + 1)
  while (d < end) {
    if (d.getUTCDay() !== 0 && d.getUTCDay() !== 6) out.push(d.toISOString().slice(0, 10))
    d.setUTCDate(d.getUTCDate() + 1)
  }
  return out
}
function classify(keys, sets, label) {
  const unknown = keys.filter((k) => !sets.some((s) => s.has(k)))
  if (unknown.length) {
    die(`${label}: unclassified column(s): ${unknown.join(', ')}.\n  The schema changed. Classify each at the top of this file before writing.`)
  }
  console.log(`  ${label}: all ${keys.length} columns classified.`)
}

// The cron's drift model (calculatePnL, same version + same tickers => DRIFT day).
// prev: { value, mv: {t: market_value} }   moves: {t: pct, rounded 2dp like change_pct}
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
  console.log('='.repeat(84))
  console.log(`BACKFILL ${TARGETS.join(', ')}   ${APPLY ? 'APPLY (will write)' : 'DRY RUN (no writes)'}`)
  console.log('='.repeat(84))

  for (const d of TARGETS) if (!isWeekday(d)) die(`${d} is a weekend.`)
  const minD = TARGETS[0], maxD = TARGETS[TARGETS.length - 1]

  // 1. load window
  const [first] = await sbGet('daily_snapshots', 'spy_value=not.is.null&select=snapshot_date,spy_value&order=snapshot_date.asc&limit=1')
  if (!first) die('no inception snapshot with spy_value')
  const SPY_INC = Number(first.spy_value)
  const [p0] = await sbGet('daily_snapshots', `snapshot_date=lt.${minD}&select=snapshot_date&order=snapshot_date.desc&limit=1`)
  if (!p0) die(`no snapshot before ${minD}`)
  const P0 = p0.snapshot_date
  const snaps = await sbGet('daily_snapshots', `snapshot_date=gte.${P0}&select=*&order=snapshot_date.asc`)
  const holdsAll = await sbGet('portfolio_holdings', `snapshot_date=gte.${P0}&select=*&order=snapshot_date.asc,ticker.asc`)

  const present = snaps.filter((s) => TARGETS.includes(s.snapshot_date)).map((s) => s.snapshot_date)
  const presentH = [...new Set(holdsAll.filter((h) => TARGETS.includes(h.snapshot_date)).map((h) => h.snapshot_date))]
  if (present.length || presentH.length) die(`target(s) already present: snapshots [${present.join(', ')}], holdings [${presentH.join(', ')}]`)
  // Rows after a target are fine: they get re-chained. A row whose stored move already
  // SPANS the gap (e.g. a patched cron ran first and folded the gap in) would double-count;
  // the one-day check in the walk aborts on exactly that.

  const snapBy = Object.fromEntries(snaps.map((s) => [s.snapshot_date, s]))
  const holdBy = {}
  for (const h of holdsAll) (holdBy[h.snapshot_date] = holdBy[h.snapshot_date] || []).push(h)
  for (const s of snaps) if (!holdBy[s.snapshot_date]?.length) die(`no portfolio_holdings rows for ${s.snapshot_date}`)

  console.log(`\nWindow: ${snaps.map((s) => s.snapshot_date).join(', ')}  (+ targets ${TARGETS.join(', ')})`)
  console.log(`Inception SPY ${SPY_INC} (${first.snapshot_date})`)

  // 2. schema / version / tickers
  console.log('\nCHECKS')
  classify(Object.keys(snapBy[P0]), [SNAP_DB_GENERATED, SNAP_COMPUTED, SNAP_CARRY_FORWARD, SNAP_CARRY_ZERO, SNAP_NULLABLE], 'daily_snapshots')
  classify(Object.keys(holdBy[P0][0]), [HOLD_DB_GENERATED, HOLD_COMPUTED, HOLD_CARRY_FORWARD], 'portfolio_holdings')
  const versions = [...new Set(snaps.map((s) => s.portfolio_version))]
  if (versions.length !== 1) die(`portfolio_version changes inside the window: ${versions.join(' | ')}`)
  const tickers = holdBy[P0].map((h) => h.ticker).sort()
  for (const s of snaps) {
    const tk = holdBy[s.snapshot_date].map((h) => h.ticker).sort().join(',')
    if (tk !== tickers.join(',')) die(`ticker set differs on ${s.snapshot_date}: ${tk} vs ${tickers.join(',')}`)
  }
  console.log(`  version ${versions[0]}, ${tickers.length} tickers (${tickers.join(' ')}) constant across window.`)

  // 3. timeline gaps
  const timeline = [...new Set([...snaps.map((s) => s.snapshot_date), ...TARGETS])].sort()
  for (let i = 1; i < timeline.length; i++) {
    const gap = businessDaysBetween(timeline[i - 1], timeline[i])
    if (gap.length) {
      const msg = `unlisted business day(s) between ${timeline[i - 1]} and ${timeline[i]}: ${gap.join(', ')}`
      if (!FORCE_GAP) die(`${msg}\n  Add them to --dates, or --force-gap if they are market holidays.`)
      console.warn(`  WARNING (--force-gap): ${msg}`)
    }
  }
  console.log(`  timeline ${timeline.join(' > ')}: no unlisted gaps.`)

  // stored SPY cumulative formula check (validates the inception anchor)
  for (const s of snaps) {
    const re = r2(((s.spy_value - SPY_INC) / SPY_INC) * 100)
    if (Math.abs(re - s.spy_cumulative_return_pct) > 0.011) {
      console.warn(`  WARNING: ${s.snapshot_date} stored SPY cum ${s.spy_cumulative_return_pct} vs recomputed ${re}`)
    }
  }

  // 4. Twelve Data
  const techTickers = Object.keys(snapBy[P0].technicals || {})
  const symbols = [...new Set([...tickers, ...techTickers, 'SPY'])]
  console.log(`\nTWELVE DATA: ${symbols.length} series (${symbols.join(' ')}), ~${Math.round((symbols.length - 1) * TD_PACE_MS / 1000)}s paced`)
  const series = {}
  for (let i = 0; i < symbols.length; i++) {
    series[symbols[i]] = await tdSeries(symbols[i])
    const s = series[symbols[i]]
    console.log(`  ${pad(symbols[i], 6)} ${s.length} rows, ${s[0].date} .. ${s[s.length - 1].date}`)
    if (i < symbols.length - 1) await new Promise((r) => setTimeout(r, TD_PACE_MS))
  }
  const closeOn = (sym, d) => {
    const hit = series[sym].find((p) => p.date === d)
    return hit ? hit.close : null
  }
  const upTo = (sym, d, n) => series[sym].filter((p) => p.date <= d).slice(-n)
  for (const d of timeline) for (const sym of [...tickers, 'SPY']) {
    if (closeOn(sym, d) == null) die(`Twelve Data has no ${sym} close for ${d}`)
  }

  // 5. source identity on stored dates
  console.log(`\nSOURCE CHECK: stored price vs TD close (tolerance ${SOURCE_TOL_PCT}%)`)
  const bad = []
  for (const s of snaps) {
    const d = s.snapshot_date
    let worst = { sym: '', dev: 0 }
    for (const h of holdBy[d]) {
      if (!(h.price > 0)) continue
      const dev = (h.price / closeOn(h.ticker, d) - 1) * 100
      if (Math.abs(dev) > Math.abs(worst.dev)) worst = { sym: h.ticker, dev }
      if (Math.abs(dev) > SOURCE_TOL_PCT) bad.push(`${d} ${h.ticker} stored ${h.price} vs TD ${closeOn(h.ticker, d)} (${sgn(dev, 3)}%)`)
    }
    const spyDev = (s.spy_value / closeOn('SPY', d) - 1) * 100
    if (Math.abs(spyDev) > SOURCE_TOL_PCT) bad.push(`${d} SPY stored ${s.spy_value} vs TD ${closeOn('SPY', d)} (${sgn(spyDev, 3)}%)`)
    console.log(`  ${d}  worst holding ${pad(worst.sym, 5)} ${lpad(sgn(worst.dev, 3), 8)}%   SPY ${lpad(sgn(spyDev, 3), 8)}%`)
  }
  if (bad.length) die(`stored prices disagree with Twelve Data:\n  ${bad.join('\n  ')}`)
  console.log('  OK: stored prices are the official closes TD reports.')

  // 6. walk the timeline
  const fromStored = (s, hs) => ({
    date: s.snapshot_date,
    value: Number(s.portfolio_value),
    spy: Number(s.spy_value),
    spyCum: Number(s.spy_cumulative_return_pct),
    cum: Number(s.cumulative_return_pct),
    mv: Object.fromEntries(hs.map((h) => [h.ticker, Number(h.market_value)])),
    price: Object.fromEntries(hs.map((h) => [h.ticker, Number(h.price)])),
    weight: Object.fromEntries(hs.map((h) => [h.ticker, Number(h.weight_pct)])),
    hrow: Object.fromEntries(hs.map((h) => [h.ticker, h])),
    snap: s,
  })

  let st = fromStored(snapBy[P0], holdBy[P0])
  let dirty = false
  const ops = []      // ordered writes
  const summary = []  // per-date before/after

  for (let i = 1; i < timeline.length; i++) {
    const d = timeline[i]
    const prevD = timeline[i - 1]

    if (TARGETS.includes(d)) {
      // ---------------- INSERT a missing session ----------------
      const moves = {}
      const lines = []
      for (const t of tickers) {
        const close = closeOn(t, d)
        moves[t] = r2((close / st.price[t] - 1) * 100)
        lines.push({ t, w: st.weight[t], prevPx: st.price[t], close, move: moves[t], contrib: (st.weight[t] * ((close / st.price[t]) - 1)) })
      }
      // interior cross-check against the next stored row's c/pc
      const nextD = timeline[i + 1]
      if (nextD && snapBy[nextD]) {
        const badX = []
        let worst = 0
        for (const h of holdBy[nextD]) {
          const derived = h.price / (1 + h.daily_change_pct / 100)
          const dev = (derived / closeOn(h.ticker, d) - 1) * 100
          if (Math.abs(dev) > Math.abs(worst)) worst = dev
          if (Math.abs(dev) > SOURCE_TOL_PCT) badX.push(`${h.ticker}: back-solved ${derived.toFixed(4)} vs TD ${closeOn(h.ticker, d)} (${sgn(dev, 3)}%)`)
        }
        if (badX.length) die(`interior cross-check failed for ${d} (via ${nextD} c/pc):\n  ${badX.join('\n  ')}`)
        lines.crossCheck = `back-solved from ${nextD} c/pc agrees with TD closes (worst ${sgn(worst, 3)}%; 2dp rounding)`
      }

      const step = driftStep(st, moves, tickers)
      const spy = r2(closeOn('SPY', d))
      const spyCum = r2(((spy - SPY_INC) / SPY_INC) * 100)

      // point-in-time reads rebuilt as-of d
      const technicals = {}
      for (const t of techTickers) {
        const s = upTo(t, d, 265)
        technicals[t] = s.length ? computeDMAs(s) : null
      }
      const spySeries = upTo('SPY', d, 250)
      const rsi = spySeries.length >= 15 ? calculateRSI(spySeries) : null
      const rsiSignal = rsi == null ? null : getRSISignal(rsi)
      const macro = clone(st.snap.macro_signals)
      if (macro && typeof macro === 'object') {
        if (macro.spy) {
          const ath = Math.max(Number(macro.spy.ath) || 0, spy)
          macro.spy = { ...macro.spy, price: spy, ath: r2(ath), pct_off_ath: r2(((spy - ath) / ath) * 100) }
        }
        macro.rsi = rsi == null ? null : { value: rsi, signal: rsiSignal }
      }

      const snapRow = {}
      for (const k of Object.keys(st.snap)) {
        if (SNAP_DB_GENERATED.has(k)) continue
        if (SNAP_CARRY_FORWARD.has(k)) snapRow[k] = st.snap[k]
        else if (SNAP_CARRY_ZERO.has(k)) snapRow[k] = 0
        else if (SNAP_NULLABLE.has(k)) snapRow[k] = null
      }
      Object.assign(snapRow, {
        snapshot_date: d,
        portfolio_value: step.value,
        spy_value: spy,
        daily_return_pct: step.daily,
        cumulative_return_pct: step.cum,
        spy_cumulative_return_pct: spyCum,
        portfolio: withWeights(clone(st.snap.portfolio), step.weight),
        technicals,
        spy_rsi: rsi,
        rsi_signal: rsiSignal,
        macro_signals: macro,
      })
      const missing = Object.keys(st.snap).filter((k) => !SNAP_DB_GENERATED.has(k) && !(k in snapRow))
      if (missing.length) die(`internal: columns not written: ${missing.join(', ')}`)

      const holdRows = tickers.map((t) => {
        const row = {}
        for (const k of Object.keys(st.hrow[t])) {
          if (HOLD_DB_GENERATED.has(k)) continue
          if (HOLD_CARRY_FORWARD.has(k)) row[k] = st.hrow[t][k]
        }
        return Object.assign(row, {
          snapshot_date: d, ticker: t, weight_pct: step.weight[t], price: r2(closeOn(t, d)),
          market_value: step.mv[t], daily_change_pct: moves[t],
        })
      })

      ops.push({ kind: 'INSERT', d, snapRow, holdRows, lines, step })
      summary.push({ d, kind: 'INSERT', old: null, nw: { daily: step.daily, value: step.value, cum: step.cum, spyCum } })

      st = {
        date: d, value: step.value, spy, spyCum, cum: step.cum, mv: step.mv,
        price: Object.fromEntries(tickers.map((t) => [t, r2(closeOn(t, d))])),
        weight: step.weight,
        hrow: Object.fromEntries(holdRows.map((h) => [h.ticker, h])),
        snap: snapRow,
      }
      dirty = true
      continue
    }

    // ---------------- stored row ----------------
    const s = snapBy[d]
    const hs = holdBy[d]
    if (!dirty) { st = fromStored(s, hs); continue }

    // Replay proof: original prior stored row -> this row must reproduce exactly.
    const origPrevD = snaps.filter((x) => x.snapshot_date < d).slice(-1)[0].snapshot_date
    const orig = fromStored(snapBy[origPrevD], holdBy[origPrevD])
    const chg = Object.fromEntries(hs.map((h) => [h.ticker, Number(h.daily_change_pct)]))
    const replay = driftStep(orig, chg, tickers)
    const dDaily = Math.abs(replay.daily - s.daily_return_pct)
    const dValue = Math.abs(replay.value - s.portfolio_value)
    if (dDaily > REPLAY_TOL_PP || dValue > REPLAY_TOL_USD) {
      die(`replay of ${d} from ${origPrevD} gives daily ${replay.daily} / value ${replay.value}, stored ${s.daily_return_pct} / ${s.portfolio_value}.\n  The drift model here does not match what the cron did on ${d} (rebalance? manual edit?).`)
    }

    // One-day proof: stored chg must be the TD move from the (now filled) prior session.
    let worst1 = { t: '', dev: 0 }
    for (const t of tickers) {
      const td = (closeOn(t, d) / closeOn(t, prevD) - 1) * 100
      const dev = chg[t] - td
      if (Math.abs(dev) > Math.abs(worst1.dev)) worst1 = { t, dev }
    }
    if (Math.abs(worst1.dev) > ONE_DAY_TOL_PP) {
      die(`${d} stored daily_change_pct for ${worst1.t} differs from the TD ${prevD}->${d} move by ${sgn(worst1.dev, 3)}pp — not a one-session move.\n  This row already folds in more than one session (cron ran past the gap?). Re-chaining it would double-count.`)
    }

    const step = driftStep(st, chg, tickers)
    const snapPatch = {
      portfolio_value: step.value,
      daily_return_pct: step.daily,
      cumulative_return_pct: step.cum,
      portfolio: withWeights(clone(s.portfolio), step.weight),
    }
    const holdPatches = tickers.map((t) => ({ t, body: { weight_pct: step.weight[t], market_value: step.mv[t] } }))
    ops.push({ kind: 'RECHAIN', d, snapPatch, holdPatches, replay: { origPrevD, dDaily, dValue }, oneDay: worst1 })
    summary.push({
      d, kind: 'RECHAIN',
      old: { daily: s.daily_return_pct, value: s.portfolio_value, cum: s.cumulative_return_pct, spyCum: s.spy_cumulative_return_pct },
      nw: { daily: step.daily, value: step.value, cum: step.cum, spyCum: s.spy_cumulative_return_pct },
    })

    st = {
      ...fromStored(s, hs),
      value: step.value, cum: step.cum, mv: step.mv, weight: step.weight,
      snap: { ...s, ...snapPatch },
    }
  }

  // 7. report
  for (const op of ops) {
    if (op.kind === 'INSERT') {
      console.log(`\nINSERT ${op.d}`)
      console.log(`  ${pad('TICKER', 7)}${lpad('WT prior', 9)}${lpad('PX prior', 11)}${lpad('CLOSE', 11)}${lpad('MOVE', 9)}${lpad('CONTRIB', 10)}${lpad('WT new', 8)}`)
      for (const l of op.lines.slice().sort((a, b) => a.contrib - b.contrib)) {
        console.log(`  ${pad(l.t, 7)}${lpad(l.w.toFixed(2), 9)}${lpad(l.prevPx.toFixed(2), 11)}${lpad(l.close.toFixed(2), 11)}${lpad(sgn(l.move) + '%', 9)}${lpad(sgn(l.contrib * 100, 1) + 'bp', 10)}${lpad(op.step.weight[l.t].toFixed(2), 8)}`)
      }
      console.log(`  book ${sgn(op.step.daily)}%  ->  $${op.step.value.toFixed(2)}   cum ${sgn(op.step.cum)}%   SPY ${op.snapRow.spy_value} (cum ${sgn(op.snapRow.spy_cumulative_return_pct)}%)   RSI ${op.snapRow.spy_rsi}`)
      if (op.lines.crossCheck) console.log(`  cross-check: ${op.lines.crossCheck}`)
      console.log(`  momentum carried flat: ${op.snapRow.momentum_value} (${op.snapRow.momentum_cumulative_return_pct}%)`)
    } else {
      console.log(`\nRECHAIN ${op.d}: replay from ${op.replay.origPrevD} exact (Δdaily ${op.replay.dDaily.toFixed(3)}pp, Δvalue $${op.replay.dValue.toFixed(2)}); one-day check worst ${op.oneDay.t} ${sgn(op.oneDay.dev, 3)}pp`)
    }
  }

  console.log('\nSUMMARY (thematic; SPY rows unchanged except new dates)')
  console.log(`  ${pad('DATE', 11)}${pad('KIND', 9)}${lpad('DAILY old>new', 17)}${lpad('CUM old>new', 19)}${lpad('SPY cum', 9)}${lpad('ALPHA old>new', 19)}`)
  for (const r of summary) {
    const o = r.old
    const dl = o ? `${sgn(o.daily)}>${sgn(r.nw.daily)}` : `new ${sgn(r.nw.daily)}`
    const cm = o ? `${sgn(o.cum)}>${sgn(r.nw.cum)}` : `new ${sgn(r.nw.cum)}`
    const al = o ? `${sgn(o.cum - o.spyCum)}>${sgn(r.nw.cum - r.nw.spyCum)}` : `new ${sgn(r.nw.cum - r.nw.spyCum)}`
    console.log(`  ${pad(r.d, 11)}${pad(r.kind, 9)}${lpad(dl, 17)}${lpad(cm, 19)}${lpad(sgn(r.nw.spyCum), 9)}${lpad(al, 19)}`)
  }

  if (!APPLY) {
    console.log('\nDRY RUN — nothing written. Re-run with --apply.')
    return
  }

  // 8. backup, then write in timeline order
  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  const backup = path.join(process.cwd(), `pnl-backup-gaps-${stamp}.json`)
  fs.writeFileSync(backup, JSON.stringify({ targets: TARGETS, snapshots: snaps, holdings: holdsAll }, null, 2))
  console.log(`\nBackup of all ${snaps.length} snapshots + ${holdsAll.length} holdings in the window: ${path.basename(backup)}`)

  for (const op of ops) {
    if (op.kind === 'INSERT') {
      await sbInsert('daily_snapshots', [op.snapRow])
      await sbInsert('portfolio_holdings', op.holdRows)
      console.log(`  inserted ${op.d} (snapshot + ${op.holdRows.length} holdings)`)
    } else {
      await sbPatch('daily_snapshots', `snapshot_date=eq.${op.d}`, op.snapPatch)
      for (const hp of op.holdPatches) {
        await sbPatch('portfolio_holdings', `snapshot_date=eq.${op.d}&ticker=eq.${encodeURIComponent(hp.t)}`, hp.body)
      }
      console.log(`  re-chained ${op.d} (snapshot + ${op.holdPatches.length} holdings)`)
    }
  }

  // 9. verify the chain end to end
  const v = await sbGet('daily_snapshots', `snapshot_date=gte.${P0}&select=snapshot_date,portfolio_value,daily_return_pct,cumulative_return_pct,spy_value,spy_cumulative_return_pct,momentum_value&order=snapshot_date.asc`)
  console.log('\nVERIFY')
  let ok = true
  for (let i = 0; i < v.length; i++) {
    const r = v[i]
    let mark = ''
    if (i > 0) {
      const expect = r2(v[i - 1].portfolio_value * (1 + r.daily_return_pct / 100))
      if (Math.abs(expect - r.portfolio_value) > 0.011) { mark = `  <-- chain break (expected ${expect})`; ok = false }
    }
    console.log(`  ${r.snapshot_date}  pf ${lpad(Number(r.portfolio_value).toFixed(2), 10)}  day ${lpad(sgn(r.daily_return_pct), 6)}%  cum ${lpad(sgn(r.cumulative_return_pct), 7)}%  SPY ${lpad(r.spy_value, 7)} ${lpad(sgn(r.spy_cumulative_return_pct), 6)}%  alpha ${lpad(sgn(r.cumulative_return_pct - r.spy_cumulative_return_pct), 7)}%${mark}`)
  }
  const missingNow = timeline.filter((d) => !v.some((r) => r.snapshot_date === d))
  if (missingNow.length) { ok = false; console.log(`  missing after write: ${missingNow.join(', ')}`) }
  console.log(ok ? '\nDone. Chain verified.' : `\nCHAIN PROBLEM — restore from ${path.basename(backup)} if needed.`)
  if (!ok) process.exit(1)
}

main().catch((e) => { console.error(`\nFATAL: ${e.message}`); process.exit(1) })
