// src/data/voiceCards.ts
// AlphaPlaybook — voice ledger cards. Extracted from SignalRecap.tsx 2026-08-17
// so the weekly cycle is a one-file edit. Render logic stays in the component.
//
// 10/01: cards rewritten as pure summaries of what each voice said — no portfolio weights,
// no 'we' reactions (C). Book changes live in the worksheet and Portfolio tab, not here.
// Visser card headline 10/01: 'LONG SCARCITY, SHORT ABUNDANCE' -> 'LONG SPEED, SHORT FRICTION'.
//
// 2026-11-30 weekly cycle — FREEZE RECOMMENDED (cybersecurity forward -> working; semis held at binding per C 11/30), pending C.
// New transcripts (alphaplaybook-transcripts): Visser 11/28 (Pomp), 11/29 (solo); Camillo Grok 11/23-11/29.
// Camillo position sizes come from community trackers, not from him - the card says so. Cards stay pure summaries.
//
// 2026-11-30: Hougan added as a supporting written voice from the Bitwise weekly CIO memo
// (C). Card is a pure summary of the Nov 17, 2026 memo, signed by Matt Hougan, CIO.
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
  sourceUrl?: string     // optional link to the source (e.g. a public memo)
  sourceLabel?: string   // link text; falls back to sourceUrl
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
  {
    name: 'Hougan',
    headline: 'THE SHOCK HAS PLAYED OUT',
    subtitle: 'Matt Hougan — Bitwise CIO; a supporting written voice from the weekly CIO memo',
    asOf: 'November 17, 2026',
    active: true,
    sourceUrl: 'https://experts.bitwiseinvestments.com/cio-memos/market-update-whats-behind-the-swoon',
    sourceLabel: 'Market Update: What’s Behind the Swoon',
    themes: [
      {
        name: 'Last week was a massive rate shock',
        editorial: `Last week was a painful one for crypto, he writes: Bitcoin fell 12%, Ethereum fell 14%, and many smaller crypto assets fell even more. Sentiment was worse: CoinMarketCap's Fear and Greed Index tumbled to 12 over the weekend, lower than its level in June, when bitcoin bottomed near $57,000. He pins the drop on a massive interest-rate shock. On November 10, the October CPI rose 0.4%, hotter than expected for a second straight month, and just before the print Fed governor Christopher Waller said that if inflation came in hot, a 50-basis-point hike "should be considered." Markets went from pricing a 66% chance of a 25-basis-point December hike to 100%, and raised expected hikes through next year from 0.37% to 0.67%. As Jordi Visser reported, the two-year Treasury yield jumped 35 basis points, its biggest move in nearly five years. Because one of the biggest drivers of bitcoin's long-term value is fiat debasement, he says the prospect of a tighter money supply was enough to cause "some hiccups." Then, over the weekend, $2 billion in leveraged positions were liquidated, sending prices lower still.`,
        tickers: ['BTC', 'ETH'],
        curated: true,
      },
      {
        name: 'Why this leaves him cautiously optimistic',
        editorial: `People want to know if crypto is falling because of the election, the Nvidia scandal, the pending Anthropic IPO, or bitcoin miner selling. He says those and other factors played a small role, but "the data shows that the vast majority of the move came after the November 10 CPI print and the resulting liquidity shock." That is good news, in a way: when you know why markets are falling, you can check whether the cause has played out, and in this case he thinks it has. Markets have now priced in aggressive rate hikes, and a lot of leverage has been flushed out. News since Thursday — renewed concerns about Nvidia and the prospect of more aggressive export controls — "throws a little cold water on the economic outlook," and he would expect the Fed to be cautious about raising rates given that uncertainty, which may be why Fed-fund futures have pulled back on future hike expectations. "None of that guarantees markets will recover from here. But it tells me the shock that drove last week's pullback has played out. And a pullback you can explain is a lot less scary than one you can't."`,
        tickers: [],
        curated: true,
      },
    ],
  },
]

export default VOICES
