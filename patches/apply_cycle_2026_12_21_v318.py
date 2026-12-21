#!/usr/bin/env python3
"""
apply_cycle_2026_12_21_v318.py - FREEZE v3.18 (2026-12-21-v3.18-drop-xbi).
C CHOSE 2026-12-21 (chat): "7 name rebalance." = remove XBI, no replacement, pure rebalance across the
remaining 7 names. Mirrors patches/apply_cycle_2026_12_14_v317.py and the v3.16 drop-VST freeze.

  server/daily-cron.cjs            BASE_PORTFOLIO -> 7 names, PORTFOLIO_VERSION -> 2026-12-21-v3.18-drop-xbi, header comment
  src/data/systemMap.ts            Freeze node v3.18, version string, Names 7, changelog row
  theme_map.json                   healthcare_basket XBI held -> candidate (as VST at v3.16); memory note: MU top watch
  v34_worksheet.html               XBI row quality basket -> remove (off row, as VST), h1, freeze banner, comment
  v34_worksheet_2026-12-21.html    dated snapshot = the frozen worksheet (overwrites the 12/21 confirm-cycle snapshot)
  src/data/bookSnapshot.ts         GENERATED from daily-cron.cjs by npm run build (prebuild); never hand-edited.

Weights = worksheet engine at the Mon 12/21 closes with XBI set to quality remove.
Engine unrounded: CIBR 17.5111, IBIT 16.6482, SOXX 15.3163, LLY 14.0913, HOOD 13.3185, PLTR 12.6080, AMZN 10.5066.
Plain rounding to 0.1 sums to 99.9 (CIBR 17.5, IBIT 16.6, SOXX 15.3, LLY 14.1, HOOD 13.3, PLTR 12.6, AMZN 10.5).
Largest-remainder rounding to sum 100.0 gives the +0.1 to IBIT (largest truncated remainder, 0.048): IBIT 16.7.
Comparison column stays = deployed v3.17 (as the v3.17 freeze kept v3.16).
voiceCards.ts, SignalRadar.tsx, Portfolio.tsx (XBI display meta kept, as VST meta was), corr_matrix.json: NOT touched.
Idempotent: a file that already carries its v3.18 marker is skipped.

    cd <repo root>
    python3 patches/apply_cycle_2026_12_21_v318.py
"""
import json, os, shutil, sys, time
from decimal import Decimal, ROUND_HALF_UP

STAMP = time.strftime("%Y%m%d-%H%M%S")
BACKUP = os.path.join(os.path.expanduser("~"), "alphaplaybook_backups", STAMP + "-v318")
VERSION = "2026-12-21-v3.18-drop-xbi"
WS, WS_DATED = "v34_worksheet.html", "v34_worksheet_2026-12-21.html"

BOOK = [
    ("CIBR", "17.5", "AI Applied", "Add"),
    ("IBIT", "16.7", "Monetary", "Add"),
    ("SOXX", "15.3", "AI Buildout", "Add"),
    ("LLY", "14.1", "AI Applied", "Trim"),
    ("HOOD", "13.3", "Tokenized Rails", "Add"),
    ("PLTR", "12.6", "AI Applied", "Add"),
    ("AMZN", "10.5", "AI Applied", "Add"),
]
assert sum(Decimal(w) for _, w, _, _ in BOOK) == Decimal("100.0"), "weights must sum to 100.0"

def rd(p): return open(p, encoding="utf-8").read()
def wr(p, s): open(p, "w", encoding="utf-8").write(s)
def swap(src, old, new, label):
    n = src.count(old)
    if n != 1: sys.exit(f"ABORT {label}: anchor count {n} != 1")
    return src.replace(old, new)
def backup(p):
    os.makedirs(BACKUP, exist_ok=True)
    dst = os.path.join(BACKUP, p.replace("/", "__"))
    if os.path.exists(p) and not os.path.exists(dst): shutil.copy2(p, dst)

def book_literal():
    rows = []
    for t, w, th, act in BOOK:
        mw = (Decimal(w) / 2).quantize(Decimal("0.1"), rounding=ROUND_HALF_UP)
        rows.append(f"  {t + ':':<7}{{ base_weight: {w}, theme: '{th}',{' ' * (16 - len(th))}min_weight: {mw:>4}, action: '{act}' }},")
    return "const BASE_PORTFOLIO = {\n" + "\n".join(rows) + "\n}\n"

OLD_BOOK = (
    "const BASE_PORTFOLIO = {\n"
    "  IBIT:  { base_weight: 15.7, theme: 'Monetary',       min_weight:  7.9, action: 'Add' },\n"
    "  CIBR:  { base_weight: 14.6, theme: 'AI Applied',     min_weight:  7.3, action: 'Add' },\n"
    "  SOXX:  { base_weight: 14.5, theme: 'AI Buildout',    min_weight:  7.3, action: 'Add' },\n"
    "  HOOD:  { base_weight: 12.6, theme: 'Tokenized Rails', min_weight:  6.3, action: 'Add' },\n"
    "  PLTR:  { base_weight: 11.8, theme: 'AI Applied',     min_weight:  5.9, action: 'Add' },\n"
    "  LLY:   { base_weight: 10.5, theme: 'AI Applied',     min_weight:  5.3, action: 'Trim' },\n"
    "  XBI:   { base_weight: 10.5, theme: 'AI Applied',     min_weight:  5.3, action: 'Add' },\n"
    "  AMZN:  { base_weight: 9.8, theme: 'AI Applied',     min_weight:  4.9, action: 'Add' },\n"
    "}\n"
)

def cron():
    p = "server/daily-cron.cjs"; s = rd(p)
    if VERSION in s: print("skip", p); return
    backup(p)
    s = swap(s, OLD_BOOK, book_literal(), "cron BASE_PORTFOLIO")
    s = swap(s, "const PORTFOLIO_VERSION = '2026-12-14-v3.17-add-pltr'", f"const PORTFOLIO_VERSION = '{VERSION}'", "cron version")
    anchor = "// v3.17 (2026-12-14): 8 holdings."
    hdr = ("// v3.18 (2026-12-21): 7 holdings. XBI removed, no replacement (C 12/21: pure 7-name rebalance; not a data-check move).\n"
           "// Weights = worksheet engine at the 12/21 closes, rounded to 0.1; plain rounding summed to 99.9, so the 0.1 went to IBIT\n"
           "// (largest remainder) to sum 100.0. MU stays on watch (0.6% under its 200-DMA). Caps still off. Canonical: v34_worksheet_2026-12-21.html\n"
           "// prior ")
    s = swap(s, anchor, hdr + anchor[3:], "cron header")
    wr(p, s); print("patched", p)

def systemmap():
    p = "src/data/systemMap.ts"; s = rd(p)
    if "v3.18 freeze: biotech (XBI) removed" in s: print("skip", p); return
    backup(p)
    s = swap(s, "title: 'Freeze',         sub: 'v3.17',", "title: 'Freeze',         sub: 'v3.18',", "systemMap node")
    s = swap(s, "{ t: 'kv', k: 'Version string', v: '2026-12-14-v3.17-add-pltr' },", "{ t: 'kv', k: 'Version string', v: '" + VERSION + "' },", "systemMap version")
    s = swap(s, "{ t: 'kv', k: 'Names', v: '8' },\n      { t: 'sec', label: 'Changelog' },", "{ t: 'kv', k: 'Names', v: '7' },\n      { t: 'sec', label: 'Changelog' },", "systemMap names")
    row_anchor = "      { t: 'row', date: '12/14', pill: 'book', tone: 'book', title: 'v3.17 freeze: Palantir added; semis down a rung',"
    row = ("      { t: 'row', date: '12/21', pill: 'book', tone: 'book', title: 'v3.18 freeze: biotech (XBI) removed; 7-name rebalance', quote: "
           "'C chose to drop XBI (small and mid-cap biotech) and spread its weight across the other seven holdings, with no replacement. "
           "A discretionary call, not a data-check move; the biotech theme had not been flagged by the 28-day removal review. "
           "Defensive and survivor names were considered and not taken; no power names. Micron stays on watch until it is back above its 200-day average (0.6% under). "
           "Weights: CIBR 17.5, IBIT 16.7, SOXX 15.3, LLY 14.1, HOOD 13.3, PLTR 12.6, AMZN 10.5. 7 names, 10.5pp one-way.' },\n")
    s = swap(s, row_anchor, row + row_anchor, "systemMap row")
    wr(p, s); print("patched", p)

def thememap():
    p = "theme_map.json"; s = rd(p)
    if "2026-12-21 FREEZE v3.18" in s: print("skip", p); return
    backup(p)
    tm = json.loads(s)
    hb = tm["themes"]["healthcare_basket"]
    assert hb["vehicles"]["XBI"] == "held"
    hb["vehicles"]["XBI"] = "candidate"
    hb["note"] = ("2026-12-21 FREEZE v3.18 (C): XBI REMOVED, no replacement - C chose a pure 7-name rebalance (discretionary, not a data-check move; "
                  "28-day removal review 11/23-12/20 flagged 0 held names). XBI held -> candidate; row kept off (quality remove). "
                  "Survivor / defensive replacements (XLP, COST, WM, WMT) and SPCX were modeled and not taken; XLV stays watch (LLY overlap). "
                  "Healthcare / longevity exposure stays via LLY. PRIOR: " + hb["note"])
    mem = tm["themes"]["memory"]
    mem["note"] = ("2026-12-21 v3.18 (C): MU is the top watch for the open seat - ADD-WHEN it reclaims its 200-DMA (0.6% under at the 12/21 close, $800.00 vs $804.57). PRIOR: " + mem["note"])
    out = json.dumps(tm, indent=1, ensure_ascii=False) + ("\n" if s.endswith("\n") else "")
    # preserve formatting: verify round-trip of original is identical
    orig_rt = json.dumps(json.loads(s), indent=1, ensure_ascii=False) + ("\n" if s.endswith("\n") else "")
    if orig_rt != s: sys.exit("ABORT theme_map: formatting round-trip differs; edit textually")
    wr(p, out); print("patched", p)

BANNER = ('<div class="sub" style="border-left:3px solid var(--pin);padding-left:10px;margin-top:10px;color:var(--dim)"><b style="color:var(--text)">2026-12-21 &mdash; FREEZE v3.18 (C, chose &ldquo;7 name rebalance&rdquo;). XBI removed, no replacement. 7 names, 10.5pp one-way vs v3.17. Trends: AI Applied 54.7, IBIT/Monetary 16.7, AI Buildout 15.3, Tokenized Rails 13.3. Single-stock caps still off.</b>'
  '<br><br><b>Why.</b> C decided to drop XBI (small/mid-cap biotech) after reviewing its fit against Visser&rsquo;s theses and modeled replacements. Discretionary, not a data-check move: healthcare_basket was held at <code>forward</code> and the 28-day removal review (Nov 23&ndash;Dec 20) flagged 0 held names. Options modeled with Yahoo closes through 12/21: pure rebalance (chosen); XBI &rarr; survivor / defensive names (XLP, COST, WM, WMT); SPCX (133 trading days, no 200-DMA, watch only); engine ADD candidates AVGO / AMD / CRWD / TEM / ABCL (mostly displacement of SOXX / CIBR / LLY). None taken.'
  '<br><br><b>Weights (engine at the 12/21 closes, XBI off).</b> Engine unrounded: CIBR 17.51, IBIT 16.65, SOXX 15.32, LLY 14.09, HOOD 13.32, PLTR 12.61, AMZN 10.51. Rounded to 0.1 these sum to 99.9 (IBIT 16.6); largest-remainder rounding puts the 0.1 on IBIT so the book sums to 100.0: CIBR 17.5, IBIT 16.7, SOXX 15.3, LLY 14.1, HOOD 13.3, PLTR 12.6, AMZN 10.5 vs v3.17 14.6 / 15.7 / 14.5 / 10.5 / 12.6 / 11.8 / 9.8 (XBI 10.5).'
  '<br><br><b>Watch.</b> MU is the top watch for the open seat: ADD-WHEN it reclaims its 200-DMA (0.6% under). No power names (C). Comparison column = deployed v3.17.</div>\n')

def worksheet():
    s = rd(WS)
    if "FREEZE v3.18" in s: print("skip", WS)
    else:
        backup(WS)
        s = swap(s, '<h1>v3.17 — trend-first weighting worksheet <span style="color:var(--dim);font-weight:400">&middot; 2026-12-21 &middot; CONFIRM THE BOOK recommended, v3.17 held &middot; 8 names</span></h1>',
                    '<h1>v3.18 — trend-first weighting worksheet <span style="color:var(--dim);font-weight:400">&middot; 2026-12-21 &middot; FREEZE &middot; 7 names</span></h1>', "h1")
        anchor = '<div class="sub" style="border-left:3px solid var(--pin);padding-left:10px;margin-top:10px;color:var(--dim)"><b style="color:var(--text)">2026-12-21 &mdash; CYCLE: CONFIRM THE BOOK recommended'
        s = swap(s, anchor, BANNER + anchor, "banner")
        c_anchor = "// 2026-12-21 CYCLE: CONFIRM THE BOOK recommended (5.7)"
        s = swap(s, c_anchor, "// 2026-12-21 FREEZE v3.18-drop-xbi (C): XBI removed, no replacement (pure 7-name rebalance). Weights at the 12/21 closes: CIBR 17.5, IBIT 16.7, SOXX 15.3, LLY 14.1, HOOD 13.3, PLTR 12.6, AMZN 10.5 (plain 0.1 rounding summed to 99.9; +0.1 to IBIT by largest remainder). MU top watch, 0.6% under its 200-DMA. Comparison column = deployed v3.17.\n" + c_anchor, "comment")
        x_old = '["biotech basket","XBI","forward","basket",[158.12,153.96,146.73,52.5],10.5,\'12/21: HOLD forward.'
        x_new = ('["biotech basket","XBI","forward","remove",[158.12,153.96,146.73,52.5],10.5,\'12/21 v3.18 (C): REMOVED, no replacement - C chose a pure 7-name rebalance. Discretionary, not a data-check move (held forward; 28-day removal review flagged 0). '
                 'Set quality back to basket to reinstate. PRIOR: 12/21: HOLD forward.')
        s = swap(s, x_old, x_new, "XBI row")
        wr(WS, s); print("patched", WS)
    shutil.copy2(WS, WS_DATED); print("dated snapshot", WS_DATED)

if __name__ == "__main__":
    cron(); systemmap(); thememap(); worksheet()
    print("backup:", BACKUP)
