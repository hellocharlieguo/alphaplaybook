// src/data/voiceCards.ts
// AlphaPlaybook — voice ledger cards. Extracted from SignalRecap.tsx 2026-08-17
// so the weekly cycle is a one-file edit. Render logic stays in the component.
//
// 10/01: cards rewritten as pure summaries of what each voice said — no portfolio weights,
// no 'we' reactions (C). Book changes live in the worksheet and Portfolio tab, not here.
// Visser card headline 10/01: 'LONG SCARCITY, SHORT ABUNDANCE' -> 'LONG SPEED, SHORT FRICTION'.
//
// 2026-12-07 Part 1 voice-card update (auto-push, no review per C 11/30). Cards stay pure summaries.
// New sources (alphaplaybook-transcripts): Visser 12/5 (Pomp), 12/6 (solo); Camillo Grok 11/30-12/6 and the
// 12/3 Words of Rizdom debate; Hougan 12/1 CIO memo (signed), 12/1 Wolf Of All Streets, 12/4 Rob Wallace | Bitcoin News.
// Camillo position sizes come from a community tracker, not from him - the card says so.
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
    asOf: 'December 6, 2026',
    active: true,
    themes: [
      {
        name: 'The framework',
        editorial: `He sees a V-shaped bottom forming, but says the market "has a cap on it until the Fed indicates it's happy with its progress on inflation." The S&P 500 closed above its opening price eight days in a row after the low made the Friday before Jensen Huang was reinstated, only the second such streak since COVID, and it came right after the index was deeply oversold; two other breadth and quality signals he tracks also fired, and historically they have mostly been followed by gains. Systematic funds have sold about $270 billion of global stocks over three months, one of the biggest unwinds in five years, so they have "almost nothing left to sell," and company buybacks are running. The economy is strong: jobless claims are at record lows and unemployment keeps falling, so he says the Fed will raise rates "no question," with real two-year yields at new highs and the dollar still climbing. He does not expect new all-time highs in the next three months; if the Fed hikes by half a point he expects a retest of the lows, an area where he would look to buy. What would make him much more bullish is a Fed that signals it is done, or inflation coming down. He admits he was wrong to expect the AI trade to consolidate rather than break down.`,
        tickers: [],
        curated: true,
      },
      {
        name: 'AI Buildout',
        editorial: `"The one thing nobody can argue is that the progress continues to accelerate." Faster models mean more adoption and more demand for compute, a cycle he calls self-reinforcing, and big deals keep landing while the stocks are down: CoreWeave signed a $4.3 billion loan at lower cost, Hut 8 signed a $7.2 billion AI lease, and GPU rental prices have risen for every chip generation since late September. He reads the gaps higher in chip stocks (SMH), memory and optical names as "island bottoms" that should hold. His 100-name AI portfolio is still up about 25% for the year but about 31% below its high, so "the AI trade is going to have to go through some healing." On Nvidia he says he has no interest in the stock itself; what mattered to him from Huang's hearing was that the market low has held.`,
        tickers: ['SMH'],
        curated: true,
      },
      {
        name: 'AI Applied',
        editorial: `"I see no chance that AI doesn't disrupt all businesses," he says, pointing to Leopold Aschenbrenner's new letter, which suggests 400 of the S&P 500 companies could be disrupted. He thinks productivity and profit margins will surprise next year and spread beyond tech to banks and others, and funds have been telling him how much Anthropic's Claude is now part of their business. His warning: "speed now cuts both ways. It builds demand… but it also erodes the businesses that serve it." He now mostly uses Anthropic's Opus 5.5 and is using Google's Neon more, and says anyone not yet using AI agent tools has already fallen behind.`,
        tickers: [],
        curated: true,
      },
      {
        name: 'Tokenized Rails',
        editorial: `He says he now thinks of his portfolio in terms of tokens rather than stocks and bonds, because tokenization is changing how capital markets work and would let people own private companies too. This year taught him that AI's huge capital needs, together with a 6% government deficit, drain money from other assets, hurting stock multiples and bond prices; he believes Bitcoin benefits from the shift to tokens, but only if it survives this test. Crypto beyond Bitcoin held up: his 46-name crypto index was down about 4% in December versus a double-digit drop for Bitcoin, with Zcash and Near up sharply, and it is down 13% for the year against Bitcoin's 41%.`,
        tickers: [],
        curated: true,
      },
      {
        name: 'Monetary',
        editorial: `Bitcoin fell below $50,000 after Anthropic's cryptography papers, an NSA warning and Cloudflare's CEO raised fears that its encryption could be broken sooner than expected. It is now unchanged over five years and well below its 200-week average, and he says it is trading "the way that it should" on the news: this is capitulation, and the community has to upgrade the network. "Bitcoin cannot become the asset it aspires to be without proving it can survive the threats." He bought a little as a rebalance but will not add size until it is back above its 200-day and 200-week averages: "60,000 is now your line in the sand." Tight liquidity, meaning high real rates, a strong dollar and widening junk-bond spreads, has weighed on it all year. He still holds it as a permanent part of his portfolio.`,
        tickers: ['BTC'],
        curated: true,
      },
    ],
  },
  {
    name: 'Camillo',
    headline: 'INFORMATION EDGE, NOT VIBES',
    subtitle: 'Chris Camillo — social arbitrage; a supporting voice that can point to ideas but not change themes',
    asOf: 'wk of Nov 30 – Dec 6 · via Grok',
    active: true,
    themes: [
      {
        name: 'Weigh imperfect information',
        editorial: `His biggest post of the week (Nov 30) relayed what a friend hears from top people building frontier AI: "every one of them would give up their entire fortune to go back in time and turn AI off." In replies he said their worry is that AI is improving itself faster than anyone can manage the risks, and "the upside can be extraordinary and the risks existential. both can be true." He framed sharing it as an investing skill: "learning to weigh imperfect information without letting your biases dictate what you accept is a fundamental skill in investing." His advice for acting on it: "assign probabilities to the various scenarios, assess the risk/reward of each and invest accordingly."`,
        tickers: [],
        curated: true,
      },
      {
        name: 'Still concentrated in Amazon',
        editorial: `"$AMZN was never the underdog," he posted on December 1, adding that "the Muse-Graviton tie up is wildly underappreciated," after AWS said Meta's Muse agent runs on tens of millions of Amazon's Graviton chips. He said the stock's muted move that day was due to a $15 billion note Amazon issued that morning. He also posted Bloom Energy's ticker without comment. He does not publish his portfolio; a community tracker built from his public comments estimates Amazon at about 73%, Robinhood about 8% and Bloom Energy about 4%, with smaller stakes in TransAlta, SK Telecom, AMD and Micron. These are estimates, not his own figures.`,
        tickers: ['AMZN', 'BE'],
        curated: true,
      },
      {
        name: 'Stocks over the doubters',
        editorial: `In a three-and-a-half-hour Words of Rizdom debate with 15 investing skeptics (released Dec 3), he argued that stocks are the best investment a person can make. On AI: "There's never been a change in my lifetime that has hit us that's as big or coming at us as fast as AI," and there will be "more winners and more losers than we've ever seen." He said ordinary investors can use AI to find public ways to own a trend, giving SK Telecom's stake in Anthropic as an example. He told a guest using 7x leverage it was "full on degenerate behavior," and recommends little or no leverage for most people. Later he wrote: "The best time to be reckless is when you're young. The trick is growing out of it."`,
        tickers: [],
        curated: true,
      },
    ],
  },
  {
    name: 'Hougan',
    headline: 'QUIET DAYS, NOT LOUD ONES',
    subtitle: 'Matt Hougan — Bitwise CIO; a supporting written voice from the weekly CIO memo',
    asOf: 'December 4, 2026',
    active: true,
    sourceUrl: 'https://www.youtube.com/watch?v=CScqidBWS80',
    sourceLabel: 'Bitwise CIO: AI Just Put Bitcoin On A 12-Month Clock (Rob Wallace | Bitcoin News)',
    themes: [
      {
        name: 'Bitcoin makes its money on the quiet days',
        editorial: `Is bitcoin just a risk asset? "According to the data: no, no, no," he writes in his December 1 memo. Its 90-day correlation with the Nasdaq-100 has never been "high" since 2020 and today sits around 0.5, meaning the index explains about 25% of bitcoin's returns. People think otherwise because the media writes about correlation on days when tech stocks move 5% or more, and on those rare days bitcoin does follow. But those days account for just 3.4% of bitcoin's price movement this decade. Bitcoin is up about 8.4x since the start of 2020; owned only on the 98 days when the Nasdaq-100 moved 3% or more, it would have lost 59%, while owned only on days it moved less than 1%, it would have made 7.8x. "Everyone pays attention to bitcoin when the market is screaming. The secret truth is that, historically, it makes its money when no one is looking."`,
        tickers: ['BTC', 'QQQ'],
        curated: true,
      },
      {
        name: 'The cryptography scare pulls the timeline forward',
        editorial: `On Rob Wallace's Bitcoin News (Dec 4), he said it appears AI labs have made a mathematical breakthrough that shortens the time banks, the internet and Bitcoin have to move to post-quantum cryptography: "we've shrunk the window to act to something that looks like 12 months instead of like 36 months." He thinks that is enough time, and "having a trillion dollars at risk is a heck of an incentive." He would lose confidence if Bitcoin's developers could not agree on a path to upgrade in time, and expects the market to welcome more detail from the labs because it would reduce uncertainty. On The Wolf Of All Streets (Dec 1), he said November looked "closer to capitulation," with outflows across the board; he agreed miners were selling and added that crypto treasury companies are too, but "I think we're past the bulk of it." He expects a "grindy contrarian" year in which people buy bitcoin "because it's a discount."`,
        tickers: [],
        curated: true,
      },
    ],
  },
]

export default VOICES
