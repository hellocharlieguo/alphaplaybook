// src/data/voiceCards.ts
// AlphaPlaybook — voice ledger cards. Extracted from SignalRecap.tsx 2026-08-17
// so the weekly cycle is a one-file edit. Render logic stays in the component.
//
// 10/01: cards rewritten as pure summaries of what each voice said — no portfolio weights,
// no 'we' reactions (C). Book changes live in the worksheet and Portfolio tab, not here.
// Visser card headline 10/01: 'LONG SCARCITY, SHORT ABUNDANCE' -> 'LONG SPEED, SHORT FRICTION'.
//
// 2026-12-28 Part 1 voice-card update (auto-push, no review per C 11/30). Cards stay pure summaries.
// New sources (alphaplaybook-transcripts): Visser 12/22 (FamilyOffice), 12/27 (solo), 12/27 (solo bonus); Camillo Grok 12/21-12/27;
// Hougan 12/22 CIO memo (signed), 12/21 Crypto Prime, 12/21 Zach Rector. No Visser Pomp appearance Dec 21-27.
// Camillo position sizes come from a community tracker, not from him - the card says so.
//
// 2026-12-21 Part 1 voice-card update (auto-push, no review per C 11/30). Cards stay pure summaries.
// New sources (alphaplaybook-transcripts): Visser 12/15 (Unusual Bets), 12/16 (Milk Road), 12/17 (World Class Edge),
// 12/19 (Pomp), 12/19 (NZ Everyday Investor), 12/20 (solo); Camillo Grok 12/14-12/20; Hougan 12/17 Synopsis Web3 Summit.
// No Hougan CIO memo was published Dec 14-20 (latest is Dec 9). The Dec 15 Crypto Valley interview with Hougan
// failed Tactiq twice (no caption tracks) and is not used. Camillo position sizes come from a community tracker, not from him - the card says so.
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
    asOf: 'December 27, 2026',
    active: true,
    themes: [
      {
        name: 'The framework',
        editorial: `In his last weekly video of 2026 (Dec 27) he said 2027 will move much faster and "speed is the trade for this year," urging investors to read technologists as well as strategists and economists. He describes the market as "rotation, not recession": money moves between steadier quality stocks and more volatile ones instead of leaving in a broad downturn. The S&P 500 has recovered more than half of its fall, and his 27-indicator cross-asset risk monitor turned to risk-on for the first time since the market highs. He thinks the rebound looks like a V-shaped bottom but could still turn into a double dip, and expects the market to stay in a range for a while unless banks stabilize. Since 2014, he said, the 13 weeks after seven panic lows made up 13% of trading days but 80% of returns, so investors have to be ready before a rebound. In his bonus video the same day he said "V bottoms have become the new recessions," and that "Trust equals liquidity": in past crises governments restored confidence by supplying money, but "printing money can calm a panic. It can't stop the next attack" from AI agents. He expects governments and central banks to step in again whenever trust runs low, and expects the Fed to have to focus more on trust in the banking system than on inflation. On the FamilyOffice livestream (Dec 22) he said it is getting harder to predict even three years ahead, and that he changes his views day by day as new information arrives.`,
        tickers: [],
        curated: true,
      },
      {
        name: 'AI Buildout',
        editorial: `On the FamilyOffice livestream (Dec 22) he said semiconductors were the best-performing group this year even though they peaked in June, and that demand for AI computing will keep growing with agent swarms: "The more advancements that come, the more tokens we need, the more that we need the data centers." He expects semiconductors and memory stocks to keep working, but said Nvidia's competitive advantage is gone: "Nvidia had a moat. It doesn't have a moat anymore. CUDA, the software is no longer a moat." He called SpaceX and Anthropic two of the most important companies over the next three years. He is much more positive on SpaceX mainly because of its computing plans and Starlink, and said Anthropic has grown faster than any company in history. In his Sunday video (Dec 27) he noted that growth in orders for capital goods, which tracks data centers, is slowing. He does not see this as a recession and thinks a slower buildout is a good thing that will bring free cash flow to the big cloud companies sooner. In his bonus video (Dec 27) he said semiconductor stocks, such as the SMH fund, have rebounded far more than the S&P 500 after past panic lows, and that the advantage shifts toward quality stocks after about 13 weeks.`,
        tickers: ['SMH'],
        curated: true,
      },
      {
        name: 'AI Applied',
        editorial: `On the FamilyOffice livestream (Dec 22) he called the S&P 500 "an irrelevant index" for the next five years, because AI will disrupt most of its companies, including many software firms, and he guessed 2027 will be "the fastest year of obsolescence... in the history of the world." He said corporate adoption of AI is still very low, but big companies will pay Anthropic and OpenAI $100 million for systems that replace whole departments, and he expects monthly job growth to drift toward zero. "Healthcare is the number one space for me," he said, and he expects it to overtake technology as the market's biggest sector within three to five years; he named Eli Lilly, which he expects to become the biggest company in the S&P 500 in five years, and McKesson, along with insurers that can use AI to process claims. He prefers longevity to humanoid robots, which he thinks will take longer. After being negative on the big cloud companies this year, he has added them to his list of survivors, including Google, Apple, Microsoft, Amazon and Meta, because only large companies and AI-native businesses can afford the rising cost of AI and cybersecurity. He still expects them to do no better than the S&P 500, and in the longer run he expects governments to tax big companies for using robots and AI agents.`,
        tickers: [],
        curated: true,
      },
      {
        name: 'Tokenized Rails',
        editorial: `In his Sunday video (Dec 27) he said: "I don't think the banking system can make it out of 2027 with trust," though he does not expect it to collapse. He pointed to about $200 trillion of US household net worth resting on roughly $20 trillion of bank deposits, and to a growing number of AI-related cyber attacks on financial institutions around the world, citing a report of 54 such attacks that stole over $100 million. Bank of America, he noted, raised its spending on AI defenses by $200 million a quarter. He reads the steady slide in regional banks (KRE) as investors quietly cutting their holdings. His conclusion: "You can print money, you cannot print trust." He expects everyone to need a backup way to reach their money, such as a second bank account, stablecoins, or Bitcoin and Ethereum held in their own wallets, and he sees crypto merging with the existing financial system rather than replacing it. On the FamilyOffice livestream (Dec 22) he said there are 4,000 US banks and small regional banks cannot afford to upgrade their encryption, so he expects them to be absorbed by bigger banks. He also said tokenization is the only way investors will be able to own the fast-growing world of private AI startups, and named Stripe as the private company he thinks will benefit most, saying it could be worth a trillion dollars within a few years.`,
        tickers: ['KRE'],
        curated: true,
      },
      {
        name: 'Monetary',
        editorial: `In his Sunday video (Dec 27) he gave his trade for next year: "Long IBIT, short KRE. Plain and simple. Long self custody, short regional banks." He rejected the idea that Bitcoin itself has been hacked: the thefts at Binance and Coinbase hit the software and services built around it, not the Bitcoin network. He said Bitcoin rallied after Anthropic research eased fears about its encryption, and that crypto networks can upgrade far more easily than banks. He thinks Bitcoin is building a bottom after a panic low but said "I wouldn't get all excited," noting that Bitcoin tends to recover later than the S&P 500. His own Bitcoin trading model was still entirely in cash, though getting closer to a buy signal. In his bonus video (Dec 27) he again called Bitcoin "the purest AI trade," named gold, silver and Bitcoin as assets he expects to surprise this year, and said he believes most of the money he makes trading this year will be in crypto. On the FamilyOffice livestream (Dec 22) he said Bitcoin's decline was a valid reaction to the encryption risk, but that at $40,000 to $45,000 it offers a much bigger payoff if it reaches the million dollars he expects in the future.`,
        tickers: ['IBIT', 'KRE', 'BTC'],
        curated: true,
      },
    ],
  },
  {
    name: 'Camillo',
    headline: 'INFORMATION EDGE, NOT VIBES',
    subtitle: 'Chris Camillo — social arbitrage; a supporting voice that can point to ideas but not change themes',
    asOf: 'wk of Dec 21 – Dec 27 · via Grok',
    active: true,
    themes: [
      {
        name: 'Amazon collects from AI shopping agents',
        editorial: `He posted 51 times on X in the week of Dec 21-27, and the only stock he spoke about favorably was Amazon. On Dec 21 he wrote: "The biggest threat to Amazon's ad business might be its next growth engine," and called Amazon's deal with Instinct "the blueprint for how everyone gets paid." He suspects Amazon will eventually open checkout to outside AI agents on negotiated terms. On Dec 22, replying to a follower who argued Meta's AI would weaken Amazon's position, he wrote: "agents need Amazon's pricing and logistics advantages just as much as Amazon needs their traffic. leverage cuts both ways." On Dec 26 he agreed with a post calling Amazon "one of the most underappreciated robotics plays in the entire market," and on a report that Amazon was in talks to let Meta's and OpenAI's shopping agents use its store, he wrote: "follow the incentives. the rest is noise." No guest appearances were found for the week.`,
        tickers: ['AMZN'],
        curated: true,
      },
      {
        name: 'Cybercab and Tesla: product versus stock',
        editorial: `On Dec 27, after his first Cybercab ride, which he rated "10/10," he was asked whether he was now bullish on Tesla and wrote: "important to distinguish between being bullish on the product and being bullish on the stock. will break down my thoughts on this week's show." He added that he was never against Cybercab, but sees the timeline for scaling it and the financial upside relative to the current stock price differently from Tesla fans, and that "my primary focus has always been optimus." Asked whether Tesla is still a $10 trillion company, he said "it's complicated," and he expects robotaxis to take over many streets in a growing number of cities, but not the world.`,
        tickers: ['TSLA'],
        curated: true,
      },
      {
        name: 'Humanoid robots will take longer',
        editorial: `On Dec 27 he wrote: "We were wildly optimistic about FSD and Cybercab timelines. We're bordering on delusional with humanoids. They'll take far longer to deploy at scale than driverless fleets. And the market could be 1,000x bigger. You haven't missed a thing." He hopes 2027 proves there is a humanoid platform worth scaling, but thinks meaningful deployment is still years away, because "Intelligence accelerates engineering but it doesn't eliminate the physical, manufacturing, supply chain and logistical constraints." On Dec 22 he argued that the more durable advantage in robotics is owning deployment, customer relationships and real-world data. On Dec 24 he wrote that "expecting anyone to prove meaningful ROI this early in the most consequential tech wave of our lifetime is demented."`,
        tickers: [],
        curated: true,
      },
      {
        name: 'Estimated positions from a community tracker',
        editorial: `He stated no new position sizes this week and does not publish his portfolio. camillotracker.com, an unofficial community dashboard built from his public comments, Dumb Money Live and community signals, estimated as of Dec 25 Amazon about 50.0%, Alphabet about 12.5%, Anthropic (private) about 9.0%, Robinhood about 6.3%, Bloom Energy about 3.1%, TransAlta about 3.1%, SK Telecom about 2.7%, AMD about 2.3% and Micron about 2.0%, with about 1.0% each in nine smaller holdings. These are community tracker estimates, not his own figures; the tracker reported 57% confidence in the allocation, and its estimates can lag or miss options, leverage and hedges.`,
        tickers: [],
        curated: true,
      },
    ],
  },
  {
    name: 'Hougan',
    headline: 'A CLEAR PATH OUT OF THE BEAR MARKET',
    subtitle: 'Matt Hougan — Bitwise CIO; a supporting written voice from the weekly CIO memo',
    asOf: 'December 22, 2026',
    active: true,
    sourceUrl: 'https://experts.bitwiseinvestments.com/cio-memos/the-outlook-for-2027',
    sourceLabel: 'The Outlook for 2027',
    themes: [
      {
        name: 'This bear market has a known way out',
        editorial: `In his final Bitwise CIO memo of the year (Dec 22), he wrote that past crypto downturns began when trust collapsed, after Mt. Gox in 2014, the wave of scam token sales in 2018 and FTX in 2022, and Bitcoin then took 28 to 37 months to set a new high. This year's decline, he wrote, came from outside crypto: AI took investors' attention, the Fed raised rates and the midterms flipped Congress. Meanwhile tokenized stocks grew about 600% in 2026 and stablecoin payments rose 45% in the first nine months, to $482 billion. The threat to the encryption protecting crypto wallets has "a concrete fix: Upgrade your protocols," he wrote; Solana and Ethereum have set deadlines to do so in 2027, and leading Bitcoin developers pledged to draft proposals by the end of January. With sentiment at record lows, "a lot of bad news is already priced in," and if broader economic and financial conditions improve, he suspects "the crypto bull market could resume faster than most people expect."`,
        tickers: ['BTC', 'ETH', 'SOL'],
        curated: true,
      },
      {
        name: 'Encryption upgrades and Wall Street support',
        editorial: `On Crypto Prime (Dec 21) he said advances in AI-driven math shortened the time crypto has to upgrade its encryption from four or five years to six to 18 months, but "Nothing broke. Your Bitcoin is safe." Banks use the same encryption, and he thinks major blockchains could finish upgrading by the first or second quarter of 2027, before banks do, which he sees as "a major positive in 2027." He also said what makes this cycle different is that "Wall Street is leaning in during a bear market," and that financial advisors sharply increased their holdings of crypto funds. With Zach Rector (Dec 21) he said most long-term money from advisors and institutions remains invested while much of the hedge fund money has left, and he expects significant inflows from long-term investors in 2027. He does not expect the Clarity Act to pass, but said regulators that support crypto will remain in place for the next two years.`,
        tickers: ['BTC'],
        curated: true,
      },
      {
        name: 'Revenue, tokenization and AI lead into 2027',
        editorial: `On Crypto Prime (Dec 21) he said the few assets that rose in 2026 show where crypto is heading: Venice, up 1,500%, at the intersection of crypto and AI; Hyperliquid, up 150%, which generates revenue and buys back its token; and Zcash, the leading privacy coin. "People are done with the speculative part of crypto," he said. Tokenization has not yet lifted Ethereum or Solana, he argued, because only about $300 billion of $600 trillion in global assets is tokenized, but he expects that revenue eventually to lift their prices. With Zach Rector (Dec 21) he said Bitwise is "very bullish on Hyperliquid" and expects it to trade more stocks, bonds and commodities than crypto assets in 2027. His base case for 2027 is a better year, though he said "my gut is it's not going to be a runaway year," because several economic risks still need to fade.`,
        tickers: ['ETH', 'SOL'],
        curated: true,
      },
    ],
  },
]

export default VOICES
