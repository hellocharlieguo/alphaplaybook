#!/usr/bin/env python3
"""
apply_cycle_2026_11_30.py — weekly cycle 2026-11-30 (covers 11/23-11/29).
Revised 11/30 after C's review: SOXX STAYS AT BINDING per C 11/30 (the recommended
binding->working move is NOT applied); everything else as proposed.

Touches five files (no cron, no BASE_PORTFOLIO, no systemMap - the freeze itself
is NOT in this script; it waits for C's approval, as on 11/28). Every edit is an
anchored find-replace with a count==1 abort, a timestamped backup OUTSIDE the
repo, and a line-count report.

  theme_map.json                  11/30 evidence notes; lexicon growth (agentic commerce, agentic assistants, FSD)
  v34_worksheet.html              11/30 row notes, prices (Yahoo close Mon 11/30), SOXX held at binding per C 11/30,
                                  MU working->cooling (off row), header, h1, comment
  v34_worksheet_2026-11-30.html   dated snapshot (copy of the canonical after patching)
  src/data/voiceCards.ts          Visser 11/28-11/29, Camillo 11/23-11/29
  src/components/SignalRadar.tsx  THEME_META chips

corr_matrix.json is NOT refreshed this cycle (11/28 refresh, 56 symbols, every held
name present, worksheet CORR identical) - the script checks the worksheet CORR
carries all seven held names before touching anything.
Idempotent: a file that already carries its 11/30 marker is skipped.
Compiles under Python 3.11 (no same-quote reuse inside f-strings).

    cd ~/Desktop/alphaplaybook
    python3 ~/Downloads/apply_cycle_2026_11_30.py
"""
import json, os, re, shutil, sys, time

STAMP = time.strftime("%Y%m%d-%H%M%S")
BACKUP = os.path.join(os.path.expanduser("~"), "Desktop", "alphaplaybook_backups", STAMP)
HELD = ("SOXX", "IBIT", "CIBR", "LLY", "XBI", "HOOD", "AMZN")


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
# 1. theme_map.json  (format: json.dumps(indent=1, ensure_ascii=False) + "\n")
# ---------------------------------------------------------------------------
TM = "theme_map.json"

TM_NOTES = {
    "semis_compute": "2026-11-30: HOLD BINDING per C 11/30 (5.4b A read mixed; Grok Bot recommended working - not applied, revisit next cycle). Proposal: Visser 11/28 Pomp 00:04:03 'another I want to say slowdown situation' (export curbs reinforced, Asian data-center financing stopping); 00:14:11 'if SpaceX didn't renew with Anthropic, they're reducing their rental prices, which have been basically out of control this whole year'; 11/29 00:02:31 the slowdown 'prevents a bubble. It prevents an overbuild', 00:02:12 'the AI progress is not slowing'. Counter-view, same voice: 11/28 00:26:06 'I love how cheap the AI compute names are... insatiable demand'. EASING (price of the scarce input): Ornn H200 rental -16% from its 11/11 peak to $6.53/GPU-hr, B300 -24% from mid-Oct to $10.87, B200 -8.8% (Tremor 11/25); SpaceX small-cluster Blackwell quotes $15-15.50 -> $10-12 (SemiAnalysis note 11/25, via Wccftech; unconfirmed by SpaceX). EASING (financing/guidance): ~$7.75B of Asian data-center loans paused after the 11/16 BIS licence rule (Bloomberg/Straits Times 11/25-26); TrendForce 11/30: Nvidia reducing circular financing strains neocloud cash flow, Chinese CSPs extend server demand cuts into 2027. STILL TIGHT: Nvidia FQ3 (11/17) FQ4 guide $130B, supply commitments $279B -> $390B; Evercore 11/27: new rental rates still near its Q4 deal assumptions (~$42-50M per MW-yr); server DRAM contracts still rising (TrendForce 11/30). Reading mixed; C kept binding for now.",
    "memory": "2026-11-30: working -> COOLING recommended (off row; easing on 2). Proposal: Visser 11/29 00:22:05 'We continue to see DRAM prices come off'; 00:22:35 'an 88% decline from where we were mid Sep'; 00:22:46 'one times the price of a year ago and declining'; 11/28 00:14:25 'prices are flatlining... year-over-year they're dropping'. A1 price momentum: TrendForce Nov contracts (11/30) PC DRAM DDR4 8Gb $28, +1.8% m/m vs +4-25% monthly earlier; consumer DRAM flat on every product; NAND MLC 128Gb -8.0% m/m, first fall in 23 months (SEDaily 11/30). A2 revisions: TrendForce 11/25 bulletin lowered its 2027 contract-price forecast; spot weak. Still tight: server DRAM contracts still rising; HBM and high-end DDR5 tight; >50% of capacity under LTAs (SEDaily 11/30). MU 11.4% under its 200-DMA - ADD-WHEN trigger unchanged (~$779).",
    "power_grid": "2026-11-30: rotating review - STALE flag CLEARED, HOLD binding (off row). New dated read: Siemens Energy FY26 (11/11 call; Utility Dive 11/17): gas-turbine backlog 65 GW incl. 42 GW ordered in FY26; US orders +70% y/y; new 20-yr service contracts carry margins ~5 pts higher on higher market prices; Q4 gas orders 'moderated' (project phasing). Data-center policy more conservative after the midterms and power constraints may curb 2028 build-outs (TrendForce 11/30). Camillo (Grok 11/23-11/29, tracker estimate): Bloom ~4%, buying on selloffs. BE +18.0% 11/27-11/30 on UBS Buy reiteration ($350, 11/30: no order cancellations, 2027-28 estimates intact) - price, not evidence. BE-SOXX 3m corr 0.84, near the 0.85 misfit line.",
    "distribution": "2026-11-30: HOLD working/contested. Camillo (Grok 11/23-11/29, line 15): Amazon ~70%+ and his stated #1 (community-tracker estimate, unofficial); Nov 27 he sees bearish spins on AI news outweighing bullish ones. No Visser line on Amazon this window.",
    "ai_biology": "2026-11-30: no thesis line this window (Visser 11/28 00:10:59 mentions health care incl. pharma only as a defensive rotation - lexicon pointer, not evidence). Theme last described 11/21-22; 28-day silence would start a removal review on 12/19 if nothing new.",
    "healthcare_basket": "2026-11-30: as ai_biology - rotation mention only (Visser 11/28 00:10:59). 28-day review date 12/19-20.",
    "cybersecurity": "2026-11-30: WORKING confirmed - third read. CrowdStrike FQ3 (reported 11/23, pulled forward from 12/01): record net new ARR $419M (+58% y/y), ending ARR $6.26B (+27%, fifth straight acceleration), FY27 net new ARR growth guide raised 1,060 bp to 45%; Falcon Guardian (securing AI agents) >$100M ARR in year one; all-stock deal to acquire Zscaler (~$43.9B, 1.135 CRWD per ZS). The 11/28 alternative (hold forward until CrowdStrike reports) is resolved. C COMPOSITION FLAG: First Trust holdings 11/27 - pure-play security names ~51% of CIBR (~56% incl. F5/Akamai/Commvault); the rest is Cisco 7.2, Broadcom 6.9, Accenture, IBM, Microsoft, Alphabet, Infosys, defense IT (classification is ours, inferred). < 70% -> flag. CRWD 7.7 + ZS 4.6 = 12.2% of CIBR merge into one name on close. Fit by correlation still holds (CIBR-PANW 0.85, -CRWD 0.86, -SOXX 0.39).",
    "tokenization": "2026-11-30: HOLD working (mixed read). Visser 11/28 00:50:21 tokenization 'the most important thing to happen to the capital markets ever'; 00:21:47 'one of the most important stories... and the least understood'. rwa.xyz 11/27 (OnchainBeat): tokenized stocks $3.61B (-6.9% in 30 days) but holder addresses 5.02M (+8.4%); monthly transfer volume ~$97B. Camillo (tracker estimate): Robinhood ~8%.",
    "agent_payments": "2026-11-30: Visser 11/28 00:49:31 agentic commerce 'is going to increase every single day'; 00:50:51 'Agentic commerce is going to happen, which means activity is going to move onchain'. Lexicon gap fixed: 'agentic commerce' was unmapped. COIN 39% under its 200-DMA, CRCL 44% under - no entry.",
    "consumer_agent_platform": "2026-11-30: Pomp 11/28 (host) on Black Friday agentic shopping assistants; Visser agrees agentic commerce grows daily. Supports the consumer-agents wave; not a wave advance (no shipped-product step change).",
    "bitcoin": "2026-11-30: HOLD binding. Visser 11/28 00:21:27 Bitcoin 'about 30% liquidity and 70% innovation' - innovation at the lows of the year, liquidity the tightest; trades with gold, silver, the dollar and real 2-year rates; needs the Nasdaq/semis to stabilize and the Fed to signal it is done (12/09 FOMC). BTC $58-60k (host, 11/28). Liquidity is a price input, not a stage call.",
    "gold": "2026-11-30: Visser 11/28: gold and silver traded 'equally as horrible' as Bitcoin this year - liquidity assets.",
    "silver": "2026-11-30: as gold. SLV 35.6% under its 200-DMA.",
    "compute_capacity": "2026-11-30: Visser 11/28 00:04:14 SpaceX 'looking to fill the compute that Anthropic is not going to continue with'. Anthropic S-1/A: SpaceX.AI agreements up to $120.5B through 2029, cancellable on 90 days' notice after Jan/Mar 2027. Read under semis_compute (rental prices).",
    "frontier_models": "2026-11-30: no Visser thesis line this window beyond the SpaceX/Anthropic compute story. ANT has ~8 sessions - still PROVISIONAL. GOOGL 12.2% under its 200-DMA (trigger ~$336).",
    "robotics": "2026-11-30: Visser 11/28 00:26:12 AI demand 'will continue to expand into robotics, into FSD' (passing). Vehicles STILL NOT DERIVED and trend UNASSIGNED since 11/16 - C to assign a trend before derivation.",
}

LEX_ADD = {
    "agent_payments": "|\\bagent(?:ic)? commerce\\b",
    "consumer_agent_platform": "|\\bagentic (?:ai )?assistants?\\b|\\bshopping agents?\\b",
    "robotics": "|\\bFSD\\b",
}


def patch_theme_map():
    need(TM)
    src = open(TM, encoding="utf-8").read()
    d = json.loads(src)
    if json.dumps(d, indent=1, ensure_ascii=False) + "\n" != src:
        sys.exit("ABORT [TM]: theme_map.json formatting differs from indent=1 - not rewriting")
    if d.get("_revised") == "2026-11-30":
        print("  " + TM + ": already 2026-11-30 - skipped")
        return
    if d.get("_revised") != "2026-11-28":
        sys.exit("ABORT [TM]: expected _revised 2026-11-28, found " + str(d.get("_revised")))
    th = d["themes"]
    for k, note in TM_NOTES.items():
        if k not in th:
            sys.exit("ABORT [TM]: theme " + k + " missing")
        old = th[k].get("note", "")
        th[k]["note"] = note + (" " + old if old else "")
    for k, add in LEX_ADD.items():
        lex = th[k].get("lex", "")
        if add[1:] in lex:
            continue
        th[k]["lex"] = lex + add if lex else add[1:]
    d["_revised"] = "2026-11-30"
    out = json.dumps(d, indent=1, ensure_ascii=False) + "\n"
    backup(TM)
    open(TM, "w", encoding="utf-8").write(out)
    report(TM, src, out)


# ---------------------------------------------------------------------------
# 2. v34_worksheet.html
# ---------------------------------------------------------------------------
WS = "v34_worksheet.html"
WS_DATED = "v34_worksheet_2026-11-30.html"

# Grok Bot's own pull: Yahoo daily closes through Mon 11/30 (same method reproduces the
# 11/28 values exactly on the 11/27 cutoff). [px, d50, d200, rsi14]
PX = {
    "GEV": [776.26, 876.82, 950.38, 46.5], "VST": [126.87, 138.89, 150.42, 46.8],
    "SOXX": [137.91, 164.49, 161.38, 44.2], "MU": [690.46, 882.36, 779.04, 44.4],
    "LITE": [550.74, 789.17, 814.67, 43.0], "COHR": [242.64, 248.81, 296.22, 55.3],
    "BE": [192.42, 224.02, 224.35, 50.8], "ASML": [1316.13, 1596.47, 1599.34, 37.8],
    "AMZN": [258.74, 255.27, 246.33, 51.5], "LLY": [1394.32, 1291.59, 1126.75, 56.6],
    "XBI": [160.26, 152.68, 144.22, 59.9], "CIBR": [101.20, 100.68, 85.78, 57.0],
    "BBH": [259.35, 247.65, 212.40, 58.9], "HOOD": [69.31, 94.01, 90.63, 36.7],
    "ETHA": [36.81, 51.86, 48.11, 27.5], "COIN": [103.91, 156.38, 171.13, 30.6],
    "IBIT": [32.92, 43.55, 40.75, 24.5], "SLV": [38.80, 49.02, 60.21, 34.9],
}

TIMING = [  # (old row prefix, new row prefix)
    ('["memory","MU","working",', '["memory","MU","cooling",'),
]

WS_NOTES = {
    "SOXX": "11/30: HOLD BINDING per C 11/30. Data check read mixed (Grok Bot recommended working; C kept binding for now). Proposal: Visser 11/28 (Pomp 00:04:03) “another... slowdown situation” - export curbs reinforced, Asian data-center financing stopping; 00:14:11 SpaceX “reducing their rental prices, which have been basically out of control”; 11/29 00:02:31 the slowdown “prevents a bubble. It prevents an overbuild”. EASING: GPU rental - Ornn H200 -16% from its 11/11 peak to $6.53/hr, B300 -24% since mid-Oct (Tremor 11/25); SpaceX Blackwell small-cluster quotes $15-15.50 -> $10-12 (SemiAnalysis 11/25, unconfirmed). Financing - ~$7.75B of Asian data-center loans paused after the 11/16 BIS licence rule (Bloomberg 11/25); TrendForce 11/30: Nvidia trimming circular financing, Chinese CSP server cuts into 2027. TIGHT: Nvidia FQ3 (11/17) FQ4 guide $130B, supply commitments $390B; Evercore 11/27 rental rates still near its Q4 deal assumptions. B: SOXX +39.4% 1y vs NVDA -13.8, AVGO -19.5, AMD +96.7, MU +192; 14.5% under its 200-DMA (band 0.75 unchanged). Had it moved to working: SOXX 15.4%, AI Buildout 15.4. Visser still “love[s] how cheap the AI compute names are” (00:26:06) - a price view, not a bottleneck read. ",
    "MU": "11/30: working -> COOLING (off row, easing on 2). Visser 11/29 00:22:35 DRAM y/y “an 88% decline from where we were mid Sep”, now “one times the price of a year ago and declining”. TrendForce Nov contracts (11/30): PC DRAM +1.8% m/m (was +4-25% a month), consumer DRAM flat on every product, NAND -8.0% (first fall in 23 months); 11/25 bulletin cut the 2027 contract-price forecast. Still tight: server DRAM rising, HBM/high-end DDR5 tight, >50% of capacity under LTAs. 11.4% under its 200-DMA - ADD-WHEN trigger ~$779. ",
    "GEV": "11/30: rotating review - STALE flag CLEARED, binding held (off row). Siemens Energy FY26 (11/11): gas-turbine backlog 65 GW incl. 42 GW ordered in FY26, US orders +70% y/y, new 20-yr service contracts ~5 pts higher margin on higher market prices; Q4 gas orders moderated (project phasing). 18.3% under its 200-DMA. ",
    "VST": "11/30: prices refreshed. ",
    "LITE": "11/30: prices refreshed. ",
    "COHR": "11/30: prices refreshed. Optical silent this window. ",
    "BE": "11/30: Camillo (Grok 11/23-11/29; tracker estimate) Bloom ~4%, buying on selloffs - on-site power for data centers. +18.0% since 11/27 on a UBS Buy reiteration (11/30: no order cancellations, 2027-28 estimates intact) - price, not evidence. Still 14.2% under its 200-DMA (trigger ~$224). BE-SOXX 3m corr 0.84. ",
    "ASML": "11/30: prices refreshed. Lithography silent this window. ",
    "AMZN": "11/30: HOLD working/contested. Camillo (Grok 11/23-11/29, tracker estimate) Amazon ~70%+, his stated #1. No Visser line. Entry band 0.95 -> 0.85 (back above its 50-DMA, stretch 1.4%). ",
    "LLY": "11/30: HOLD working. No thesis line this window - Visser 11/28 mentions health care/pharma only as a defensive rotation. Theme last described 11/21-22; removal review would open 12/19 if silent. ",
    "XBI": "11/30: HOLD forward. As LLY - rotation mention only; review date 12/19-20. ",
    "CIBR": "11/30: WORKING confirmed - third read (the 11/28 alternative is resolved). CrowdStrike FQ3 (11/23, pulled forward from 12/01): record net new ARR $419M (+58% y/y), ARR $6.26B (+27%, fifth straight acceleration), FY27 net new ARR growth guide +1,060 bp to 45%; AI-agent security product >$100M ARR in year one; agreed to buy Zscaler (all stock, ~$43.9B). COMPOSITION FLAG (5.4b C): First Trust 11/27 holdings - pure-play security ~51% (~56% with F5/Akamai/Commvault; our classification, inferred), < 70%; Cisco 7.2, Broadcom 6.9, Accenture/IBM/Microsoft/Alphabet fill the rest. Correlation fit still holds (CIBR-PANW 0.85, -CRWD 0.86, -SOXX 0.39). Entry band 0.95 -> 0.85 (back above its 50-DMA, stretch 0.5%). ",
    "BBH": "11/30: prices refreshed. ",
    "HOOD": "11/30: HOLD working. Visser 11/28 00:50:21 tokenization “the most important thing to happen to the capital markets ever”. rwa.xyz 11/27: tokenized stocks $3.61B (-6.9% in 30 days), holders 5.02M (+8.4%) - mixed. Camillo ~8% (tracker estimate). 23.5% under its 200-DMA. ",
    "ETHA": "11/30: prices refreshed. Settlement layer silent this window. ",
    "COIN": "11/30: Visser 11/28 00:49:31 agentic commerce “is going to increase every single day”. 39.3% under its 200-DMA - no entry. ",
    "IBIT": "11/30: HOLD binding. Visser 11/28 00:21:27 Bitcoin “about 30%... liquidity and 70% innovation”, both at their worst of the year; BTC $58-60k per the host; he waits for the Fed (12/09) and a Nasdaq/semis bottom. Liquidity is a price input (band 0.75 unchanged), not a stage call. ",
    "SLV": "11/30: Visser 11/28: silver and gold traded as badly as Bitcoin this year - liquidity assets. 35.6% under its 200-DMA. ",
}

COMMENT_ANCHOR = "// 2026-11-28 CYCLE: FREEZE RECOMMENDED"
COMMENT = ("// 2026-11-30 CYCLE: FREEZE RECOMMENDED (pending C) - CIBR forward->working (third read: CrowdStrike FQ3 11/23) "
           "SOXX held at binding per C 11/30 (5.4b A mixed: GPU rental prices and Asian data-center financing easing vs Nvidia guidance; working was recommended, not applied). "
           "MU working->cooling (off row). Technicals: Grok Bot's Yahoo pull, closes through Mon 11/30. CORR = 11/28 matrix (unchanged). "
           "Comparison column = deployed v3.16.\n")

H1_OLD = "&middot; 2026-11-28 &middot; FREEZE RECOMMENDED (CIBR &rarr; working) &middot; 7 names"
H1_NEW = "&middot; 2026-11-30 &middot; FREEZE RECOMMENDED (CIBR &rarr; working; SOXX held binding per C) &middot; 7 names"

HDR_ANCHOR = ('<div class="sub" style="border-left:3px solid var(--pin);padding-left:10px;margin-top:10px;color:var(--dim)">'
              '<b style="color:var(--text)">2026-11-28 &mdash;')
HEADER = (
    '<div class="sub" style="border-left:3px solid var(--pin);padding-left:10px;margin-top:10px;color:var(--dim)">'
    '<b style="color:var(--text)">2026-11-30 &mdash; CYCLE: FREEZE RECOMMENDED (pending C). One rung passed 5.4b: CIBR forward &rarr; working '
    '(carried from 11/28, now on a third read). SOXX held at binding per C 11/30 (data check read mixed; working was recommended, not applied). '
    'No ticker-set change. Engine drift 1.7pp one-way vs deployed v3.16.</b><br><br>'
    '<b>Blockers.</b> None. <code>corr_matrix.json</code> (11/28, 56 symbols) carries every held name and matches the worksheet CORR. '
    'Twelve Data key not on the machine that ran the cycle: <code>cycle_packet.py --pull</code> wrote no capture, so technicals are a Yahoo pull '
    '(method reproduces the 11/28 numbers exactly on the 11/27 cutoff).<br><br>'
    '<b>Transcripts.</b> Visser 11/28 (Pomp, published Saturday after Thanksgiving) and 11/29 (solo); Camillo Grok 11/23&ndash;11/29 '
    '(window matches the name, not a duplicate of 11/16&ndash;11/22; its position sizes are community-tracker estimates and are marked as such). '
    'Every held theme voiced within 28 days; health care was only mentioned as a defensive rotation this window, so LLY / XBI / CIBR reach 28 days on '
    '12/19&ndash;20 unless voiced again. Lexicon false positives: &ldquo;healthcare incl. pharma&rdquo; (rotation), &ldquo;hackings&rdquo; (crypto fear), '
    'Grok Bot shopping-assistant email (ad read). Lexicon gap fixed: &ldquo;agentic commerce&rdquo; now maps to agent payments.<br><br>'
    '<b>Data check (5.4b).</b> <b>Semis held binding per C 11/30:</b> proposal Visser 11/28 (&ldquo;another... slowdown situation&rdquo;; SpaceX &ldquo;reducing their '
    'rental prices&rdquo;) and 11/29 (&ldquo;prevents an overbuild&rdquo;). Easing: GPU rental (Ornn H200 &minus;16% from its 11/11 peak, B300 &minus;24% since mid-Oct; '
    'SpaceX Blackwell quotes $15 &rarr; $10&ndash;12, SemiAnalysis 11/25) and financing (~$7.75B of Asian data-center loans paused after the BIS rule, Bloomberg 11/25; '
    'TrendForce 11/30 Nvidia trimming circular financing). Tight: Nvidia FQ4 guide $130B and $390B supply commitments (11/17). Mixed (working recommended; C kept binding). '
    '<b>Cybersecurity working confirmed:</b> CrowdStrike FQ3 (11/23) record net new ARR $419M (+58%), FY27 net new ARR guide +1,060bp. '
    '<b>Composition flag:</b> CIBR is ~51% pure-play security (First Trust 11/27; our classification) &lt; 70%. '
    '<b>Memory working &rarr; cooling</b> (off row): TrendForce Nov PC DRAM +1.8% m/m, consumer DRAM flat, NAND &minus;8%; 2027 forecast cut. '
    '<b>Power: STALE flag cleared</b> (Siemens Energy FY26 11/11: 65 GW turbine backlog, US orders +70%), binding held, off row. IBIT, HOOD, AMZN, LLY, XBI held.<br><br>'
    '<b>Book changes (5.11).</b> See the cycle notes. TLN qualifies on mechanics (8.4%, funded SOXX &minus;4.4) but would reverse C&rsquo;s 11/04 power exit - not added, open for C. TEM/ABCL and CRWD/PANW mostly displace same-theme holdings; PLTR logged. MU, BE, SLV, GOOGL ADD-WHEN untriggered (all under their 200-DMA). '
    'Robotics still underived (trend unassigned - C).<br><br>'
    '<b>Drift.</b> Recommended (SOXX held binding per C): CIBR 16.7, SOXX 16.6, IBIT 16.6, HOOD 13.2, LLY 13.1, XBI 13.1, AMZN 10.9 vs deployed 15.0 / 16.8 / 16.8 / 13.4 / 13.4 / 13.4 / 11.2. '
    'Trends: AI Applied 53.7, AI Buildout 16.6, Monetary 16.6, Tokenized Rails 13.2. Had SOXX moved to working: SOXX 15.4, CIBR 16.9. '
    'Bands moved: CIBR 0.95 &rarr; 0.85 and AMZN 0.95 &rarr; 0.85 (both back above their 50-DMA). SPY, QQQ, IWM, SOXX, IBIT, HOOD under their 200-DMA.<br><br>'
    '<b>Inputs.</b> No cycle packet: Grok Bot&rsquo;s Yahoo pull, daily closes through Mon 11/30. Correlations Yahoo 1y from 11/28, unchanged. '
    'Comparison column = deployed v3.16.</div>\n'
)


def patch_worksheet():
    need(WS)
    src = open(WS, encoding="utf-8").read()
    if "2026-11-30 &mdash; CYCLE" in src:
        print("  " + WS + ": already carries the 11/30 header - skipped")
        return
    if "2026-11-28 &mdash; CYCLE" not in src:
        sys.exit("ABORT [WS]: canonical worksheet is not the 11/28 cycle - git pull first")
    m = re.search(r"const CORR=(\{.*?\});\n", src)
    if not m:
        sys.exit("ABORT [WS]: CORR literal not found")
    C = json.loads(m.group(1))
    for s in HELD:
        if s not in C.get("1y", {}):
            sys.exit("ABORT [WS]: worksheet CORR has no " + s + " - run inject_corr.py first")
    lines = src.split("\n")
    arr = re.compile(r"\[(\d[\d.]*),(\d[\d.]*),(\d[\d.]*),(\d[\d.]*)\]")
    why = re.compile(r"(\]\s*,\s*[\d.]+\s*,')")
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
            if len(why.findall(l)) != 1:
                sys.exit("ABORT [WS " + sym + "]: note anchor found " + str(len(why.findall(l))) + " times")
            l = why.sub(lambda g: g.group(1) + note, l, count=1)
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
    if os.path.exists(WS_DATED):
        sys.exit("ABORT [WS]: " + WS_DATED + " already exists - dated snapshots are immutable (do not mv the review copy into the repo)")
    backup(WS)
    open(WS, "w", encoding="utf-8").write(out)
    report(WS, src, out)
    print("  prices written: " + " ".join(done))
    shutil.copy2(WS, WS_DATED)
    print("  " + WS_DATED + " written (snapshot)")


# ---------------------------------------------------------------------------
# 3. voiceCards.ts
# ---------------------------------------------------------------------------
VC = "src/data/voiceCards.ts"

VC_COMMENT = """// 2026-11-30 weekly cycle — FREEZE RECOMMENDED (cybersecurity forward -> working; semis held at binding per C 11/30), pending C.
// New transcripts (alphaplaybook-transcripts): Visser 11/28 (Pomp), 11/29 (solo); Camillo Grok 11/23-11/29.
// Camillo position sizes come from community trackers, not from him - the card says so. Cards stay pure summaries.
//
"""

VC_BLOCK = r"""export const VOICES: VoiceSection[] = [
  {
    name: 'Visser',
    headline: 'LONG SPEED, SHORT FRICTION',
    subtitle: 'Jordi Visser — macro framework for the AI and crypto economy',
    asOf: 'November 29, 2026',
    active: true,
    themes: [
      {
        name: 'The framework',
        editorial: `"Nothing has had a big shift in terms of AI," he says: earnings are still good and estimates are still rising around the world, but stock multiples have shrunk, so for now he is watching technical signals rather than fundamentals. Hedge funds have cut their market exposure to unusually low levels, and his cross-asset panic gauge has triggered, which in the past has marked areas where bottoms form. The question he is focused on is whether this becomes a V-shaped bottom, which historically gets back to record highs within about seven months, or a slower U. He expects a V, because he does not see a recession or falling earnings. The catalyst he is waiting for is the Fed's December 9 meeting: inflation expectations are near four-year lows while Fed officials still talk tough, New York Fed President Williams expects lower inflation in 2027, and Visser thinks inflation is peaking. "Super intelligence is the most deflationary thing you can have." He holds a lot of cash and has put only small amounts to work.`,
        tickers: [],
        curated: true,
      },
      {
        name: 'AI Buildout',
        editorial: `Jensen Huang is back at Nvidia, but Visser says the uncertainty is not over: Huang still has to testify, and advanced chips were reportedly found at a company getting around export rules. Tighter export curbs have stalled data-center financing in Asia, and SpaceX is cutting the prices it charges to rent its computing power after Anthropic said it will not renew part of its contract. He calls this a slowdown and says that is not a bad thing: "It prevents a bubble. It prevents an overbuild." AI progress itself "is not slowing," and he says "I love how cheap the AI compute names are," with demand set to grow for years into robotics and self-driving. Memory prices are cooling quickly: DRAM prices that were about eight times their year-earlier level in mid-September are now roughly flat with a year ago and still falling.`,
        tickers: ['NVDA'],
        curated: true,
      },
      {
        name: 'AI Applied',
        editorial: `AI shopping assistants are now emailing and texting people ahead of Black Friday. "Agentic commerce is going to increase every single day going forward," he says, even if it will not grow as fast as AI usage itself. He thinks AI's gains will flow mostly to the biggest companies and to small entrepreneurs, which sharpens the divide between workers and shareholders; programs like SpaceX giving shares to American children are one way companies may have to give back. Investors have meanwhile moved money into defensive sectors such as consumer staples and health care.`,
        tickers: [],
        curated: true,
      },
      {
        name: 'Tokenized Rails',
        editorial: `"Tokenization is the most important thing to happen to the capital markets ever." He calls it one of the most important and least understood stories in markets: it changes how anyone can raise or access capital, down to investing pennies in a fraction of an asset. As agentic commerce grows, more activity will move on chain, and he believes that by the end of 2027 people will see they underestimated how much AI was merging with crypto.`,
        tickers: [],
        curated: true,
      },
      {
        name: 'Monetary',
        editorial: `With Bitcoin near $60,000, he sees it as roughly 30% a bet on liquidity and 70% a bet on innovation, and both are at their worst of the year: the dollar and inflation-adjusted two-year interest rates are near their highs, and the Fed sounds as hawkish as it has all year. It has traded alongside gold and silver, which have also fallen. It needs the Nasdaq and chip stocks to stabilize and the Fed to signal it is done; he points to what Bitcoin did after the Fed turned in 2018 and 2022. He thinks nobody should hold none, and nobody should hold only Bitcoin.`,
        tickers: ['BTC'],
        curated: true,
      },
    ],
  },
  {
    name: 'Camillo',
    headline: 'INFORMATION EDGE, NOT VIBES',
    subtitle: 'Chris Camillo — social arbitrage; a supporting voice that can point to ideas but not change themes',
    asOf: 'wk of Nov 23 – Nov 29 · via Grok',
    active: true,
    themes: [
      {
        name: 'Ground truth over feelings',
        editorial: `He posted few new stock calls this week. In a November 25 thread on a volatile day he wrote that painful days are part of building wealth over decades: "Days like today aren't an interruption… They're part of it." His advice: revisit your thesis, anchor it in what you can observe rather than in how the market feels, separate what has actually changed from what only feels different, and manage leverage, because "being right eventually means nothing if you can't afford to be wrong temporarily." On November 27 he said bearish takes on AI news are getting more attention than bullish ones, so he finds it hard to see sentiment turning soon. He has cut the leverage on his AI positions.`,
        tickers: [],
        curated: true,
      },
      {
        name: 'Still concentrated in Amazon',
        editorial: `He does not publish his portfolio. Community trackers built from his posts and interviews estimate that Amazon, which he has called his top position, is about 70% or more of it, with Robinhood around 8% and Bloom Energy around 4% (bought on selloffs as a way to put power directly at data centers), and smaller stakes in TransAlta, SK Telecom, AMD and Micron. These are estimates, not his own figures. He has described Nvidia as a leveraged bet on the AI trade as a whole: "If the AI trade wins, Nvidia wins."`,
        tickers: ['AMZN', 'HOOD', 'BE'],
        curated: true,
      },
    ],
  },
]

export default VOICES"""


def patch_voicecards():
    need(VC)
    src = open(VC, encoding="utf-8").read()
    if "asOf: 'November 29, 2026'" in src:
        print("  " + VC + ": already at 11/29 - skipped")
        return
    if "asOf: 'November 22, 2026'" not in src:
        sys.exit("ABORT [VC]: voiceCards.ts is not at the 11/28 cycle - git pull first")
    if "${" in VC_BLOCK:
        sys.exit("ABORT [VC]: template-literal hazard in new text")
    a = one(src, "// 2026-11-28 weekly cycle — FREEZE RECOMMENDED (cybersecurity forward -> working), pending C.", "VC comment")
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
# 4. SignalRadar.tsx THEME_META
# ---------------------------------------------------------------------------
RD = "src/components/SignalRadar.tsx"

RD_ROWS = [
    ("AI Buildout", "A slowdown, not a bust",
     "Visser: export curbs, stalled data-center loans in Asia and cheaper rented computing power point to a slowdown that he says prevents an overbuild. He still loves how cheap AI chip stocks are; memory prices are cooling fast."),
    ("AI Applied", "Agentic commerce",
     "Visser: AI shopping assistants mean agentic commerce will grow every single day. He expects AI gains to flow mostly to the largest companies, widening the gap between workers and shareholders."),
    ("Tokenized Rails", "Least understood story",
     "Visser: tokenization is the most important thing to happen to capital markets ever, and agentic commerce will move more activity on chain. Camillo's Robinhood stake is about 8% by tracker estimates."),
    ("Monetary", "Waiting on the Fed",
     "Bitcoin near $60,000. Visser calls it 30% liquidity and 70% innovation, both at their worst of the year, and looks to the Fed's December 9 meeting for the turn."),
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
    if "tag: 'Waiting on the Fed'" in src:
        print("  " + RD + ": already at 11/30 - skipped")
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
    for f in (TM, WS, VC, RD):
        need(f)
    print("Cycle 2026-11-30. Backups -> " + BACKUP)
    patch_theme_map()
    patch_worksheet()
    patch_voicecards()
    patch_radar()
    print("Done. Next: npm run build.")
