// src/data/voiceCards.ts
// AlphaPlaybook — voice ledger cards. Extracted from SignalRecap.tsx 2026-08-17
// so the weekly cycle is a one-file edit. Render logic stays in the component.
//
// 10/01: cards rewritten as pure summaries of what each voice said — no portfolio weights,
// no 'we' reactions (C). Book changes live in the worksheet and Portfolio tab, not here.
// Visser card headline 10/01: 'LONG SCARCITY, SHORT ABUNDANCE' -> 'LONG SPEED, SHORT FRICTION'.
//
// 2026-11-28 weekly cycle — FREEZE RECOMMENDED (cybersecurity forward -> working), pending C.
// New transcripts (alphaplaybook-transcripts): Visser 11/21 (Pomp), 11/22 (solo); Camillo Grok 11/16-11/22.
// No Visser after 11/22 (Thanksgiving) and no Camillo capture for 11/23-11/29. Cards stay pure summaries.
//
// 2026-11-16 weekly cycle — CONFIRM THE BOOK pending the 11/16 packet (v3.16).
// New transcripts (private repo alphaplaybook-transcripts): Visser 11/14 (Pomp), 11/15 (solo, crypto);
// Camillo: Grok 11/9-11/15 and the 11/4 Decoded Genius interview. Cards stay pure summaries.
//
// 2026-11-10 weekly cycle — CONFIRM THE BOOK (v3.16 unchanged).
// New transcripts (Project files): Visser 11/05 (Natalie Brunell), 11/07 (Pomp), 11/08 (solo).
// Camillo: Grok 11/3-11/9. Cards stay pure summaries of what each voice said.
//
// 2026-11-02 weekly cycle — FREEZE v3.15 (LITE removed after the Marvell-Lumentum deal; single-stock cap off).
// ZaStocks RETIRED as a voice (C, 11/02) — his card is removed; the renderer needs no change
// (SignalRecap stacks whatever voices follow Visser in the right column).
//
// Prior cycle notes (10/05 and earlier) are in git history for this file.
//
// Theme names below use v3.4 trend vocabulary — AI Buildout / AI Applied /
// Tokenized Rails / Monetary — matching daily-cron.cjs BASE_PORTFOLIO.

export interface VoiceSection {
  name: string
  headline: string
  subtitle: string
  asOf: string          // freshness stamp — when this voice last produced signal
  active: boolean        // true = feeds radar/engine; false = frozen reference card
  themes: {
    name: string
    editorial: string
    tickers: string[]      // DEAD as of 9/02 audit — SignalRecap renders name + editorial only
    curated?: boolean       // true: always show these tickers verbatim (social-arb picks not in the book)
    bucket?: string         // which engine portfolio bucket these tickers map to
    wholeBucket?: boolean    // DEAD — grep for wholeBucket returns zero readers anywhere in src/. Kept as the spec for ticker chips, a feature specced here but never built. Do not trust these four fields to describe rendering.
  }[]
}

export const VOICES: VoiceSection[] = [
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

export default VOICES
