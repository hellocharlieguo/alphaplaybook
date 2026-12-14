// src/data/voiceCards.ts
// AlphaPlaybook — voice ledger cards. Extracted from SignalRecap.tsx 2026-08-17
// so the weekly cycle is a one-file edit. Render logic stays in the component.
//
// 10/01: cards rewritten as pure summaries of what each voice said — no portfolio weights,
// no 'we' reactions (C). Book changes live in the worksheet and Portfolio tab, not here.
// Visser card headline 10/01: 'LONG SCARCITY, SHORT ABUNDANCE' -> 'LONG SPEED, SHORT FRICTION'.
//
// 2026-12-14 Part 1 voice-card update (auto-push, no review per C 11/30). Cards stay pure summaries.
// New sources (alphaplaybook-transcripts): Visser 12/8 (Bitcoin Magazine), 12/10 (Coin Stories), 12/12 (Pomp), 12/13 (solo);
// Camillo Grok 12/7-12/13, 12/8 Unusual Bets, 12/12 Stock Sharks; Hougan 12/9 CIO memo (signed), 12/8 Milk Road, 12/13 Altcoin Daily.
// Camillo position sizes come from a community tracker, not from him - the card says so.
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
    asOf: 'December 13, 2026',
    active: true,
    themes: [
      {
        name: 'The framework',
        editorial: `"The stock market is becoming a meme coin," he says. AI is moving so fast that no one can value companies years out, so prices run on liquidity, not fundamentals. This year S&P 500 earnings rose about 34% while the index was up only about 7%, and he quotes Ben Horowitz: "There's no long term anymore." He thinks stocks could end up unchanged over 10 to 15 years even as earnings and the economy grow, which he called on The Pomp Podcast (Dec 12) "a different form of deleveraging," with no recession because governments will print to stop a crash. Two forces are draining liquidity: a Fed that just raised rates while the four-month average of super-core inflation is at its highest since 2024, and AI uncertainty, which he sees as structural and permanent. He admits he got both wrong this year. He looks for a V-shaped recovery and a higher market next year, is "more interested in buying panics," and says a Fed that signals it is on hold would be enough. But his cross-asset risk monitor shows "no signal to be putting risk on" yet, rallies will now last two or three months, and "the buy and hold world is over."`,
        tickers: [],
        curated: true,
      },
      {
        name: 'AI Buildout',
        editorial: `AI valuations have been crushed even as profits soared: Nvidia's expected earnings are up 111% this year while the stock is down 30%, all 20 semiconductor stocks in one index saw their multiples shrink, and SanDisk is up close to 200% for the year yet 70% below its high. He expects AI growth to slow next year after this year's surge, with DRAM prices starting to ease, and on Bitcoin Magazine (Dec 8) he noted Sam Altman and Oracle suggesting capital needs may be peaking, which would be "a very good thing for the Fed." On Coin Stories (Dec 10) he said Jensen Huang's time at Nvidia is "finite," the company will never be the same, and "Nvidia as an investment has got a cap" as AI starts doing chip design; he also sees chip-design software makers Cadence and Synopsys as more exposed. He calls compute cyclical: "Micron will never trade a 20 PE, but if it's a 3 PE, I can see it go to a 6." The neoclouds have problems but are "not systemic."`,
        tickers: [],
        curated: true,
      },
      {
        name: 'AI Applied',
        editorial: `"The breakthrough that happened is not agents, it's agent swarms," he said on The Pomp Podcast (Dec 12), echoing Sam Altman: thousands of AI agents working together are now solving math problems humans could not crack for 167 years. His new paper argues next year is about selling "tasks, not tokens." Tokens are groceries; OpenAI and Anthropic will sell finished dinners, building whole departments or businesses for big companies for as much as a billion dollars, while keeping their best models unreleased. He calls Anthropic, with $12 million of revenue per employee versus under $1 million when Google went public in 2004, "probably the most important company in the world," but thinks it, OpenAI and SpaceX could end up effectively nationalized and never join the S&P 500, cutting the index off from its best new companies. AI-native startups that never go public will compete with incumbents, and he expects governments to end up taxing the robots as corporate margins explode. On Coin Stories (Dec 10) he said the biggest surprise next year will be that "the deflationary pressures of AI show up," and if markets are wrong about sticky inflation, "maybe we get a 20% rally."`,
        tickers: [],
        curated: true,
      },
      {
        name: 'Tokenized Rails',
        editorial: `He argues the encryption threat is far bigger for traditional finance than for Bitcoin, because the same math protects banks, payments and governments: "A central bank can create liquidity. It cannot print cryptographic integrity." Upgrading thousands of interconnected banks built on decades of old code is, in his view, close to impossible and hugely expensive, and "a system can only be as strong as its weakest link" (Bitcoin Magazine, Dec 8). Drawing on Lehman Brothers and Silicon Valley Bank, he warns that hacks at a handful of small banks could set off a crisis of trust, and he expects a "bankpocalypse" to be a story next year. He compares it to BlackBerry losing to the iPhone, which could push security updates overnight. He asked ChatGPT, Claude, Grok and Gemini whether Bitcoin and Ethereum or the whole financial system would be easier to upgrade, and all four picked the blockchains. That, he says, speeds up tokenization: "The vault for assets will be the blockchain," with Bitcoin underneath. Hedge fund leverage is at its highest since the Fed began tracking it in 2013, and he sees a "perma deleveraging." One trade he likes is Bitcoin against regional banks (KRE).`,
        tickers: ['KRE'],
        curated: true,
      },
      {
        name: 'Monetary',
        editorial: `He was "not at any point scared" by the quantum panic that sent Bitcoin back to around $50,000, where it was five years ago, and on Coin Stories (Dec 10) said the community's galvanized response impressed him more than any asset he has seen. He thinks AI's math advances may have cut the timeline to an encryption break from, say, 10 years to five, and notes Bitcoin started rolling over in October, when Silicon Valley already knew. Elon Musk said Bitcoin is safe for now and easy to upgrade, and even a hard fork "is not the worst thing in the world." If he is right, "very quickly Bitcoin should go back above 60,000," and once developers agree a workable plan, "people underestimate how fast Bitcoin will go up"; on Bitcoin Magazine (Dec 8) he said "the price will get ahead of the news." Weaker credit and high real two-year yields still weigh on it. He says Bitcoin "soars" if the Fed signals it is done hiking as inflation cools, expects big years for Bitcoin, gold and silver, and calls Bitcoin "the S&P 500 of the future" as money rotates out of a stock market that has lost its anchor.`,
        tickers: ['BTC'],
        curated: true,
      },
    ],
  },
  {
    name: 'Camillo',
    headline: 'INFORMATION EDGE, NOT VIBES',
    subtitle: 'Chris Camillo — social arbitrage; a supporting voice that can point to ideas but not change themes',
    asOf: 'wk of Dec 7 – Dec 13 · via Grok',
    active: true,
    themes: [
      {
        name: 'YouTube over cable',
        editorial: `On Unusual Bets (Unusual Whales, Dec 8) he placed his bet: by the end of 2027, Americans will spend more time watching YouTube than every cable channel in America combined. On X the next day he wrote: "Not a question of if. Just when." He cited Nielsen data from August putting YouTube at about 15.8% of all US TV viewing against 18.9% for all of cable, after cable fell from 22.5% and YouTube rose from 13.1% over the prior 12 months. He said the view comes from his own life (he has watched TV "probably less than 5 hours this year") and that AI adds tailwinds through better production and more personalized recommendations: "It's an unstoppable force." His summary: "traditional cable TV basically monetizes scarcity," while "YouTube monetizes abundance." He called the shift "a massive headwind for Netflix." On Google, which owns YouTube, he said he has been both long and short "about eight times," because AI queries put its search business, "80 plus percent of their revenue," at risk.`,
        tickers: [],
        curated: true,
      },
      {
        name: 'The Amazon call, explained',
        editorial: `On Stock Sharks: The Deep End with Sheraz Ali (Dec 12) he walked through his big Amazon trade from this year. He had been in it for weeks expecting strong AWS numbers and added as the stock kept falling; the one worry was data center spending of "like 200 billion." After Microsoft's CEO explained that its build-out could be redirected, he was sure Amazon's Andy Jassy would get the same question on the earnings call, and "he answered it beautifully, even better than Microsoft": the most expensive part of a data center, the racks, goes in last, so in a worst case Amazon could simply not finish it. "They're an elite management team," he said, though he still put the odds of a surprise at "a 10% chance-ish." He said he was down about "eight, eight and a half" million before the call and "made 10 million in one day off that trade." He does not publish his portfolio; a community tracker built from his public comments still estimates Amazon at about 73%, Robinhood about 8% and Bloom Energy about 4%. These are estimates, not his own figures.`,
        tickers: ['AMZN'],
        curated: true,
      },
      {
        name: 'The next AI trade is physical',
        editorial: `On Stock Sharks (Dec 12) he said he is "still massively invested in the infrastructure of AI" because it is "the clearest cut winner," but that "one of the biggest AI trades is still ahead of us": picking winners and losers in a world run by AI. He expects incumbents with decades of logistics, supply chains and manufacturing to benefit rather than be displaced, since their work "requires more than intelligence." He called physical, or embodied, AI "the most interesting sector in the world," with an enormous market and built-in moats because building and deploying robots takes time. He expects "the first signs of a scalable robot in 2027 from multiple companies," with early deployments at big companies in 2028, and said the companies he has spoken with want robots because they cannot hire enough people, not to replace workers. On who leads in the US: "You can never count Tesla out," and he named Apptronik, a private Austin company he is close to, as likely one of the top two to three globally. He has invested privately in robotics for years.`,
        tickers: [],
        curated: true,
      },
      {
        name: 'No such thing as a sure thing',
        editorial: `On Stock Sharks (Dec 12) he said roughly eight of about 80 high-conviction trades over 18 years went bad. The worst was Restaurant Brands: he went all in on the Popeyes chicken sandwich and the Impossible Whopper, but Tim Hortons, 60-some percent of the company, had a "devastating quarter," and he lost a third of his net worth. His lesson: "You got to be devil's advocate on your own thesis." He also lost seven figures on Jakks Pacific when a fund that had held it for years dumped about 10% of the company on a blowout earnings day. "There is no such thing as a sure thing in investing," he said. He will sometimes put 20% of his liquid net worth into options on one trade, but most high-conviction bets today risk 5 to 10%. On X (Dec 8) he told a follower he trades options "with a fraction of my account." On Unusual Bets (Dec 8) he said the fears of people building frontier AI are real, and that he is spreading his money across banks and brokerages in case one gets hacked.`,
        tickers: [],
        curated: true,
      },
    ],
  },
  {
    name: 'Hougan',
    headline: 'THE BEST OF ALL POSSIBLE TIMELINES',
    subtitle: 'Matt Hougan — Bitwise CIO; a supporting written voice from the weekly CIO memo',
    asOf: 'December 13, 2026',
    active: true,
    sourceUrl: 'https://www.youtube.com/watch?v=Js4Y8vf_TRY',
    sourceLabel: 'We\'ve Never Seen This Before in Crypto History (Altcoin Daily)',
    themes: [
      {
        name: 'A Goldilocks deadline for the post-quantum upgrade',
        editorial: `In his December 9 memo, "The Best of All Possible Timelines," he writes that bitcoin fell from roughly $60,000 on December 2 to $41,000 on December 5, a 31% drop and its biggest three-day fall since March 2020, after Anthropic and OpenAI found weaknesses in elliptic curve cryptography, the math behind banks, the internet and many blockchains. He admits that at one point "even I was worried," but he has "done a 180." Crypto always knew it would have to upgrade; instead of a sudden "Q-Day," it got a threat that looks 12-36 months away, a "Goldilocks" timeframe. Solana has committed to finishing its upgrade by Q1 2027, Ethereum is targeting the end of 2027, and Bitcoin developers are pushing to have proposals in by January 2027. If leading blockchains deliver over the next 6-12 months, he believes they "will exit stronger than ever" and the market will return to new all-time highs. On Milk Road (Dec 8), he said "it's not a drill," but the lock is weakened, not broken, and if the chains hit their own deadlines "the bottom is strongly in."`,
        tickers: ['BTC', 'ETH', 'SOL'],
        curated: true,
      },
      {
        name: 'Forced selling, a slower institutional return, and Satoshi\'s coins',
        editorial: `On Milk Road (Dec 8), he said the slide from about $60,000 to $50,000 was a fair reaction to the news, while the drop into the low 40s was weekend "procyclical deleveraging" as leveraged traders were forced out and margin loans were called: "I do think we're past that." He expects new institutional allocations to slow by "at least 3 months and maybe 6 months," because advisor meetings are now about cryptography rather than bitcoin's role in a portfolio, while longtime bitcoiners may be the first money back. On Satoshi's coins, he says Bitwise takes no position; letting them be stolen or seizing them both have major issues, and he likes middle-ground ideas such as Nic Carter's salvage proposal. He expects chains with no upgrade plan to be punished, sees Starknet and Near as well placed, and expects some money to move from bitcoin into other stores of value like Zcash and Ethereum, calling this "an immaculate moment" for Ethereum. Unlike 2018-2019, "I can see clearly what pulls us out of this crisis."`,
        tickers: ['BTC', 'ETH', 'ZEC', 'NEAR', 'STRK'],
        curated: true,
      },
      {
        name: '2027: grindy, not euphoric',
        editorial: `On Altcoin Daily (Dec 13), he said 2027 will be a great year for crypto "if leading blockchains can execute on the transition to new forms of cryptography." His three predictions: bitcoin upgrades before any single wallet faces a meaningful threat; "a grindy bull market, not a euphoric bull market," with lower volatility than this year; and a Fed that raises rates less than the market has priced in. He puts the odds of a new bitcoin all-time high next year at "something like 20%," sees a positive year as substantially more likely, and expects a "rounding bottom" rather than a V as institutions take three to six months to digest the news. The fear and greed index sits at "a three or a four"; "I'm personally at like a 40." Asked to pick for the next two to three years, he agreed with the host's "60 to 40" lean toward Ethereum over bitcoin on rebound potential, while bullish on both. He flagged possible year-end tax-loss selling if Congress applies a 30-day wait before rebuying retroactively, calling any short-lived weakness "more an opportunity than a risk."`,
        tickers: ['BTC', 'ETH'],
        curated: true,
      },
    ],
  },
]

export default VOICES
