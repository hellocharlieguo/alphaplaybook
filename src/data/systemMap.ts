// System tab data — blueprint layout, inspector-driven detail.
//
// PHASE 1: content is authored here. When podcast_log and system_changelog land
// in Supabase, swap SYS_DETAILS for a query and keep the Block[] shape.
//
// TIER C (not built): the `files` arrays below are hand-authored. The intent is
// to generate them from the repo — parse imports for the graph, `git log` for
// last-touched, `git status` for modified/untracked — and emit JSON. Until then
// every entry carries a status, and 'unverified' means exactly that.
//
// Stage coordinate space is 1400 x 430 and matches the SVG viewBox.
// Node box is 152 wide. Connector y = node.y + 34.

export type NodeKind = 'input' | 'engine' | 'human' | 'write'

export interface SysNode {
  id: string
  x: number
  y: number
  kind: NodeKind
  ref: string
  title: string
  sub: string
  history?: boolean
}

// 'stale'    = content is out of date versus reality (a spec still listing S4)
// 'modified' = tracked, but has uncommitted local edits (M in git status)
// 'untracked'= never git add-ed; no history, no recovery (?? in git status)
export type FileStatus = 'live' | 'stale' | 'modified' | 'orphan' | 'untracked' | 'unverified' | 'proposed' | 'missing' | 'ignored'

export interface SysFile {
  path: string
  role: string
  // DECLARED status. Only the judgment values survive the merge with
  // fileStatus.ts — 'stale', 'orphan' and 'proposed' are human calls the
  // generator cannot derive. 'live' / 'modified' / 'untracked' / 'unverified'
  // are placeholders that generated state overrides.
  status: FileStatus
  kind?: 'file' | 'dir' | 'table'
}

export interface SysZone { x: number; y: number; w: number; h: number; label: string }
export interface SysEdge { d: string; tone: 'wire' | 'feedback'; arrow?: boolean }
export interface SysLabel { x: number; y: number; text: string }

export type Block =
  | { t: 'sec'; label: string }
  | { t: 'kv'; k: string; v: string; pending?: boolean }
  | { t: 'bar'; k: string; v: string; pct: number; sub?: string; drift?: number }
  | { t: 'row'; date?: string; pill?: string; tone?: 'engine' | 'book' | 'data' | 'open'; title: string; quote?: string; pending?: boolean }
  | { t: 'note'; text: string }

export interface SysDetail {
  eyebrow: string
  title: string
  source: string
  blocks: Block[]
  files?: SysFile[]
  parts?: string[]   // ids rendered as drill-in rows (engine internals)
  parent?: string    // id rendered as a back link
}

// ---------------------------------------------------------------- geometry

export const STAGE_W = 1400
export const STAGE_H = 430

export const ENGINE_BOX = { x: 200, y: 76, w: 300, h: 132 }

export const SYS_ZONES: SysZone[] = [
  { x: 0, y: 8, w: 1180, h: 256, label: 'Weekly · you + Claude' },
  { x: 0, y: 296, w: 940, h: 122, label: 'Daily · cron 23:17 UTC' },
]

export const SYS_NODES: SysNode[] = [
  { id: 'visser',   x: 10,  y: 18,  kind: 'input',  ref: 'A1 · INPUT L1', title: 'Visser',         sub: '2×/wk · moves themes', history: true },
  { id: 'camillo',  x: 10,  y: 106, kind: 'input',  ref: 'A2 · INPUT L2', title: 'Camillo',        sub: 'names only',           history: true },

  { id: 'approval', x: 536, y: 106, kind: 'human',  ref: 'C1 · GATE',     title: 'Approval',       sub: 'no auto-build' },
  { id: 'freeze',   x: 732, y: 106, kind: 'write',  ref: 'C2 · WRITE',    title: 'Freeze',         sub: 'v3.18',                 history: true },
  { id: 'push',     x: 928, y: 106, kind: 'write',  ref: 'C3 · DEPLOY',   title: 'git push',       sub: '→ Vercel' },

  { id: 'cron',     x: 10,  y: 344, kind: 'input',  ref: 'D1 · TRIGGER',  title: 'GitHub Actions', sub: '23:17 UTC' },
  { id: 'apis',     x: 204, y: 344, kind: 'input',  ref: 'D2 · DATA',     title: 'Price + macro',  sub: '5 sources' },
  { id: 'croncjs',  x: 402, y: 344, kind: 'engine', ref: 'D3 · ENGINE',   title: 'daily-cron.cjs', sub: 'RSI · DMA · CPI' },
  { id: 'pnl',      x: 600, y: 344, kind: 'engine', ref: 'D4 · ENGINE',   title: 'P&L drift',      sub: 'drift vs rebal' },
  { id: 'supabase', x: 798, y: 344, kind: 'write',  ref: 'D5 · WRITE',    title: 'Supabase',       sub: '3 tables',             history: true },
]

export const SYS_EDGES: SysEdge[] = [
  { d: 'M162,54 C178,54 178,138 192,138',   tone: 'wire', arrow: true },
  { d: 'M162,140 L192,140',                 tone: 'wire', arrow: true },
  { d: 'M502,142 L536,142',                 tone: 'wire', arrow: true },
  { d: 'M698,142 L732,142',                 tone: 'wire', arrow: true },
  { d: 'M894,142 L928,142',                 tone: 'wire', arrow: true },
  { d: 'M162,378 L192,378',                 tone: 'wire', arrow: true },
  { d: 'M354,378 L388,378',                 tone: 'wire', arrow: true },
  { d: 'M552,378 L586,378',                 tone: 'wire', arrow: true },
  { d: 'M750,378 L784,378',                 tone: 'wire', arrow: true },
  { d: 'M812,190 C812,272 470,268 420,360', tone: 'feedback' },
]

export const SYS_LABELS: SysLabel[] = [
  { x: 26,  y: 34,  text: 'A · INPUTS' },
  { x: 200, y: 34,  text: 'B · ENGINE' },
  { x: 740, y: 34,  text: 'C · GATE + WRITE' },
  { x: 26,  y: 344, text: 'D · NIGHTLY' },
  { x: 596, y: 274, text: 'BASE_PORTFOLIO' },
]

// ---------------------------------------------------------------- files

// Reused across several stages.
const F_ENGINE: SysFile   = { path: 'signal_engine.py',          role: 'the live engine — composite scoring',        status: 'live' }
const F_CONFIG: SysFile   = { path: 'signal_model_config.json',  role: 'composite weights, thresholds, multipliers', status: 'live' }
const F_THEME: SysFile    = { path: 'theme_engine.py',           role: 'L1/L2 recommender — prints and writes theme_weights.json, never writes the cron', status: 'untracked' }
const F_CRON: SysFile     = { path: 'server/daily-cron.cjs',     role: 'nightly orchestrator',                       status: 'live' }
const F_RECAP: SysFile    = { path: 'src/components/SignalRecap.tsx', role: 'renders the three voice cards',         status: 'live' }
const F_VOICES: SysFile   = { path: 'src/data/voiceCards.ts',    role: 'weekly card content — one-file edit',        status: 'live' }
const F_WEEKLY: SysFile   = { path: 'Weekly_Workflow_v34_section.md', role: 'the current v3.4 weekly run order', status: 'live' }
const F_PULL: SysFile     = { path: 'pull_candidates.cjs',       role: 'candidate technicals pull — uncommitted edits, git diff first', status: 'modified' }

export const SYS_DETAILS: Record<string, SysDetail> = {
  engine: {
    eyebrow: 'B · Sealed assembly',
    title: 'Engine',
    source: 'voices in → 14 weighted positions out',
    parts: ['tagging', 'themes', 'pillars', 'seats', 'names'],
    blocks: [
      { t: 'sec', label: 'Assembly' },
      { t: 'kv', k: 'Parts', v: '5' },
      { t: 'kv', k: 'Human calls', v: '1 — B4 seat count' },
      { t: 'kv', k: 'Layers', v: 'L1 → L4' },
      { t: 'note', text: 'Seat count sits inside the assembly but the engine does not perform it. Contestedness is a human call; the engine only sizes what you seat.' },
    ],
    files: [F_ENGINE, F_CONFIG, F_THEME],
  },

  visser: {
    eyebrow: 'A1 · Input, Layer 1',
    title: 'Visser',
    source: 'card stamped 8/16 · phase 2: podcast_log',
    blocks: [
      { t: 'sec', label: 'Mandate' },
      { t: 'kv', k: 'Moves theme weights', v: 'yes — only voice' },
      { t: 'kv', k: 'Change limiter', v: '±4% / week' },
      { t: 'kv', k: 'Cadence', v: 'Pomp + solo, 2×/wk' },
      { t: 'sec', label: 'Open · token sleeve S2 upgrade' },
      { t: 'row', pending: true, pill: 'open', tone: 'open', title: 'Held, not actioned', quote: 'Under the S2 rubric a dated Stage 4 moves out of the one-stage-out band (70–89) toward binding (90–100), which would re-rate HOOD at 6% and ETHA at 2.5%. Waiting on an observable cadence shift rather than an announced one — he has said "next year" about tokenization before. Both seats are below their 200-DMA, so the entry gate is shut regardless.' },
    ],
    files: [F_VOICES, F_RECAP, F_THEME, F_WEEKLY],
  },

  camillo: {
    eyebrow: 'A2 · Input, Layer 2',
    title: 'Camillo',
    source: 'card stamped 8/9 · nomination only, cannot move themes',
    blocks: [
      { t: 'sec', label: 'Named picks' },
      { t: 'kv', k: 'AMZN', v: 'anchor · deployed 10%' },
      { t: 'kv', k: 'HOOD', v: 'deployed 6%' },
      { t: 'kv', k: 'BE', v: 'watch — entry re-rated 8/9' },
      { t: 'sec', label: 'Why BE is watch, not seat' },
      { t: 'note', text: 'A 45% unwind on forced supply into an intact thesis is the anti-momentum setup the engine rewards — it is no longer the parabolic +1,300% name that scored S5 near 30. But it is still one voice leg with no Visser corroboration, and its overlap with the AIPO power sleeve (BE is roughly 4.9% of AIPO) has to be resolved before any seat conversation.' },
    ],
    files: [F_VOICES, F_RECAP, F_PULL],
  },

  tagging: {
    eyebrow: 'B1 · Engine',
    title: 'Conviction tagging',
    source: 'quote → theme + score',
    parent: 'engine',
    blocks: [
      { t: 'sec', label: 'Rubric' },
      { t: 'kv', k: 'position_disclosure', v: '.35' },
      { t: 'kv', k: 'certainty', v: '.25' },
      { t: 'kv', k: 'causal', v: '.20' },
      { t: 'kv', k: 'persistence', v: '.10' },
      { t: 'kv', k: 'contrarian', v: '.10' },
      { t: 'sec', label: 'Rule' },
      { t: 'note', text: 'Exact transcript quotes only. No paraphrase, no inferred stance. A claim without a quote does not tag.' },
      { t: 'sec', label: 'Backfill finding' },
      { t: 'row', title: 'Airtime alone fails', quote: 'chips scored 0 airtime for 8 straight weeks — airtime-only weighting would have deleted ASML. Settled convictions produce almost no airtime, so a structural backbone is mandatory.' },
    ],
    files: [
      F_VOICES,
      { path: 'conviction_tags.sql', role: 'conviction schema — never applied', status: 'untracked' },
      { path: 'Conviction_Tagging_Rubric.docx', role: 'the scoring rubric', status: 'untracked' },
    ],
  },

  themes: {
    eyebrow: 'B2 · Engine, Layer 1',
    title: 'Theme weights',
    source: 'theme_engine.py · phase 2: daily_snapshots.portfolio_version',
    parent: 'engine',
    blocks: [
      { t: 'sec', label: 'Pipeline position' },
      { t: 'note', text: 'theme_engine.py is a RECOMMENDER, not an authority. It reads three JSON inputs, prints, and writes theme_weights.json. It never writes the cron — you audit the output, then the freeze goes in by patch. Pure stdlib, no dependencies. A missing input calls sys.exit rather than guessing.' },
      { t: 'sec', label: 'The math' },
      { t: 'kv', k: 'L1 intensity', v: 'airtime × (0.4 + 0.6·sign·conviction)' },
      { t: 'kv', k: 'credited to', v: 'beneficiary_theme, else theme' },
      { t: 'kv', k: 'then', v: 'norm to 100−cash → clamp prior ±limit → renorm' },
      { t: 'kv', k: 'L2 pillar', v: 'severity × stage_mult × (1 + tilt)' },
      { t: 'kv', k: 'then', v: 'normalised to the Compute slice' },
      { t: 'note', text: 'The 0.4 floor keeps a neutrally-mentioned theme present. Full advocacy at conviction 1.0 contributes the whole airtime; sustained caution goes slightly negative.' },
      { t: 'sec', label: 'Open findings' },
      { t: 'row', date: '8/18', pill: 'engine', tone: 'engine', title: 'L1 given a structural backbone', quote: 'Was: intensity = airtime × (0.4 + 0.6·sign·conviction), so a theme with no airtime fell to the max(0.01) floor and only the ±4%/week limiter held it up — five quiet weeks on Application would have taken a fifth of the book to zero, and silence produced the same output as sustained caution. Now: base = structural_conviction × stage_mult, tilted by airtime within ±airtime_influence. Same shape as compute_l2. Seeds 90 / 39 / 27 / 16 reproduce v3.3 at zero tilt.' },
      { t: 'note', text: 'The chips case was never the exposure — pillars are L2 and severity-driven, so the 8-week zero-airtime stretch could not delete ASML. The exposure was Application at 20%, which Visser covers least because Camillo is its advocate and has no L1 vote.' },
      { t: 'row', pending: true, pill: 'open', tone: 'open', title: 'airtime_reference not yet calibrated', quote: 'The tilt divisor scales raw airtime into ±1, and the units of airtime are undefined until a real conviction_tags.json exists. Config holds null and compute_l1 exits rather than guessing. Calibrate on the first tagging run.' },
      { t: 'row', pill: 'data', tone: 'data', title: 'Partial severity degrades quietly', quote: 'A missing input file hard-exits via sys.exit, which is correct. But in L2, sev.severity.get(pillar, 0.6) substitutes 0.6 for any pillar absent from the severity file, and a missing config falls back to CFG_DEFAULT whole. So an absent file fails loudly while an incomplete one does not.' },
      { t: 'row', pill: 'data', tone: 'data', title: 'Has never run in this working tree', quote: 'Line 152 writes theme_weights.json on every successful run and that file does not exist. conviction_tags.json and theme_engine_config.json are also absent, and severity_scores.json is dated 7/15 against an 8/5 engine. Theme weights are being set by hand; the L1/L2 step in the workflow is documented but not in the loop.' },
    ],
    files: [
      F_THEME,
      { path: 'conviction_tags.json', role: 'input — per-voice conviction tags; presence not confirmed', status: 'unverified' },
      { path: 'severity_scores.json', role: 'input — per-theme severity; gitignored, regenerated by severity_probe.cjs', status: 'unverified' },
      { path: 'theme_engine_config.json', role: 'input — weights and thresholds; falls back to CFG_DEFAULT if absent', status: 'unverified' },
      { path: 'theme_weights.json', role: 'output — the recommendation you audit before any freeze', status: 'unverified' },
      { path: 'src/components/SignalRadar.tsx', role: 'theme radar — Dashboard does not import it; check before trusting', status: 'unverified' },
      { path: 'src/components/Portfolio.tsx', role: 'renders the resulting holdings table', status: 'live' },
    ],
  },

  pillars: {
    eyebrow: 'B3 · Engine, Layer 2',
    title: 'Pillar sizing',
    source: 'signal_engine.py + signal_model_config.json',
    parent: 'engine',
    blocks: [
      { t: 'sec', label: 'Trend-first cascade · v3.4' },
      { t: 'kv', k: 'name_score', v: '55 × timing × quality × wave × entry' },
      { t: 'note', text: 'Replaced the v3.3 composite. The 55 floor (100 − 45) means multipliers act only on the above-floor portion — applying them to the whole scale produced a 5,500× spread with cells at zero, violating fade-never-zero.' },
      { t: 'kv', k: 'timing', v: 'derived — mean of sub-themes, never asserted' },
      { t: 'kv', k: 'wave demand', v: 'AI Buildout only' },
      { t: 'kv', k: 'entry band', v: 'S5 — RSI removed 8/22' },
      { t: 'kv', k: 'breadth', v: 'N_eff from measured correlations' },
      { t: 'note', text: 'RSI was a cliff not a slope: 69.9 → 70.0 cost 8 S5 points, a quarter of the weight, and ranked gold above bitcoin against S1 judgment. Breadth by √n overstated 7 buildout names as 2.65 independent bets; measured N_eff is 1.95.' },
      { t: 'row', pill: 'open', tone: 'open', title: 'No voice support on 23% of the book', quote: 'ASML, COPX and LLY carry no source quote. Every classification needs a quote plus date or an explicit NO VOICE SUPPORT flag.' },
      { t: 'sec', label: 'S1 four-axis' },
      { t: 'kv', k: '1 · Bottleneck', v: 'AIPO 85 · ASML 88 · GLW 80' },
      { t: 'kv', k: '2 · Monetary', v: 'IBIT 88 · GLDM 85' },
      { t: 'kv', k: '3 · Physical', v: 'COPX 55+22 · SLV 52+16' },
      { t: 'kv', k: '4 · App dominance', v: 'LLY 68 · HOOD 61 · AMZN 60' },
    ],
    files: [
      F_ENGINE, F_CONFIG,
      { path: 'Signal_Engine_Reference.md', role: 'spec — not updated to drop S4', status: 'stale' },
      { path: 'S1_Four_Axis_Spec.md', role: 'spec — still carries the removed S4 · 0.15', status: 'stale' },
    ],
  },

  seats: {
    eyebrow: 'B4 · Human call',
    title: 'Seat count',
    source: 'the one step in the assembly the engine does not perform',
    parent: 'engine',
    blocks: [
      { t: 'sec', label: 'Principle' },
      { t: 'note', text: 'Concentration scales with winner-certainty, not cycle stage. Contestedness sets seat count — a human call. Size stays engine output.' },
      { t: 'sec', label: 'Standing rule' },
      { t: 'row', title: 'Fix scores, not weights', quote: 'a discretionary weight override undermines the system. If a weight looks wrong, the score is wrong.' },
      { t: 'sec', label: 'Open decision' },
      { t: 'row', pill: 'open', tone: 'open', title: 'WDC — cold storage / nearline HDD', quote: 'only uncovered axis in v3.3. WDC+STX above 80% share, 2026 output sold out, LTAs through 2027–28. SNDK is watch-not-seat: +570% YTD triggers the full velocity penalty and it rents rather than owns the bottleneck.' },
    ],
    files: [
      F_WEEKLY,
      { path: 'Weekly_Workflow original.md', role: 'superseded run order, kept for history', status: 'live' },
    ],
  },

  names: {
    eyebrow: 'B5 · Engine, Layer 4',
    title: 'Name split',
    source: 'coverage discount and stage decay',
    parent: 'engine',
    blocks: [
      { t: 'sec', label: 'Rule B' },
      { t: 'kv', k: 'lambda', v: '0.814' },
      { t: 'kv', k: 'Applies to', v: 'single names inside a held ETF' },
      { t: 'kv', k: 'Supersedes', v: '12% single-stock cap (6/1/26)' },
      { t: 'note', text: 'MU and MRVL were removed as standalones because both are real SOXX holdings. WDC, SNDK and GLW are confirmed absent from SOXX — no lambda discount applies.' },
      { t: 'sec', label: 'Stage decay · S1 only' },
      { t: 'kv', k: 'binding', v: '×1.00' },
      { t: 'kv', k: 'working', v: '×0.92' },
      { t: 'kv', k: 'cooling', v: '×0.80' },
      { t: 'kv', k: 'exhausted', v: '×0.60 — floor' },
      { t: 'note', text: '0.60 is a floor, not a kill. Fade, never zero. Hard money and ETFs are exempt. Stacks multiplicatively with lambda.' },
    ],
    files: [
      F_ENGINE, F_PULL,
      { path: 'rescore_trendfirst.py', role: 'canonical v3.4 offline runner', status: 'live' },
      { path: 'Trend_First_Spec.md', role: 'v3.4 methodology spec', status: 'live' },
      { path: 'corr_matrix.json', role: 'measured correlations, 251 sessions', status: 'live' },
      { path: 'pull_correlations.py', role: 'refreshes corr_matrix.json', status: 'live' },
      { path: 'v34_worksheet.html', role: 'canonical interactive methodology reference', status: 'live' },
    ],
  },

  approval: {
    eyebrow: 'C1 · Human gate',
    title: 'Approval',
    source: 'nothing is built without it',
    blocks: [
      { t: 'sec', label: 'The loop' },
      { t: 'note', text: 'discuss → mockup → approve → build. Applies at every level: theme weights, pillar weights, name splits, UI changes.' },
      { t: 'sec', label: 'Probe before propose' },
      { t: 'row', date: 'adopted 7/26/26', title: 'Reconnaissance precedes recommendation', quote: 'for any new external data source, run the probe first and batch every endpoint into one run. No tile mockup, no engine wire, no build recommendation before probe output is in hand. Every specific claim marked verified, inferred, or assumed.' },
    ],
    files: [
      F_WEEKLY,
      { path: 'probe_source.textClipping', role: 'Finder stub — will not execute, re-save as .cjs', status: 'orphan' },
    ],
  },

  freeze: {
    eyebrow: 'C2 · Write',
    title: 'Freeze',
    source: 'phase 2: system_changelog · PORTFOLIO_VERSION drives P&L drift',
    blocks: [
      { t: 'sec', label: 'Current' },
      { t: 'kv', k: 'Version string', v: '2026-12-21-v3.18-drop-xbi' },
      { t: 'kv', k: 'Names', v: '7' },
      { t: 'sec', label: 'Changelog' },
      { t: 'row', date: '12/21', pill: 'book', tone: 'book', title: 'v3.18 freeze: biotech (XBI) removed; 7-name rebalance', quote: 'C chose to drop XBI (small and mid-cap biotech) and spread its weight across the other seven holdings, with no replacement. A discretionary call, not a data-check move; the biotech theme had not been flagged by the 28-day removal review. Defensive and survivor names were considered and not taken; no power names. Micron stays on watch until it is back above its 200-day average (0.6% under). Weights: CIBR 17.5, IBIT 16.7, SOXX 15.3, LLY 14.1, HOOD 13.3, PLTR 12.6, AMZN 10.5. 7 names, 10.5pp one-way.' },
      { t: 'row', date: '12/14', pill: 'book', tone: 'book', title: 'v3.17 freeze: Palantir added; semis down a rung', quote: 'C approved SOXX from binding to working (this week the data check on semis read mixed: Broadcom raised its FY27 AI chip guide to $125 billion while executed GPU rental prices fell about 12 to 13 percent) and Palantir added at working. Palantir moves from sovereign AI into a broader enterprise AI software sub-theme (AI Applied); the data check passed on a raised FY26 guide (11/2) and new long-term deals (Poland Maven about $300 million 11/27, FIS 12/1). Backlog is strong year over year but flat quarter over quarter, so working, not binding. CIBR and IBIT stay at binding (C is still bullish on Bitcoin). No Talen: C prefers a power ETF to a single name, and AIPO trades like SOXX (0.89), so power is skipped. ZDAY waits a few months. Weights: IBIT 15.7, CIBR 14.6, SOXX 14.5, HOOD 12.6, PLTR 11.8, LLY 10.5, XBI 10.5, AMZN 9.8. 8 names, 11.8pp one-way.' },
      { t: 'row', date: '11/04', pill: 'book', tone: 'book', title: 'v3.16 freeze: Vistra removed', quote: 'C discretionary exit from VST, no replacement. AIPO was rejected (it trades like SOXX, 0.86) and GEV was considered. The book has no power exposure now; AI Buildout is SOXX alone. 7 names.' },
      { t: 'row', date: '11/02', pill: 'book', tone: 'book', title: 'v3.15 freeze: Lumentum removed; 10% single-stock cap switched off', quote: 'Marvell agreed to buy Lumentum in an all-stock deal (4.5 MRVL per LITE), so LITE now trades as Marvell, which SOXX already holds. No replacement: optical exposure stays inside SOXX for now. The 10% cap on single stocks is off, so HOOD, LLY, AMZN and VST size where the engine scores them. 8 names. ZaStocks retired as a voice.' },
      { t: 'row', date: '10/29', pill: 'book', tone: 'book', title: 'v3.14 freeze: simplified to 9 names; biotech and cybersecurity added', quote: 'C discretionary restructure, not a data-check move. Out: ASML, MU, GEV, COIN, ETHA, SLV (chips exposure kept through SOXX; crypto through IBIT and HOOD). In: XBI (biotech basket, Visser 10/25: healthcare needs to be part of your portfolio) and CIBR (cybersecurity, Visser 10/25). 10% cap per single stock. Convictions reset: Applied certain, Buildout strong, Monetary strong, Rails forming; AMZN cooling to working. Weights: Buildout 29.4, Applied 45.1, Monetary 15.2, Rails 10.3. 9 names, 43.1pp one-way turnover.' },
      { t: 'row', date: '10/19', pill: 'book', tone: 'book', title: 'v3.13 freeze: ASML added for lithography; optical moves up a rung', quote: 'Data check: ASML says demand exceeds supply until at least 2028 and its planned capacity growth will not be enough (Q3, 10/14); guidance raised. Seated at binding/sole (only EUV supplier). Lumentum sold out through early 2029 and upstream indium phosphide is short: LITE forward to working. Memory held binding (Q4 DRAM contracts up 10-15 percent); CXMT watched, not moved. Single semis names rejected again: they draw from SOXX. Emergent weights: Buildout 34.5, Rails 25.2, Monetary 21.6, Applied 18.7. 13 names, 8.6pp one-way turnover.' },
      { t: 'row', date: '10/13', pill: 'book', tone: 'book', title: 'v3.12 freeze: AIPO becomes one power seat (GEV + VST); seat rule', quote: 'First freeze under the new data check (voices propose, data decides). A power-was-phase-1 reading was rejected: turbine backlog 116 GW and rising, PJM short 6.8 GW. AIPO failed vehicle fit (0.86 to SOXX). GEV binding/leader and VST working/leader share one power seat: a seat is a bottleneck, not a ticker (without the rule power would have jumped to 14.6%). Emergent weights: Buildout 32.2, Rails 26.1, Monetary 22.3, Applied 19.3. 12 names, 10.9pp one-way turnover.' },
      { t: 'row', date: '10/12', pill: 'book', tone: 'book', title: 'v3.11 freeze: gold out, copper swapped for optical', quote: 'GLDM removed (exhausted since 10/05). COPX -> LITE, the unseated max-demand optical row Visser voiced 10/11. SLV working -> cooling (C discretionary). AI Buildout 27.1 pin retired; trend order set by conviction, not weight overrides: Buildout 29.4, Rails 27.2, Monetary 23.2, Applied 20.1. 11 names, 26.7pp turnover.' },
      { t: 'row', date: '10/05', pill: 'book', tone: 'book', title: 'v3.10 freeze: gold to exhausted, copper to cooling', quote: 'No add: NVDA is inside SOXX, same sub-theme (correlation is not coverage). GLDM 6.1% at the exhausted floor, removal review open. 12 names, 6.2pp turnover.' },
      { t: 'row', date: '8/11', pill: 'engine', tone: 'engine', title: 'Memory stage exhausted → working', quote: '×0.60 → ×0.92. Applied by raising SKHY S2 into the 65–89 band — the engine derives stage from S2 thresholds computationally, there is no stage config field. Standing wiring trap: contract is not spot. SK Hynix sells bilateral contracts to hyperscalers, so feeding spot into severity_probe.cjs produces a false negative on SKHY.' },
      { t: 'row', date: '8/11', pill: 'data', tone: 'data', title: 'Null-DMA coercion patched', quote: 'JS null coerced to 0 produced a fabricated S5 of 52 for SKHY. Three of four patches applied.' },
      { t: 'row', date: '8/11', pill: 'book', tone: 'book', title: 'GLDM conviction-proximity carve-out fired', quote: '−2.12% from the 200-DMA, inside the ±3% band' },
      { t: 'row', date: '8/08', pill: 'engine', tone: 'engine', title: 'S5 humanoid timeline moved to 2028' },
      { t: 'row', date: '7/15', pill: 'book', tone: 'book', title: 'v3.3 core-satellite freeze' },
      { t: 'row', date: '7/13', pill: 'engine', tone: 'engine', title: 'AIPO reclassified as power infrastructure', quote: 'roughly 85% power, grid and nuclear — no double-count against ASML, SOXX or GLW' },
      { t: 'row', date: '7/09', pill: 'engine', tone: 'engine', title: 'S4 catalyst removed permanently', quote: 'every liquid Kalshi market that could drive S4 is already an axis-2 input; feeding it to S4 double-counts debasement' },
      { t: 'row', date: '7/07', pill: 'engine', tone: 'engine', title: 'S1 four-axis architecture deployed' },
      { t: 'row', date: '6/01', pill: 'engine', tone: 'engine', title: 'Rule B introduced, lambda 0.814' },
    ],
    files: [
      { path: 'server/daily-cron.cjs', role: 'holds BASE_PORTFOLIO + PORTFOLIO_VERSION', status: 'live' },
      { path: 'src/data/systemMap.ts', role: 'this changelog, until system_changelog exists', status: 'live' },
      { path: 'system_changelog', role: 'Supabase table — phase 2', status: 'proposed', kind: 'table' },
    ],
  },

  push: {
    eyebrow: 'C3 · Deploy',
    title: 'git push → Vercel',
    source: 'auto-deploys on push to main',
    blocks: [
      { t: 'sec', label: 'Discipline' },
      { t: 'kv', k: 'Validate', v: 'npm run build — never dev' },
      { t: 'kv', k: 'Stage', v: 'targeted git add only' },
      { t: 'kv', k: 'Patches', v: 'anchored, .bak, count==1' },
      { t: 'note', text: 'Site deploys instantly on push, but data only changes after the 23:17 UTC cron writes to Supabase.' },
    ],
    files: [
      { path: 'src/main.tsx', role: 'Vite entry — reachability is measured from here', status: 'live' },
      { path: 'src/App.tsx', role: 'root component', status: 'live' },
      { path: 'src/components/Dashboard.tsx', role: 'app shell — theme tokens, tab routing, stat cards', status: 'live' },
      { path: 'src/components/SystemTab.tsx', role: 'this tab — topology from systemMap, state from the generated modules', status: 'live' },
      { path: 'src/data/fileStatus.ts', role: 'generated — git state, import graph, reachability', status: 'live' },
      { path: 'src/data/bookSnapshot.ts', role: 'generated — holdings and sleeves from BASE_PORTFOLIO', status: 'live' },
      { path: 'src/components/TradingTab.tsx', role: 'hidden tab, still imported by Dashboard so it still ships', status: 'live' },
      { path: 'src/components/TradingChart.tsx', role: 'Elliott wave chart', status: 'live' },
      { path: 'src/components/IndicatorPanel.tsx', role: 'indicator readouts for the Trading tab', status: 'live' },
      { path: 'src/lib/elliott.ts', role: 'Elliott wave labelling', status: 'live' },
      { path: 'src/lib/technicals.ts', role: 'RSI, SMA, stretch helpers', status: 'live' },
      { path: 'src/lib/indicator_docs.ts', role: 'indicator copy', status: 'live' },
      { path: 'build_file_map.cjs', role: 'npm run map — generates fileStatus.ts and bookSnapshot.ts', status: 'live' },
      { path: '.gitignore', role: 'keeps Finder artifacts and local assets out', status: 'live' },
    ],
  },

  cron: {
    eyebrow: 'D1 · Trigger',
    title: 'GitHub Actions',
    source: 'server/daily-cron.cjs',
    blocks: [
      { t: 'kv', k: 'Schedule', v: '23:17 UTC weekdays' },
      { t: 'kv', k: 'Writes', v: 'service-role key' },
      { t: 'note', text: 'Market-holiday guard: Steps 4–6 skip when spyDate does not equal TODAY. The cron never writes podcast_log or system_changelog — those stay weekly and human-authored.' },
    ],
    files: [
      { path: '.github/workflows/daily-cron.yml', role: 'the 23:17 UTC schedule definition', status: 'live' },
      F_CRON,
    ],
  },

  apis: {
    eyebrow: 'D2 · Data',
    title: 'Price + macro sources',
    source: 'five live, one manual',
    blocks: [
      { t: 'kv', k: 'Twelve Data', v: 'primary technicals' },
      { t: 'kv', k: 'Finnhub', v: 'price quotes' },
      { t: 'kv', k: 'Alpha Vantage', v: 'SPY RSI history only' },
      { t: 'kv', k: 'FRED', v: 'CPIAUCNS YoY' },
      { t: 'kv', k: 'Kalshi', v: 'read API, no auth' },
      { t: 'kv', k: 'CME warehouse', v: 'manual weekly', pending: true },
      { t: 'note', text: 'Cleveland Fed nowcast is JS-rendered and not on FRED — displays as an em dash until an endpoint is found.' },
    ],
    files: [
      F_CRON, F_PULL,
      { path: '.env.local', role: 'API keys — gitignored, read directly, no dotenv', status: 'live' },
      { path: 'severity_probe.cjs', role: 'exhaustion probe — needs one live run', status: 'untracked' },
      { path: 'probe_fear_guards.cjs', role: 'Kalshi fear/greed ladder guards', status: 'untracked' },
    ],
  },

  croncjs: {
    eyebrow: 'D3 · Engine',
    title: 'daily-cron.cjs',
    source: 'the nightly orchestrator',
    blocks: [
      { t: 'sec', label: 'Computes' },
      { t: 'kv', k: 'RSI14', v: 'Wilder' },
      { t: 'kv', k: 'SMA', v: '50 / 200' },
      { t: 'kv', k: 'CPI regime', v: 'bearish at or above 4%' },
      { t: 'sec', label: 'Known trap' },
      { t: 'row', title: 'Null DMA arithmetic', quote: 'null coerces to 0, producing an infinite stretch, a max velocity penalty, a clamp, and a fabricated score. Patched 8/11; the gate branch patch is still pending.' },
    ],
    files: [
      F_CRON,
    ],
  },

  pnl: {
    eyebrow: 'D4 · Engine',
    title: 'P&L drift model',
    source: 'hold-and-drift, not daily rebalance',
    blocks: [
      { t: 'note', text: 'On rebalance days — rescore, version change, or ticker add/drop — positions reset to target. On drift days each position carries forward by its own price move and weights float naturally.' },
      { t: 'sec', label: 'Why' },
      { t: 'row', title: 'The original constant-mix model silently trimmed winners every night, producing a curve incompatible with the book philosophy.' },
    ],
    files: [
      { path: 'server/daily-cron.cjs', role: 'rebalance-detect at the version-string compare', status: 'live' },
      { path: 'src/components/PnLTracker.tsx', role: 'Performance tab — returns, cumulative, alpha vs SPY', status: 'live' },
    ],
  },

  supabase: {
    eyebrow: 'D5 · Write',
    title: 'Supabase',
    source: 'single source of truth for display',
    blocks: [
      { t: 'sec', label: 'Live tables' },
      { t: 'kv', k: 'daily_snapshots', v: 'live' },
      { t: 'kv', k: 'portfolio_holdings', v: 'live' },
      { t: 'kv', k: 'voice_mentions', v: 'live · RLS on' },
      { t: 'kv', k: 'trading_candles', v: 'live' },
      { t: 'kv', k: 'macro_signals', v: 'live' },
      { t: 'sec', label: 'Proposed — phase 2' },
      { t: 'kv', k: 'podcast_log', v: 'not created', pending: true },
      { t: 'kv', k: 'system_changelog', v: 'not created', pending: true },
      { t: 'note', text: 'Two small tables plus a one-time backfill. Roughly 30 extra seconds in the weekly workflow.' },
    ],
    files: [
      { path: 'src/supabase.ts', role: 'browser client — anon key, read-only', status: 'live' },
      { path: 'server/daily-cron.cjs', role: 'the only writer — service-role key', status: 'live' },
    ],
  },
}
