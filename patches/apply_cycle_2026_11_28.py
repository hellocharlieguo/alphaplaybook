#!/usr/bin/env python3
"""
apply_cycle_2026_11_28.py — weekly cycle 2026-11-28 (covers 11/17-11/27).

Touches six files. Every edit is an anchored find-replace with a count==1 abort,
a timestamped backup OUTSIDE the repo, and a line-count report.

  pull_correlations.py            FIX: held names (XBI, CIBR) were never pulled -> AI Applied N_eff ran on 2 of 4 seats since 11/16
  theme_map.json                  11/28 notes; new theme frontier_models (GOOGL candidate, ANT none)
  v34_worksheet.html              11/28 row notes, prices (Yahoo 11/27 close), CIBR forward->working, MU binding->working, header
  v34_worksheet_2026-11-28.html   dated snapshot (copy of the canonical after patching)
  src/data/voiceCards.ts          Visser 11/21-11/22, Camillo 11/16-11/22
  src/components/SignalRadar.tsx  THEME_META chips

Run AFTER corr_matrix.json / corr_meta.json from this cycle are in place and injected
(python3 inject_corr.py v34_worksheet.html) - the script checks the worksheet CORR carries XBI and CIBR.
Idempotent: a file that already carries its 11/28 marker is skipped.
Compiles under Python 3.11 (no same-quote reuse inside f-strings).

    cd ~/Desktop/alphaplaybook
    python3 ~/Downloads/apply_cycle_2026_11_28.py
"""
import json, os, re, shutil, sys, time

STAMP = time.strftime("%Y%m%d-%H%M%S")
BACKUP = os.path.join(os.path.expanduser("~"), "Desktop", "alphaplaybook_backups", STAMP)


def need(path):
    if not os.path.exists(path):
        sys.exit("ABORT: " + path + " not found - run from the repo root (cd ~/Desktop/alphaplaybook)")


def backup(path):
    os.makedirs(BACKUP, exist_ok=True)
    dst = os.path.join(BACKUP, path.replace("/", "__") + ".bak." + STAMP)
    shutil.copy2(path, dst)
    return dst


def one(src, anchor, label):
    n = src.count(anchor)
    if n != 1:
        sys.exit("ABORT [" + label + "]: anchor found " + str(n) + " times, expected 1")
    return src.index(anchor)


def report(path, before, after):
    print("  %-34s lines %d -> %d" % (path, before.count("\n"), after.count("\n")))


# ---------------------------------------------------------------------------
# 1. pull_correlations.py — include held names
# ---------------------------------------------------------------------------
PC = "pull_correlations.py"
PC_OLD = 'if (st in ("candidate", "watch") or str(st).startswith("in_etf"))'
PC_NEW = 'if (st in ("held", "candidate", "watch") or str(st).startswith("in_etf"))   # 11/28: held names too (XBI/CIBR were missing)'
PC_BASE_OLD = '"MU","WDC","SNDK","COHR","LITE","AAOI"]   # book + standing screen'
PC_BASE_NEW = '"MU","WDC","SNDK","COHR","LITE","AAOI","BBH"]   # book + standing screen (BBH: off row, 11/28)'


def patch_pullcorr():
    need(PC)
    src = open(PC, encoding="utf-8").read()
    if "11/28: held names too" in src:
        print("  " + PC + ": already patched - skipped")
        return
    one(src, PC_OLD, "PC held")
    one(src, PC_BASE_OLD, "PC base")
    out = src.replace(PC_OLD, PC_NEW, 1).replace(PC_BASE_OLD, PC_BASE_NEW, 1)
    backup(PC)
    open(PC, "w", encoding="utf-8").write(out)
    report(PC, src, out)


# ---------------------------------------------------------------------------
# 2. theme_map.json  (format: json.dumps(indent=1, ensure_ascii=False) + "\n")
# ---------------------------------------------------------------------------
TM = "theme_map.json"

TM_NOTES = {
    "semis_compute": "2026-11-28: HOLD binding. Nvidia FQ3 (11/17, first print without Huang): revenue $115.8B (+103% y/y), FQ4 guide $130B +/-3% with zero China data-center compute; supply commitments $390B vs $279B a quarter earlier. Visser 11/21: TomorrowX summit - every company on stage said compute demand exceeds supply; Nvidia ~$240 -> ~$145 on multiple, not earnings. Visser 11/22: bubble risk low because physics, capital and politics cap supply. Visser stopped out of his Micron/Marvell/Nvidia trades (11/21). Camillo still holds AMD, MU small (Grok 11/16-11/22).",
    "memory": "2026-11-28: binding -> WORKING (mixed). Easing: Visser 11/22 DRAM y/y price gains have given back ~80% of their end-September level; TrendForce 11/18 DRAM buyers on the sidelines even with suppliers offering lower prices; mobile DRAM contract talks stalled (TrendForce bulletin 11/18). Still tight: Counterpoint Nov tracker shows another mobile hike in 1Q27 and PC DRAM still rising; TrendForce 11/11 suppliers plan less PC DRAM supply in 2027. Off row (MU not held): no book effect; ADD-WHEN re-based.",
    "power_grid": "2026-11-28: STALE EVIDENCE flag (rotating review due 11/25). Newest reads are still GEV Q3 (10/28): gas backlog + slots 116 -> 122 GW, only +6 GW vs double-digit quarterly adds earlier in 2026; 2026 gas pricing per kW ~50% above 2025; >=130 GW guided by year-end. Bloom-NTT DATA 900 MW onsite deal (11/05), shipments from 2027. Camillo (Grok 11/16-11/22): Bloom ~4% of his book; stricter data-center power rules favor fast onsite power. Off rows - no book effect. Next hard read: GEV Q4 (late Jan).",
    "distribution": "2026-11-28: Camillo (Grok 11/16-11/22): Amazon ~73% of his book; will not buy the Anthropic IPO - Amazon is the better risk-reward (WOLF Financial 11/19); open-source AI may pressure model pricing while speeding adoption; fully de-levered, not adding yet (X 11/20).",
    "ai_biology": "2026-11-28: Visser 11/21 'Eli Lilly will be the biggest company in the world' (FDA and manufacturing moat; model labs sell intelligence to Lilly); 11/22 applications 'a safer place to be than the compute side', Lilly has a moat and invests in AI. Health care voiced -> 12/03 removal review CLEARED. Data: Q3 (10/30) 2026 revenue guide raised to $91-92B from $85-87B.",
    "healthcare_basket": "2026-11-28: health care voiced by Visser 11/22 (healthcare side benefits most from the intelligence, without cyclical issues). 12/03 removal review cleared.",
    "cybersecurity": "2026-11-28: forward -> WORKING (5.4b A tightening on 2). Proposal: Visser 11/21 'The only way to protect against the agent swarms is to have agent swarms protecting against the agent swarms'; FAA ground stop, Chase/BofA/Wells/JPM/US Bank outages, NSA, Apple, Microsoft (11/22). A1 guidance: Palo Alto FQ1 (11/18) FY27 revenue guide raised to $14.52-14.57B from $14.10-14.20B, NGS ARR +66%, RPO +35%; management expects elevated patching volumes for 18 months. A2 shortfall: Microsoft November Patch Tuesday 1,260 vulnerabilities, 68 critical (SANS 11/10) vs the September record of 973 - an AI-driven patch backlog. B: CIBR 1y +32.7% vs HACK +48.3, CRWD +69.6, PANW +96.9, SPY +7.9; CIBR 2.9% under its 50-DMA. C: CIBR-SOXX 0.39 / 0.48 / 0.58; CIBR-HACK 0.97, -PANW 0.85, -CRWD 0.86. Composition not re-verified this cycle. CrowdStrike reports next (early Dec) - a third read.",
    "tokenization": "2026-11-28: Visser 11/21 'Tokenization is going to happen. It is inevitable'; 11/22 'Next year will be a massive year for it'; stocks added on Liquid daily. rwa.xyz read (owed since 10/28): tokenized stocks ~$3.69B distributed 11/03 (rwa.xyz via CoinCentral); crossed $4B onchain 11/11, ~5x since 1/1 (The Block 11/19). Camillo: Robinhood ~8% (Grok 11/16-11/22).",
    "bitcoin": "2026-11-28: HOLD binding. Visser 11/21: BTC ~$60k, 200-day ~$72-73k; trades only once back above it ('11 for 11' 120 days out); moves with gold, the inverse dollar and real 2-year rates (2y ~4.90 vs inflation swaps ~2.30); IBIT shares outstanding near record; advisers the fastest-growing ETP holder group (Galaxy 13F). 11/22: inflation expectations 2.70 -> 2.13, lowest since 2024. Liquidity is a price input, not a stage call.",
    "gold": "2026-11-28: Visser 11/21-22: gold, silver and copper all falling in a commodity-wide deleveraging.",
    "silver": "2026-11-28: Visser 11/21 put some money into silver when he sold Micron (rotation, not a call); silver falling with the commodity complex.",
}

NEW_THEME_KEY = "frontier_models"
NEW_THEME = {
    "trend": "2 AI applied",
    "sub": "frontier models",
    "lex": "\\bgemini\\b|\\brecursive self[- ]improvement\\b|\\bclosed[- ]loop rsi\\b|\\bfrontier models?\\b|\\banthropic\\b",
    "vehicles": {"GOOGL": "candidate", "ANT": "none"},
    "note": "NEW 2026-11-28. Visser 11/21-22: Google released four Gemini models in a month and has reached closed-loop recursive self-improvement - 'this is where the big money is for these companies'; Anthropic IPO 'a success', quarterly reports now remove uncertainty. Camillo 11/19 will not buy the Anthropic IPO. ANT (Nasdaq, IPO 11/19 at $83) has ~6 sessions: status none so it does not enter pull_correlations until it has history; PROVISIONAL. GOOGL derived as the listed lab.",
}


def patch_theme_map():
    need(TM)
    src = open(TM, encoding="utf-8").read()
    d = json.loads(src)
    if json.dumps(d, indent=1, ensure_ascii=False) + "\n" != src:
        sys.exit("ABORT [TM]: theme_map.json formatting differs from indent=1 - not rewriting")
    if d.get("_revised") == "2026-11-28":
        print("  " + TM + ": already 2026-11-28 - skipped")
        return
    th = d["themes"]
    for k, note in TM_NOTES.items():
        if k not in th:
            sys.exit("ABORT [TM]: theme " + k + " missing")
        old = th[k].get("note", "")
        th[k]["note"] = note + (" " + old if old else "")
    if NEW_THEME_KEY in th:
        sys.exit("ABORT [TM]: " + NEW_THEME_KEY + " already exists")
    th[NEW_THEME_KEY] = NEW_THEME
    d["_revised"] = "2026-11-28"
    out = json.dumps(d, indent=1, ensure_ascii=False) + "\n"
    backup(TM)
    open(TM, "w", encoding="utf-8").write(out)
    report(TM, src, out)


# ---------------------------------------------------------------------------
# 3. v34_worksheet.html
# ---------------------------------------------------------------------------
WS = "v34_worksheet.html"
WS_DATED = "v34_worksheet_2026-11-28.html"

# Claude's own pull: Yahoo daily closes through Fri 11/27 (half day). [px, d50, d200, rsi14]
PX = {
    "GEV": [735.31, 880.10, 950.58, 40.5], "VST": [122.65, 139.16, 150.61, 42.6],
    "SOXX": [134.07, 165.28, 161.27, 41.6], "MU": [646.95, 888.86, 777.66, 40.3],
    "LITE": [514.63, 796.77, 814.83, 39.3], "COHR": [223.79, 250.30, 296.09, 50.8],
    "BE": [163.02, 225.49, 224.08, 41.9], "ASML": [1325.82, 1603.75, 1599.79, 38.4],
    "AMZN": [254.12, 255.17, 246.03, 48.6], "LLY": [1392.38, 1286.76, 1124.97, 56.2],
    "XBI": [158.50, 152.61, 144.03, 58.2], "CIBR": [97.69, 100.65, 85.60, 51.3],
    "BBH": [258.70, 247.14, 212.07, 58.4], "HOOD": [67.92, 95.02, 90.64, 34.3],
    "ETHA": [37.76, 52.32, 48.15, 29.0], "COIN": [107.04, 158.19, 171.32, 32.0],
    "IBIT": [33.86, 43.81, 40.77, 26.4], "SLV": [39.40, 49.44, 60.36, 36.2],
}

TIMING = [  # (row anchor, old, new)
    ('["cybersecurity","CIBR","forward",', '["cybersecurity","CIBR","working",'),
    ('["memory","MU","binding",', '["memory","MU","working",'),
]

WS_NOTES = {
    "SOXX": "11/28 data check: HOLD binding. A tight on 2: Nvidia FQ3 (11/17) revenue $115.8B, FQ4 guide $130B with zero China data-center compute, supply commitments $279B -> $390B in a quarter; Visser 11/21 TomorrowX summit - every company said compute demand exceeds supply. Price fell (SOXX 17% under its 200-DMA; entry band unchanged at 0.75); Visser stopped out of his chip trades - a trading stop, not a stage call. ",
    "MU": "11/28: binding -> WORKING (mixed reading, off row). Easing: Visser 11/22 DRAM y/y price gains have given back ~80% of their end-Sept level; TrendForce 11/18 buyers on the sidelines though suppliers offer lower prices; mobile contract talks stalled. Tight: Counterpoint Nov tracker - another mobile hike in 1Q27, PC DRAM still rising; suppliers plan less PC DRAM in 2027 (TrendForce 11/11). MU 17% under its 200-DMA. ",
    "GEV": "11/28: STALE EVIDENCE - no power read newer than GEV Q3 (10/28; backlog + slots 116 -> 122 GW, the smallest quarterly add of 2026; gas pricing ~+50% vs 2025). Next hard read GEV Q4 in late January. ",
    "BE": "11/28: Camillo (Grok 11/16-11/22) Bloom ~4% of his book; stricter data-center power rules favor faster onsite power. Bloom-NTT DATA 900 MW deal (11/05). Camillo-only -> forward. 27% under its 200-DMA. ",
    "AMZN": "11/28: HOLD working/contested. Camillo ~73% of his book; will not buy the Anthropic IPO - Amazon is the better risk-reward (11/19); fully de-levered, not adding yet (11/20). Visser 11/21 still: no long-term moats survive AI. Proposals conflict; no rung move. Entry band 0.85 -> 0.95 (now under its 50-DMA, above its 200-DMA). ",
    "LLY": "11/28: HOLD working. Visser 11/21 “Eli Lilly will be the biggest company in the world” (FDA/manufacturing moat; labs sell intelligence to Lilly); 11/22 applications “a safer place to be than the compute side”. 12/03 removal review CLEARED. Second data read: Q3 (10/30) 2026 revenue guide $91-92B from $85-87B - one family (guidance); no proposal to move a rung. ",
    "XBI": "11/28: HOLD forward. Health care voiced (Visser 11/22) - 12/03 removal review cleared. Entry band 0.95 -> 0.85 (back above its 50-DMA, stretch 3.9%). ",
    "CIBR": "11/28 data check: forward -> WORKING (tightening on 2). Proposal: Visser 11/21 “The only way to protect against the agent swarms is to have agent swarms protecting against the agent swarms”; FAA ground stop, bank outages at Chase/BofA/Wells/JPM/US Bank, NSA, Apple (11/22). A1 guidance: Palo Alto FQ1 (11/18) FY27 revenue guide $14.10-14.20B -> $14.52-14.57B, NGS ARR +66%, RPO +35%, elevated patching for 18 months. A2 shortfall: Microsoft November Patch Tuesday 1,260 vulnerabilities, 68 critical (SANS 11/10) vs the 973 record in September. B: CIBR +32.7% 1y vs HACK +48.3, CRWD +69.6, PANW +96.9; 2.9% under its 50-DMA. C: CIBR-SOXX 0.39/0.48/0.58; own layer HACK 0.97, PANW 0.85, CRWD 0.86 - fit holds. ALTERNATIVE (hold forward until CrowdStrike reports): CIBR 14.4%, confirm the book. ",
    "HOOD": "11/28: HOLD working. Visser 11/21 “Tokenization is going to happen. It is inevitable”; 11/22 next year “a massive year”. rwa.xyz read: tokenized stocks ~$3.69B 11/03, over $4B 11/11, ~5x since 1/1 (The Block 11/19). Camillo ~8%. ",
    "IBIT": "11/28: HOLD binding. Visser 11/21: BTC ~$60k, under its 200-day (~$72-73k); he waits for a close back above it; Bitcoin tracks real 2-year rates (2y ~4.90 vs swaps ~2.30); IBIT shares outstanding near record. Inflation expectations 2.70 -> 2.13 (11/22). Liquidity is a price input (entry band 0.75 unchanged), not a stage call. ",
    "SLV": "11/28: silver falling with the whole commodity complex (Visser 11/21-22); he added a little on rotation. 35% under its 200-DMA. ",
}

COMMENT_ANCHOR = "// 2026-11-10 CYCLE: CONFIRM THE BOOK (v3.16 unchanged)."
COMMENT = ("// 2026-11-28 CYCLE: FREEZE RECOMMENDED - CIBR forward->working passed 5.4b (PANW guide raise + Microsoft patch surge). "
           "MU binding->working (off row). Technicals: Claude's Yahoo pull, closes through 11/27. "
           "CORR refreshed 11/28 incl. XBI/CIBR (missing since 11/16). Comparison column = deployed v3.16.\n")

H1_OLD = "&middot; 2026-11-16 &middot; CONFIRM THE BOOK &middot; 7 names"
H1_NEW = "&middot; 2026-11-28 &middot; FREEZE RECOMMENDED (CIBR &rarr; working) &middot; 7 names"

HDR_ANCHOR = ('<div class="sub" style="border-left:3px solid var(--pin);padding-left:10px;margin-top:10px;color:var(--dim)">'
              '<b style="color:var(--text)">2026-11-16 &mdash;')
HEADER = (
    '<div class="sub" style="border-left:3px solid var(--pin);padding-left:10px;margin-top:10px;color:var(--dim)">'
    '<b style="color:var(--text)">2026-11-28 &mdash; CYCLE: FREEZE RECOMMENDED. CIBR forward &rarr; working passed 5.4b; '
    'no ticker-set change. Engine drift 2.8pp one-way vs deployed v3.16 (1.6pp without the CIBR move).</b><br><br>'
    '<b>Blocker found and fixed.</b> The 11/16 correlation refresh dropped XBI and CIBR: <code>pull_correlations.py</code> pulled '
    'candidate / watch / look-through names but never <i>held</i> ones outside its base list. Since 11/16 the page computed AI Applied '
    'breadth on 2 of its 4 seats (N_eff 2.00 vs 3.43) and showed Applied 38.9% vs 53.0% deployed &mdash; the 11/16 header&rsquo;s '
    '&ldquo;1.2pp drift&rdquo; was scored on the older matrix. Fixed this cycle: held names are pulled, matrix refreshed 11/28 (55 symbols).<br><br>'
    '<b>Transcripts.</b> Visser 11/21 (Pomp) and 11/22 (solo); Camillo Grok 11/16&ndash;11/22. Gaps: no Camillo capture for 11/23&ndash;11/29 and '
    'no Visser after 11/22 (Thanksgiving; he planned no video). Every held theme voiced within 28 days; health care voiced 11/21&ndash;22, '
    'so the LLY / XBI 12/03 removal review is cleared. Lexicon false positives: &ldquo;grid goes down&rdquo; and Costco &ldquo;generators&rdquo; '
    '(prepping, not power demand), &ldquo;guard rails&rdquo; (agent payments), &ldquo;satellite radio&rdquo; (space), Camillo &ldquo;robotics&rdquo; inside the Amazon line.<br><br>'
    '<b>Data check (5.4b).</b> <b>Cybersecurity forward &rarr; working:</b> proposal Visser 11/21 (&ldquo;only way to protect against the agent swarms is '
    'agent swarms&rdquo;); A tightening on 2 &mdash; Palo Alto raised its FY27 revenue guide to $14.52&ndash;14.57B (from $14.10&ndash;14.20B), NGS ARR +66%, '
    'patching elevated for 18 months (11/18); Microsoft&rsquo;s November Patch Tuesday fixed 1,260 vulnerabilities vs the 973 September record (SANS 11/10). '
    'C: CIBR&ndash;SOXX 0.39, own-layer 0.85&ndash;0.97. <b>Semis held binding:</b> Nvidia FQ3 $115.8B, FQ4 guide $130B ex-China, supply commitments $279B &rarr; $390B; '
    'every TomorrowX CEO reported compute demand above supply. <b>Memory binding &rarr; working</b> (off row): spot and y/y easing (Visser: y/y gains down ~80% from '
    'end-Sept; TrendForce 11/18 buyers sidelined) vs contracts still rising into 1Q27 (Counterpoint). <b>Power: STALE EVIDENCE</b> (nothing newer than GEV Q3). '
    'IBIT, HOOD, AMZN, LLY, XBI held.<br><br>'
    '<b>Book changes (5.11).</b> See the cycle notes. No ADD qualifies; MU, BE, SLV ADD-WHEN untriggered (all under their 200-DMA). '
    'New theme <code>frontier_models</code> (Visser 11/21&ndash;22, Google recursive self-improvement, Anthropic IPO): GOOGL derived, ANT PROVISIONAL (6 sessions).<br><br>'
    '<b>Drift.</b> With CIBR at working: SOXX 16.5, IBIT 16.5, CIBR 17.6, AMZN 11.5, LLY 12.3, XBI 12.3, HOOD 13.2 vs deployed 16.8 / 16.8 / 15.0 / 11.2 / 13.4 / 13.4 / 13.4. '
    'Bands moved: AMZN 0.85 &rarr; 0.95 (under its 50-DMA), XBI 0.95 &rarr; 0.85 (back above). SPY, QQQ, IWM, SOXX, IBIT, HOOD under their 200-DMA.<br><br>'
    '<b>Inputs.</b> No cycle packet: Claude&rsquo;s own Yahoo pull, daily closes through Fri 11/27 (half day). Correlations Yahoo 1y, refreshed 11/28 and injected. '
    'Comparison column = deployed v3.16.</div>\n'
)


def patch_worksheet():
    need(WS)
    src = open(WS, encoding="utf-8").read()
    if "2026-11-28 &mdash; CYCLE" in src:
        print("  " + WS + ": already carries the 11/28 header - skipped")
        return
    m = re.search(r"const CORR=(\{.*?\});\n", src)
    if not m:
        sys.exit("ABORT [WS]: CORR literal not found")
    C = json.loads(m.group(1))
    for s in ("XBI", "CIBR"):
        if s not in C.get("1y", {}):
            sys.exit("ABORT [WS]: worksheet CORR has no " + s + " - mv the 11/28 corr_matrix.json into place and run inject_corr.py first")
    lines = src.split("\n")
    arr = re.compile(r"\[(\d[\d.]*),(\d[\d.]*),(\d[\d.]*),(\d[\d.]*)\]")
    done = []
    for i, l in enumerate(lines):
        mm = re.match(r'\s*\["[^"]+","([A-Z]+)",', l)
        if not mm:
            continue
        sym = mm.group(1)
        if sym in PX:
            if len(arr.findall(l)) != 1:
                sys.exit("ABORT [WS]: price array for " + sym + " found " + str(len(arr.findall(l))) + " times")
            p = PX[sym]
            l = arr.sub("[%.2f,%.2f,%.2f,%.1f]" % (p[0], p[1], p[2], p[3]), l, count=1)
            done.append(sym)
        if sym in WS_NOTES:
            note = WS_NOTES[sym].replace("'", "\\u2019")
            anchor = ",'11/16" if l.count(",'11/16") == 1 else ",'11/10"
            if l.count(anchor) != 1:
                sys.exit("ABORT [WS " + sym + "]: note anchor found " + str(l.count(anchor)) + " times")
            l = l.replace(anchor, ",'" + note + anchor[2:], 1)
        lines[i] = l
    out = "\n".join(lines)
    missing = sorted(set(PX) - set(done))
    if missing:
        sys.exit("ABORT [WS]: rows not found for " + " ".join(missing))
    for old, new in TIMING:
        one(out, old, "WS timing " + old)
        out = out.replace(old, new, 1)
    one(out, COMMENT_ANCHOR, "WS comment")
    out = out.replace(COMMENT_ANCHOR, COMMENT + COMMENT_ANCHOR, 1)
    one(out, H1_OLD, "WS h1")
    out = out.replace(H1_OLD, H1_NEW, 1)
    one(out, HDR_ANCHOR, "WS header")
    out = out.replace(HDR_ANCHOR, HEADER + HDR_ANCHOR, 1)
    backup(WS)
    open(WS, "w", encoding="utf-8").write(out)
    report(WS, src, out)
    print("  prices written: " + " ".join(done))
    if os.path.exists(WS_DATED):
        sys.exit("ABORT [WS]: " + WS_DATED + " already exists - dated snapshots are immutable")
    shutil.copy2(WS, WS_DATED)
    print("  " + WS_DATED + " written (snapshot)")


# ---------------------------------------------------------------------------
# 4. voiceCards.ts
# ---------------------------------------------------------------------------
VC = "src/data/voiceCards.ts"

VC_COMMENT = """// 2026-11-28 weekly cycle — FREEZE RECOMMENDED (cybersecurity forward -> working), pending C.
// New transcripts (alphaplaybook-transcripts): Visser 11/21 (Pomp), 11/22 (solo); Camillo Grok 11/16-11/22.
// No Visser after 11/22 (Thanksgiving) and no Camillo capture for 11/23-11/29. Cards stay pure summaries.
//
"""

VC_BLOCK = r"""export const VOICES: VoiceSection[] = [
  {
    name: 'Visser',
    headline: 'LONG SPEED, SHORT FRICTION',
    subtitle: 'Jordi Visser — macro framework for the AI and crypto economy',
    asOf: 'November 22, 2026',
    active: true,
    themes: [
      {
        name: 'The framework',
        editorial: `A brutal week: the damage that had been confined to AI stocks spread to the whole market. The S&P 500 finished about 12% below its high, the VIX volatility index closed near 40, banks fell about 9.5% in a week and Taiwan had its worst week in 35 years. He has rarely seen institutional managers this "beaten," and he thinks they are realizing that "capitalism is being destroyed by AI": when competition moves this fast, no business can count on a lasting moat, so investors pay less for future earnings. "Nothing has really changed on the fundamental side." Inflation expectations fell from 2.70% to 2.13%, the lowest since 2024, while Fed officials still talk about raising rates. Several of his panic gauges have triggered, which in the past were followed by good three-month returns. His guess is that the year-end "pain trade" is a sharp rally that starts with a day when nearly every stock rises, likely once the Fed signals it has done enough.`,
        tickers: [],
        curated: true,
      },
      {
        name: 'AI Buildout',
        editorial: `"Every single company that came to the stage, demand is greater than supply" for computing power, he says of this week's Tomorrow X summit, and Micron has "in no way, shape or form" missed anything. Yet Nvidia has fallen from about $240 to about $145: investors no longer know what any company will look like in five years, so even growing businesses get lower valuations. He sees little risk of an AI bubble, because physics, the cost of capital and local opposition to data centers all slow how fast supply can be built, while demand keeps growing exponentially. Memory prices are cooling: the year-over-year rise in DRAM prices has given back about 80% of where it stood at the end of September. He was stopped out of his short-term trades in Micron, Marvell and Nvidia.`,
        tickers: ['NVDA', 'MU'],
        curated: true,
      },
      {
        name: 'AI Applied',
        editorial: `"Anyone who says these are not AI related is out of their mind." The FAA ground stop, outages at Chase, Bank of America, Wells Fargo and other banks, and outages reaching the NSA and Apple left people stockpiling water and generators. In his view every piece of human-written software can be hacked: "The only way to protect against the agent swarms is to have agent swarms protecting against the agent swarms." He now thinks AI applications are "a safer place to be than the compute side." He still says Eli Lilly "will be the biggest company in the world," because drug approval and manufacturing create a moat that AI cannot shortcut. Google released four Gemini models in about a month and, he says, has reached the point where its AI helps improve itself. He calls Anthropic's IPO a success: it traded near $2 trillion on day one, and quarterly reports will now show how fast the business is growing.`,
        tickers: ['LLY', 'GOOGL'],
        curated: true,
      },
      {
        name: 'Tokenized Rails',
        editorial: `"Tokenization is going to happen. It is inevitable." He sees it as the bridge between traditional assets and cryptography, and expects next year to be "a massive year" for it, as people begin to doubt the security of their accounts and want to trade at any hour. Bitcoin itself has never been hacked; the Binance theft was a software or human failure. He points to new stocks being added every day to tokenized trading apps such as Liquid, and to the safety of moving money through fewer middlemen.`,
        tickers: [],
        curated: true,
      },
      {
        name: 'Monetary',
        editorial: `Bitcoin was near $60,000. In his new video, "Why Bitcoin Still Matters," he shows that this year it has moved with gold, against the dollar and against inflation-adjusted two-year interest rates, which sit about 2.6 points above expected inflation, a headwind for Bitcoin, gold and stocks alike. He still calls Bitcoin "the purest AI trade" and expects the rate headwind to turn, but he will not add until its price trend turns back up; in past cases like this, the following four months were almost always positive. Shares outstanding of the largest Bitcoin ETF are near a record, and financial advisers are the fastest-growing group of holders. Gold, silver and copper have all fallen as investors raise cash.`,
        tickers: ['BTC'],
        curated: true,
      },
    ],
  },
  {
    name: 'Camillo',
    headline: 'INFORMATION EDGE, NOT VIBES',
    subtitle: 'Chris Camillo — social arbitrage; a supporting voice that can point to ideas but not change themes',
    asOf: 'wk of Nov 16 – Nov 22 · via Grok',
    active: true,
    themes: [
      {
        name: 'Amazon over the Anthropic IPO',
        editorial: `Amazon is still by far his largest position, at roughly three quarters of his estimated portfolio. In a November 19 interview he said he will not buy the Anthropic IPO: Amazon, with AWS and its automated logistics, offers a better balance of risk and reward than a pure AI company, and open-source models may squeeze AI pricing even as they speed up adoption. Bloom Energy, about 4%, should benefit from stricter rules on how data centers get power, which favor cleaner and faster on-site power over traditional turbines. Robinhood, about 8%, is run "like a startup" and gains from the wealth younger investors will inherit. Smaller positions include TransAlta, SK Telecom (for its Anthropic stake), AMD, Micron and Amer Sports; he trimmed Take-Two.`,
        tickers: ['AMZN', 'BE', 'HOOD'],
        curated: true,
      },
      {
        name: 'Fear and patience',
        editorial: `He calls this a deep "fear cycle": the AI selloff and the political noise around data centers are driven by fear and misinformation more than by weaker businesses, much like the COVID crash, when obvious winners sold off with everything else. Even so, he is "fully levered down for weeks," "de-levered and waiting for things to rationalize," and "haven't started to add yet." He still runs a very concentrated book and accepts large drawdowns as the price of high long-term returns. During Nvidia's earnings call he joked that the company had replaced Jensen Huang with an AI chatbot.`,
        tickers: [],
        curated: true,
      },
    ],
  },
]

export default VOICES"""


def patch_voicecards():
    need(VC)
    src = open(VC, encoding="utf-8").read()
    if "asOf: 'November 22, 2026'" in src:
        print("  " + VC + ": already at 11/22 - skipped")
        return
    if "${" in VC_BLOCK:
        sys.exit("ABORT [VC]: template-literal hazard in new text")
    a = one(src, "// 2026-11-16 weekly cycle — CONFIRM THE BOOK pending the 11/16 packet (v3.16).", "VC comment")
    out = src[:a] + VC_COMMENT + src[a:]
    s = one(out, "export const VOICES: VoiceSection[] = [", "VC start")
    e = one(out, "]\n\nexport default VOICES", "VC end")
    e += len("]\n\nexport default VOICES")
    if e <= s:
        sys.exit("ABORT [VC]: end anchor precedes start anchor")
    out = out[:s] + VC_BLOCK + out[e:]
    backup(VC)
    open(VC, "w", encoding="utf-8").write(out)
    report(VC, src, out)


# ---------------------------------------------------------------------------
# 5. SignalRadar.tsx THEME_META
# ---------------------------------------------------------------------------
RD = "src/components/SignalRadar.tsx"

RD_ROWS = [
    ("AI Buildout", "Demand still exceeds supply",
     "Visser: every company at the Tomorrow X summit said demand for computing power exceeds supply, even as Nvidia fell from about $240 to $145. Camillo prefers Amazon and Bloom Energy to buying the Anthropic IPO."),
    ("AI Applied", "Agent swarms",
     "Visser: outages at banks, airlines and the FAA show every piece of software is exposed, and only AI defenders can stop AI attackers. He now calls applications such as Eli Lilly a safer place than compute."),
    ("Tokenized Rails", "Inevitable",
     "Visser: tokenization is inevitable and next year will be massive, as people start to doubt the security of their accounts. Camillo keeps Robinhood as his second-largest position."),
    ("Monetary", "Waiting for the turn",
     "Bitcoin near $60,000. Visser ties it to inflation-adjusted two-year rates and waits for its price trend to turn up; inflation expectations hit the lowest since 2024 while the Fed still talks about hikes."),
]


def js_str(s):
    s = s.replace("\\", "\\\\").replace("'", "\\u2019")
    out = []
    for ch in s:
        out.append(ch if ord(ch) < 128 else "\\u%04x" % ord(ch))
    return "'" + "".join(out) + "'"


def patch_radar():
    need(RD)
    src = open(RD, encoding="utf-8").read()
    if "tag: 'Agent swarms'" in src:
        print("  " + RD + ": already at 11/28 - skipped")
        return
    head = "const THEME_META: { name: string; tag: string; blurb: string; binding?: boolean }[] = ["
    s = one(src, head, "RD start")
    e = src.index("\n]\n", s)
    lines = [head]
    for name, tag, blurb in RD_ROWS:
        pad = " " * (16 - len(name))
        lines.append("  { name: " + js_str(name) + "," + pad + "tag: " + js_str(tag) + ", blurb: " + js_str(blurb) + " },")
    out = src[:s] + "\n".join(lines) + src[e:]
    backup(RD)
    open(RD, "w", encoding="utf-8").write(out)
    report(RD, src, out)


if __name__ == "__main__":
    for f in (PC, TM, WS, VC, RD):
        need(f)
    print("Cycle 2026-11-28. Backups -> " + BACKUP)
    patch_pullcorr()
    patch_theme_map()
    patch_worksheet()
    patch_voicecards()
    patch_radar()
    print("Done. Next: npm run build.")
