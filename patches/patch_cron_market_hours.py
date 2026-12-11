#!/usr/bin/env python3
"""
patch_cron_market_hours.py — 2026-12-11 fix for server/daily-cron.cjs

Problem: a GitHub-delayed run that lands while the market is open (09:30-16:15 ET,
Mon-Fri) is dated "today" by marketSessionDate() and writes a snapshot from INTRADAY
prices (the Dec 11 row, written 10:49 ET by the 00:47 UTC backup run ~14h late).
A delayed PRIMARY run in the same window would also overwrite a finished row.

Fix: if the ET wall clock is Mon-Fri 09:30-16:15, exit before Step 1 and write
nothing. The next run after 16:15 ET records the close. 16:15 leaves time for
closing prints to settle. Weekday holidays and half days are harmless: the run
just exits, and the existing spyDate guard still handles holidays after the close.

Also (same bug class): marketSessionDate() now rolls Sat/Sun back to Friday, so a
Friday run GitHub delays into Saturday daytime still records Friday's close
instead of being skipped by the weekend guard.

Three anchored edits, count==1 aborts, timestamped backup outside the repo,
line-count report. Compiles under Python 3.11.

    cd ~/Desktop/alphaplaybook
    python3 ~/Downloads/patch_cron_market_hours.py
"""
import os, shutil, sys, time

PATH = "server/daily-cron.cjs"
STAMP = time.strftime("%Y%m%d-%H%M%S")
BACKUP_DIR = os.path.join(os.path.expanduser("~"), "Desktop", "alphaplaybook_backups", STAMP)
MARKER = "MARKET-HOURS GUARD (2026-12-11 fix)"

A1 = "const TODAY = marketSessionDate()\n"
I1 = """
// MARKET-HOURS GUARD (2026-12-11 fix). GitHub delays scheduled runs 8-16h. A run
// that lands while the market is open has no close to record: on 12/11 the 00:47 UTC
// backup fired at 10:49 ET, marketSessionDate() returned 12/11, and it wrote a
// snapshot from intraday prices. A delayed primary in the same window would also
// overwrite a finished row. So Mon-Fri 09:30-16:15 ET (wall clock), main() exits
// before Step 1 and writes nothing; the next run after 16:15 ET records the close.
// 16:15 (not 16:00) lets closing prints settle. Holidays and half days just exit.
const MARKET_OPEN_MIN = 9 * 60 + 30
const CLOSE_SETTLED_MIN = 16 * 60 + 15
function etClock(now = new Date()) {
  const parts = {}
  for (const p of new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York', weekday: 'short',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(now)) parts[p.type] = p.value
  return { dow: parts.weekday, minutes: Number(parts.hour) * 60 + Number(parts.minute), hhmm: `${parts.hour}:${parts.minute}` }
}
function duringMarketHours(now = new Date()) {
  const { dow, minutes } = etClock(now)
  if (dow === 'Sat' || dow === 'Sun') return false
  return minutes >= MARKET_OPEN_MIN && minutes < CLOSE_SETTLED_MIN
}
"""

A2 = "  console.log(`Time: ${new Date().toISOString()}`)\n"
I2 = """
  // Market-hours guard (2026-12-11): no close yet -> write nothing. See duringMarketHours().
  if (duringMarketHours()) {
    console.log(`\\nMarket open (${etClock().dow} ${etClock().hhmm} ET) - today's session has not closed. No snapshot written; the next run after 16:15 ET records the close.`)
    return
  }
"""

A3 = """  if (minutes >= 9 * 60 + 30) return ymd
  const d = new Date(`${ymd}T12:00:00Z`)
  d.setUTCDate(d.getUTCDate() - 1)
  return d.toISOString().slice(0, 10)
"""
R3 = """  const d = new Date(`${ymd}T12:00:00Z`)
  if (minutes < 9 * 60 + 30) d.setUTCDate(d.getUTCDate() - 1)
  // Weekend -> Friday's session (2026-12-11 fix). Runs land 8-16h late, so Friday's
  // 23:17 UTC run can arrive Saturday daytime; dated Saturday, the weekend guard
  // skipped it and Friday's close was never recorded. Re-recording Friday is safe:
  // on weekends Finnhub c = Friday close, pc = Thursday close, and the snapshot
  // update recomputes from the stored prior day (backup runs exit if it exists).
  while (d.getUTCDay() === 0 || d.getUTCDay() === 6) d.setUTCDate(d.getUTCDate() - 1)
  return d.toISOString().slice(0, 10)
"""


def main():
    if not os.path.exists(PATH):
        sys.exit("ABORT: " + PATH + " not found - run from ~/Desktop/alphaplaybook")
    src = open(PATH, encoding="utf-8").read()
    if MARKER in src:
        print(PATH + ": already patched - nothing to do")
        return
    for a, label in ((A1, "TODAY anchor"), (A2, "main() Time anchor"), (A3, "marketSessionDate body")):
        n = src.count(a)
        if n != 1:
            sys.exit("ABORT [" + label + "]: found " + str(n) + " times, expected 1 - file changed since 09e9aa1?")
    out = src.replace(A3, R3, 1).replace(A1, A1 + I1, 1).replace(A2, A2 + I2, 1)
    os.makedirs(BACKUP_DIR, exist_ok=True)
    bak = os.path.join(BACKUP_DIR, "daily-cron.cjs.bak." + STAMP)
    shutil.copy2(PATH, bak)
    open(PATH, "w", encoding="utf-8").write(out)
    print("backup: " + bak)
    print("%s lines %d -> %d (+%d expected %d)" % (PATH, src.count("\n"), out.count("\n"),
          out.count("\n") - src.count("\n"), I1.count("\n") + I2.count("\n") + R3.count("\n") - A3.count("\n")))
    print("Next: node --check server/daily-cron.cjs")


if __name__ == "__main__":
    main()
