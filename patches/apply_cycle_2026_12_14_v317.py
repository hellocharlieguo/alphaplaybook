#!/usr/bin/env python3
"""
apply_cycle_2026_12_14_v317.py - FREEZE v3.17 (2026-12-14-v3.17-add-pltr).
C APPROVED 2026-12-14 4:11 PM CT: "Freeze v3.17 with SOXX at working and PLTR added at working."
This is C's explicit approval to change BASE_PORTFOLIO, PORTFOLIO_VERSION and systemMap and to add the PLTR worksheet row.

Step 0 runs patches/apply_cycle_2026_12_14.py (rev 2: SOXX working, CIBR/IBIT binding, no TLN,
        sovereign_ai -> enterprise_ai_software, notes, prices, chips) if it has not been applied yet.
Then the freeze (anchored find-replace, count==1 abort, backup OUTSIDE the repo, line-count report):

  server/daily-cron.cjs            BASE_PORTFOLIO -> 8 names (engine weights at the 12/14 closes, rounded to 0.1,
                                   sum 100.0), PORTFOLIO_VERSION -> 2026-12-14-v3.17-add-pltr, header comment
  src/data/systemMap.ts            Freeze node v3.17, version string, Names 8, changelog row
  src/components/Portfolio.tsx     PLTR display name / colour (AI Application)
  theme_map.json                   PLTR status candidate -> held; theme timing entry dropped (the row carries it); freeze notes
  v34_worksheet.html               PLTR row (enterprise AI software, working / leader), h1, freeze banner, comment
  v34_worksheet_2026-12-14.html    dated snapshot = the frozen worksheet (as the v3.16 freeze did with v34_worksheet_2026-11-04.html)

Comparison column in the worksheet stays = deployed v3.16 for this freeze sheet (the v3.16 freeze did the same with v3.15).
src/data/bookSnapshot.ts is GENERATED from daily-cron.cjs by npm run build (prebuild); it is part of the freeze commit
(the v3.16 freeze committed it) but is never hand-edited.  src/data/voiceCards.ts is NOT touched.
corr_matrix.json is not refreshed (11/28 matrix already holds PLTR and every held name).
Idempotent: a file that already carries its v3.17 marker is skipped.

    cd <repo root>
    python3 patches/apply_cycle_2026_12_14_v317.py
"""
import json, os, re, runpy, shutil, sys, time
from decimal import Decimal, ROUND_HALF_UP

STAMP = time.strftime("%Y%m%d-%H%M%S")
BACKUP = os.path.join(os.path.expanduser("~"), "alphaplaybook_backups", STAMP + "-v317")
V2 = "patches/apply_cycle_2026_12_14.py"
VERSION = "2026-12-14-v3.17-add-pltr"

# name: (weight at 0.1 = worksheet engine at the 12/14 closes with PLTR at working, theme, action label)
BOOK = [
    ("IBIT", "15.7", "Monetary", "Add"),
    ("CIBR", "14.6", "AI Applied", "Add"),
    ("SOXX", "14.5", "AI Buildout", "Add"),
    ("HOOD", "12.6", "Tokenized Rails", "Add"),
    ("PLTR", "11.8", "AI Applied", "Add"),
    ("LLY", "10.5", "AI Applied", "Trim"),
    ("XBI", "10.5", "AI Applied", "Add"),
    ("AMZN", "9.8", "AI Applied", "Add"),
]
assert sum(Decimal(w) for _, w, _, _ in BOOK) == Decimal("100.0"), "weights must sum to 100.0"

OLD_BOOK = (
    "const BASE_PORTFOLIO = {\n"
    "  SOXX:  { base_weight: 16.8, theme: 'AI Buildout',    min_weight:  8.4, action: 'Add' },\n"
    "  IBIT:  { base_weight: 16.8, theme: 'Monetary',       min_weight:  8.4, action: 'Add' },\n"
    "  CIBR:  { base_weight: 15.0, theme: 'AI Applied',     min_weight:  7.5, action: 'Add' },\n"
    "  LLY:   { base_weight: 13.4, theme: 'AI Applied',     min_weight:  6.7, action: 'Trim' },\n"
    "  XBI:   { base_weight: 13.4, theme: 'AI Applied',     min_weight:  6.7, action: 'Add' },\n"
    "  HOOD:  { base_weight: 13.4, theme: 'Tokenized Rails', min_weight:  6.7, action: 'Add' },\n"
    "  AMZN:  { base_weight: 11.2, theme: 'AI Applied',     min_weight:  5.6, action: 'Add' },\n"
    "}\n"
)


def need(path):
    if not os.path.exists(path):
        sys.exit("ABORT: " + path + " not found - run from the repo root")


def backup(path):
    os.makedirs(BACKUP, exist_ok=True)
    dst = os.path.join(BACKUP, path.replace("/", "__") + ".bak")
    shutil.copy2(path, dst)


def once(src, anchor, label):
    n = src.count(anchor)
    if n != 1:
        sys.exit("ABORT [" + label + "]: anchor found " + str(n) + " times, expected 1")


def swap(src, old, new, label):
    once(src, old, label)
    return src.replace(old, new, 1)


def report(path, before, after):
    print("  %-34s lines %d -> %d" % (path, before.count("\n"), after.count("\n")))


def book_literal():
    rows = []
    for t, w, th, act in BOOK:
        mw = (Decimal(w) / 2).quantize(Decimal("0.1"), rounding=ROUND_HALF_UP)
        thq = "'" + th + "',"
        rows.append("  %s{ base_weight: %s, theme: %smin_weight:  %s, action: '%s' }," %
                    ((t + ":").ljust(6) + " ", w, thq.ljust(18) if len(thq) < 18 else thq + " ", mw, act))
    return "const BASE_PORTFOLIO = {\n" + "\n".join(rows) + "\n}\n"


# ---------------------------------------------------------------- 1. cron
def patch_cron():
    p = "server/daily-cron.cjs"
    need(p)
    src = open(p, encoding="utf-8").read()
    if VERSION in src:
        print("  " + p + ": already " + VERSION + " - skipped")
        return
    out = swap(src, OLD_BOOK, book_literal(), "cron BASE_PORTFOLIO")
    out = swap(out, "const PORTFOLIO_VERSION = '2026-11-04-v3.16-drop-vst'",
               "const PORTFOLIO_VERSION = '" + VERSION + "'", "cron version")
    old_c = ("// v3.16 (2026-11-04): 7 holdings. VST removed, no replacement (C discretionary; no power exposure left). Caps still off.\n"
             "// Canonical: v34_worksheet_2026-11-04.html\n// prior v3.15")
    new_c = ("// v3.17 (2026-12-14): 8 holdings. PLTR added at working (C; sub-theme enterprise AI software - 5.4b A passed: FY26 guide raised 11/2,\n"
             "// new long-term deals Poland Maven 11/27 and FIS 12/1). SOXX binding -> working (C). CIBR and IBIT held at binding (C). TLN not added (C).\n"
             "// Weights = worksheet engine at the 12/14 closes, rounded to 0.1 (sum 100.0). Caps still off. Canonical: v34_worksheet_2026-12-14.html\n"
             "// prior v3.16 (2026-11-04): 7 holdings. VST removed, no replacement (C discretionary; no power exposure left). Caps still off.\n"
             "// Canonical: v34_worksheet_2026-11-04.html\n// prior v3.15")
    out = swap(out, old_c, new_c, "cron comment")
    backup(p)
    open(p, "w", encoding="utf-8").write(out)
    report(p, src, out)


# ---------------------------------------------------------------- 2. systemMap
def patch_systemmap():
    p = "src/data/systemMap.ts"
    need(p)
    src = open(p, encoding="utf-8").read()
    if VERSION in src:
        print("  " + p + ": already " + VERSION + " - skipped")
        return
    out = swap(src, "title: 'Freeze',         sub: 'v3.16',", "title: 'Freeze',         sub: 'v3.17',", "sm node")
    out = swap(out, "{ t: 'kv', k: 'Version string', v: '2026-11-04-v3.16-drop-vst' },\n      { t: 'kv', k: 'Names', v: '7' },",
               "{ t: 'kv', k: 'Version string', v: '" + VERSION + "' },\n      { t: 'kv', k: 'Names', v: '8' },", "sm version")
    row = ("      { t: 'row', date: '12/14', pill: 'book', tone: 'book', title: 'v3.17 freeze: Palantir added; semis down a rung', "
           "quote: 'C approved SOXX from binding to working (this week the data check on semis read mixed: Broadcom raised its FY27 AI chip guide to $125 billion while executed GPU rental prices fell about 12 to 13 percent) and Palantir added at working. "
           "Palantir moves from sovereign AI into a broader enterprise AI software sub-theme (AI Applied); the data check passed on a raised FY26 guide (11/2) and new long-term deals (Poland Maven about $300 million 11/27, FIS 12/1). "
           "Backlog is strong year over year but flat quarter over quarter, so working, not binding. CIBR and IBIT stay at binding (C is still bullish on Bitcoin). No Talen: C prefers a power ETF to a single name, and AIPO trades like SOXX (0.89), so power is skipped. "
           "ZDAY waits a few months. Weights: IBIT 15.7, CIBR 14.6, SOXX 14.5, HOOD 12.6, PLTR 11.8, LLY 10.5, XBI 10.5, AMZN 9.8. 8 names, 11.8pp one-way.' },\n")
    out = swap(out, "      { t: 'sec', label: 'Changelog' },\n      { t: 'row', date: '11/04',",
               "      { t: 'sec', label: 'Changelog' },\n" + row + "      { t: 'row', date: '11/04',", "sm row")
    backup(p)
    open(p, "w", encoding="utf-8").write(out)
    report(p, src, out)


# ---------------------------------------------------------------- 3. Portfolio.tsx
def patch_portfolio():
    p = "src/components/Portfolio.tsx"
    need(p)
    src = open(p, encoding="utf-8").read()
    if "PLTR:" in src:
        print("  " + p + ": already carries PLTR - skipped")
        return
    anchor = "  LLY:  { name: 'Eli Lilly (Peptides / AI-pharma)',  color: '#0ea5e9' },\n"
    out = swap(src, anchor, anchor + "  PLTR: { name: 'Palantir (Enterprise AI Software)',  color: '#f43f5e' },\n", "portfolio PLTR")
    backup(p)
    open(p, "w", encoding="utf-8").write(out)
    report(p, src, out)


# ---------------------------------------------------------------- 4. theme_map
def patch_theme_map():
    p = "theme_map.json"
    need(p)
    src = open(p, encoding="utf-8").read()
    d = json.loads(src)
    if json.dumps(d, indent=1, ensure_ascii=False) + "\n" != src:
        sys.exit("ABORT [TM]: theme_map.json formatting differs from indent=1 - not rewriting")
    e = d["themes"].get("enterprise_ai_software")
    if e is None:
        sys.exit("ABORT [TM]: enterprise_ai_software missing - rev 2 patch not applied")
    if e["vehicles"].get("PLTR") == "held":
        print("  " + p + ": PLTR already held - skipped")
        return
    if e["vehicles"].get("PLTR") != "candidate":
        sys.exit("ABORT [TM]: unexpected PLTR status " + str(e["vehicles"].get("PLTR")))
    e["vehicles"]["PLTR"] = "held"
    e.pop("timing", None)   # held names carry timing on the worksheet row; the candidate timing hint is retired
    e["note"] = swap(e["note"], "ADD pending C (ticker-set change -> freeze).",
                     "ADDED in the v3.17 freeze (C approved 12/14 4:11 PM CT; PLTR 11.8 at working).", "TM ent note")
    e["note"] = ("2026-12-14 FREEZE v3.17 (C): PLTR HELD at working / leader, 11.8% (engine 11.75), funded across CIBR, LLY, XBI, AMZN, IBIT, SOXX, HOOD. "
                 "Single stock inside AI Applied (C accepted). Evidence to refresh each cycle: the list above; next dated reads are Palantir Q4 results (early Feb) "
                 "and any new government or commercial contract. ") + e["note"]
    sx = d["themes"]["semis_compute"]
    sx["note"] = swap(sx["note"], "(v3.17 recommended, pending C)", "(v3.17 frozen, C 12/14)", "TM semis")
    dist = d["themes"]["distribution"]
    dist["note"] = swap(dist["note"], "A PLTR add would take AMZN", "The v3.17 PLTR add takes AMZN", "TM amzn")
    out = json.dumps(d, indent=1, ensure_ascii=False) + "\n"
    for k, v in d["themes"].items():
        re.compile(v.get("lex", ""), re.I)
    backup(p)
    open(p, "w", encoding="utf-8").write(out)
    report(p, src, out)


# ---------------------------------------------------------------- 5. worksheet
WS = "v34_worksheet.html"
WS_DATED = "v34_worksheet_2026-12-14.html"
PLTR_ROW_ANCHOR_PREFIX = '   ["biotech basket","BBH","forward","remove",'
PLTR_NOTE = (
    "12/14 v3.17 FREEZE (C): ADDED at working / leader, 11.75% engine (11.8 in the book). Re-classified out of sovereign AI into enterprise AI software (C 12/14: PLTR is AI application, not only government demand). "
    "5.4b A PASSES, two independent dated reads: (1) guidance raised - Q3 report 11/2/2026 (Palantir IR, SEC 8-K Ex.99.1): FY26 revenue guide $8.530-8.534B from $8.150-8.158B (8/3), US commercial guide above $3.559B (at least 143% y/y) from above $3.424B (at least 134%); "
    "(2) new long-term deals on the customer side - Poland about $300M 5-year Maven Smart System agreement, signed 11/27/2026 (Reuters); FIS (Italy) 5-year Foundry/AIP partnership 12/1/2026 (Palantir IR, value not disclosed). "
    "Backlog: US commercial remaining deal value $6.517B, +79% y/y but +4% q/q; total RDV $13.4B +55% y/y; RPO $4.9B +88% y/y, flat q/q. Demand: US commercial revenue $984M +148% y/y; US commercial customers 686 (+29% y/y); NDR 165%. "
    "Not counted: Army delivery order W56KGY26FA012 (signed 9/2/2026, $15.16M obligated, $270.99M with all options) - an order under the existing $10B Army enterprise agreement W519TC25D0039, not new demand. "
    "Rung WORKING (tight but backlog flattening q/q); binding would be 12.64%, forward 9.44%. B: PLTR -4.2% 1y vs SPY +2.3%, IGV -11.1% (Yahoo to 12/14) while revenue +96% y/y. C: PLTR-CIBR 0.61 / 0.64 / 0.78 (1y / 6m / 3m), under 0.85. "
    "Voice: Visser 12/10, 12/12, 12/13 on selling tasks, not tokens (theme only); Palantir named in passing 12/12. Entry 12/14: 2.7% under its 50-DMA, 12.0% over its 200-DMA. "
    "Comparison column = deployed v3.16, so PLTR shows 0 here. Next dated reads: Palantir Q4 results (early Feb), new contracts. "
)
FREEZE_BANNER = (
    '<div class="sub" style="border-left:3px solid var(--pin);padding-left:10px;margin-top:10px;color:var(--dim)">'
    '<b style="color:var(--text)">2026-12-14 &mdash; FREEZE v3.17 (C, approved 12/14 4:11 PM CT). PLTR added at working; SOXX binding &rarr; working. 8 names, 11.8pp one-way vs v3.16. '
    'Trends: AI Applied 57.2, Monetary 15.7, AI Buildout 14.5, Tokenized Rails 12.6. Single-stock caps still off.</b><br><br>'
    '<b>Weights (engine at the 12/14 closes, rounded to 0.1, sum 100.0).</b> IBIT 15.7, CIBR 14.6, SOXX 14.5, HOOD 12.6, PLTR 11.8, LLY 10.5, XBI 10.5, AMZN 9.8 vs v3.16 16.8 / 15.0 / 16.8 / 13.4 / &mdash; / 13.4 / 13.4 / 11.2. '
    'Engine unrounded: PLTR 11.75, IBIT 15.75, CIBR 14.60, SOXX 14.49, HOOD 12.60, LLY 10.51, XBI 10.51, AMZN 9.79.<br><br>'
    '<b>C&rsquo;s decisions.</b> SOXX binding &rarr; working (overrides the 11/30 hold; the semis check reads mixed = working). CIBR stays binding, ZDAY revisited in a few months. IBIT stays binding (C still bullish on Bitcoin). '
    'TLN not added: C prefers a power ETF to a single name, but AIPO&ndash;SOXX is 0.89 / 0.92 (1y / 3m), the 10/13 vehicle misfit, so power is skipped this cycle. AMZN held (it gives up about 2pp to the PLTR add inside AI Applied). '
    'PLTR re-classified from sovereign AI to enterprise AI software (AI Applied) with an evidence list covering all four 5.4b A indicator types.<br><br>'
    '<b>PLTR data check.</b> Guidance raised 11/2 (FY26 revenue $8.530&ndash;8.534B from $8.150&ndash;8.158B); new long-term deals (Poland Maven ~$300M 11/27; FIS 12/1); US commercial RDV $6.517B, +79% y/y but +4% q/q &rarr; working. '
    'The Army order W56KGY26FA012 (9/2, under the existing $10B agreement) is not counted. Comparison column on this sheet = deployed v3.16.</div>\n'
)
FREEZE_COMMENT = ("// 2026-12-14 FREEZE v3.17-add-pltr (C): PLTR added (enterprise AI software, working/leader); SOXX binding -> working. "
                  "Weights at the 12/14 closes rounded to 0.1: IBIT 15.7, CIBR 14.6, SOXX 14.5, HOOD 12.6, PLTR 11.8, LLY 10.5, XBI 10.5, AMZN 9.8. "
                  "Comparison column = deployed v3.16.\n")


def patch_worksheet():
    need(WS)
    src = open(WS, encoding="utf-8").read()
    if "FREEZE v3.17 (C, approved" in src:
        print("  " + WS + ": already the v3.17 freeze sheet - skipped")
        if not os.path.exists(WS_DATED) or open(WS_DATED, encoding="utf-8").read() != src:
            shutil.copy2(WS, WS_DATED)
            print("  " + WS_DATED + " refreshed from the canonical")
        return
    if "2026-12-14 &mdash; CYCLE (revised" not in src:
        sys.exit("ABORT [WS]: rev 2 header missing - run the rev 2 patch first")
    out = src
    h1_old = "<h1>v3.16 — trend-first weighting worksheet"
    i = out.index(h1_old)
    j = out.index("</span></h1>", i) + len("</span></h1>")
    h1_new = ('<h1>v3.17 — trend-first weighting worksheet <span style="color:var(--dim);font-weight:400">'
              '&middot; 2026-12-14 &middot; FREEZE &middot; 8 names</span></h1>')
    out = out[:i] + h1_new + out[j:]
    hdr_anchor = ('<div class="sub" style="border-left:3px solid var(--pin);padding-left:10px;margin-top:10px;color:var(--dim)">'
                  '<b style="color:var(--text)">2026-12-14 &mdash; CYCLE (revised')
    out = swap(out, hdr_anchor, FREEZE_BANNER + hdr_anchor, "WS banner")
    out = swap(out, "// 2026-12-14 CYCLE (rev 2, C 12/14)", FREEZE_COMMENT + "// 2026-12-14 CYCLE (rev 2, C 12/14)", "WS comment")
    out = swap(out, "(v3.17 recommended, pending C)", "(v3.17 frozen, C 12/14)", "WS soxx note")
    out = swap(out, "A PLTR add would take AMZN", "The v3.17 PLTR add takes AMZN", "WS amzn note")
    lines = out.split("\n")
    idx = [k for k, l in enumerate(lines) if l.startswith(PLTR_ROW_ANCHOR_PREFIX)]
    if len(idx) != 1:
        sys.exit("ABORT [WS]: BBH row anchor found " + str(len(idx)) + " times")
    if any(l.startswith("   [") and ',"PLTR",' in l for l in lines):
        sys.exit("ABORT [WS]: a PLTR row already exists")
    row = ('   ["enterprise AI software","PLTR","working","leader",[175.89,180.84,157.05,50.2],0,\''
           + PLTR_NOTE.replace("'", "\\u2019") + '\',1],')
    lines.insert(idx[0] + 1, row)
    out = "\n".join(lines)
    backup(WS)
    open(WS, "w", encoding="utf-8").write(out)
    report(WS, src, out)
    shutil.copy2(WS, WS_DATED)
    print("  " + WS_DATED + " written (snapshot = frozen worksheet)")


if __name__ == "__main__":
    print("apply_cycle_2026_12_14_v317 - backups -> " + BACKUP)
    need(V2)
    print("step 0: rev 2 patch (skips what is already applied)")
    runpy.run_path(V2, run_name="__main__")
    print("step 1: freeze")
    patch_cron()
    patch_systemmap()
    patch_portfolio()
    patch_theme_map()
    patch_worksheet()
    print("done. Verify: npm run build (regenerates src/data/bookSnapshot.ts) ; python3 cycle_scan.py --dir <transcripts>")
