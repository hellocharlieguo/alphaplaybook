// src/data/voiceCards.ts
// AlphaPlaybook — voice ledger cards. Extracted from SignalRecap.tsx 2026-08-17
// so the weekly cycle is a one-file edit. Render logic stays in the component.
//
// 10/01: cards rewritten as pure summaries of what each voice said — no portfolio weights,
// no 'we' reactions (C). Book changes live in the worksheet and Portfolio tab, not here.
// Visser card headline 10/01: 'LONG SCARCITY, SHORT ABUNDANCE' -> 'LONG SPEED, SHORT FRICTION'.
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
    asOf: 'December 20, 2026',
    active: true,
    themes: [
      {
        name: 'The framework',
        editorial: `His bet on Unusual Bets (Dec 15) was that markets will "remain volatile, but less fragile," all because of AI: individual stocks swing hard because no one can say what a business will look like in three years, while the index holds up. He says the 1929-style collapses that led to economic breakdown are gone: "I don't believe those exist anymore," because governments have a printing press, and most of the system's leverage now "is sitting on the government's balance sheets." On World Class Edge (Dec 17) he called leverage "borrowed certainty" and said hedge funds and the economy are entering a "forever deleveraging," because AI-native businesses can grow without borrowing to hire people. On The Pomp Podcast (Dec 19) he said the market had a washout: the S&P 500 fell 12% from its highs, his 27-indicator cross-asset risk monitor sat in an extreme sell-off for 40 days, and his stepfather in his 90s, who has often called lows, phoned in a panic. "I feel very comfortable... that we had a panic low this week," he said, and for the next 6 to 12 weeks "the pain trade now is a risk back up." In his Sunday video (Dec 20) he said his washout signal was only the seventh since 2014, fund managers' net stock exposure fell to its lowest since February 2009, and hedge funds cut leverage four weeks in a row. He expects a rally toward the 200-day average, possibly a pullback, then higher, and calls talk about rates and the Fed "a complete waste of time" next to agent swarms.`,
        tickers: [],
        curated: true,
      },
      {
        name: 'AI Buildout',
        editorial: `He now organizes his view for 2027 around agent swarms, thousands of AI agents working together, which he dates to the Hugging Face incident in August. On The Pomp Podcast (Dec 19) he laid out three themes: "feed the swarm," "survive the swarm" and "settle the swarm." Feeding the swarm is still compute: "memory, semiconductors," and "optical." He said compute is "forever needed because we're never going to have enough compute," and most compute names are still up sharply for the year despite the correction. In his Sunday video (Dec 20) he noted Oracle saying it is fully funded through 2030 and DRAM prices flattening to trending lower, and argued the big AI companies may need to raise less money next year than people expect, which he no longer sees as a negative. He thinks Anthropic, now public, will surprise on revenue, and that its stock, along with SpaceX and OpenAI, is "the price to watch" for anyone betting the AI trade is unwinding.`,
        tickers: [],
        curated: true,
      },
      {
        name: 'AI Applied',
        editorial: `On NZ Everyday Investor (Dec 19) he said next year AI companies will sell "tasks and outcomes," or "dinners," where this year was about selling tokens, "groceries": finished work handed to a company instead of tools its staff must figure out. He expects AI's deflationary benefits and breakthroughs in longevity and science to start showing up next year, "one of the largest positive surprises." Surviving the swarm, he explained on The Pomp Podcast (Dec 19), means owning companies likely to still be around in three years, such as Eli Lilly, Apple, Costco, Walmart and Waste Management, many protected by government rules. In his Sunday video (Dec 20) he said "the S&P 500 is a dead index" and at least 400 of its companies will struggle, and he showed a mix of 60% survivor stocks and 40% compute stocks; on Pomp he described a 55/35/10 split with 10% in crypto that is "up 28% this year." On World Class Edge (Dec 17) he said Eli Lilly, which he expects to be the biggest stock in the world within five years, took off just as Micron started to slide, so he rotates between compute and steadier "all weather" names and buys when people panic. On NZ Everyday Investor he named longevity as his number one theme, with Eli Lilly leading it, and said he still loves memory stocks.`,
        tickers: [],
        curated: true,
      },
      {
        name: 'Tokenized Rails',
        editorial: `He says the "bankpocalypse" he warned about has arrived. The regional bank ETF (KRE) fell 12 days in a row, against a previous record of eight in its 20-year history, and in his Sunday video (Dec 20) he said "the bankpocalypse is now official." Banks have been hit by a wave of cyber attacks, customers of Principal Financial Group were locked out of their 401(k) accounts for days, and deposits are shifting from smaller banks to big ones. On Milk Road (Dec 16) he said banks relative to financial stocks were having their worst quarter since COVID, and that the encryption break "actually occurred in September," according to Dario Amodei's interview. On Unusual Bets (Dec 15) he argued the old financial system, built on what he called "spaghetti" code "over 150 years," cannot be upgraded the way newer blockchains can, and that hacks will push money "from less safe places into more safe places." He ended that interview saying tokenization is "the most important bridge built between the fiat system and the crypto world." On World Class Edge (Dec 17) he called tokenization "the most important macro change" finance has ever seen, because about two-thirds of the world's roughly $900 trillion of assets is illiquid, and on The Pomp Podcast (Dec 19): "As long as fiat assets are growing at the pace that they have, nobody needs tokenization," which he thinks is ending because of agent swarms.`,
        tickers: ['KRE'],
        curated: true,
      },
      {
        name: 'Monetary',
        editorial: `On Unusual Bets (Dec 15) he called the idea that Bitcoin could go to zero "insanity," called Bitcoin "the purest AI trade," and said "there's nothing left for Bitcoin to question once you have made it quantum proof." He thinks Satoshi's coins "should be left alone," and expects JPMorgan and Bitcoin to outperform regional banks as the market prices in the encryption risk. He called it "a tragic mistake" that more people own no Bitcoin or Ethereum. On Milk Road (Dec 16), with Ethereum backer William Mougayar, he said "you can print money. You cannot print security, safety, and trust," and set a line in the sand: once Bitcoin is back above $60,000, where it was before the NSA warning, and the Fed is done hiking, he would be "a very aggressive trader." He also said the latest Fed hike might be "the last one we're going to see, possibly ever." On NZ Everyday Investor (Dec 19) he said "I never bought into the debasement trade," because people move to Bitcoin only when they stop trusting the old system. On The Pomp Podcast (Dec 19) he said "banks are hacked every day. Bitcoin's never been hacked," expects one more Fed hike in January, and said Bitcoin "will start to rally when the dollar starts to turn down." In his Sunday video (Dec 20): "If the Fed never raises rates again, then Bitcoin will have bottomed."`,
        tickers: ['BTC'],
        curated: true,
      },
    ],
  },
  {
    name: 'Camillo',
    headline: 'INFORMATION EDGE, NOT VIBES',
    subtitle: 'Chris Camillo — social arbitrage; a supporting voice that can point to ideas but not change themes',
    asOf: 'wk of Dec 14 – Dec 20 · via Grok',
    active: true,
    themes: [
      {
        name: 'A quiet week on X',
        editorial: `He was quiet on X in the week of Dec 14-20: nine replies and one repost, with no original posts and no new stock-specific bullish calls. The stocks he named were Tesla, through its Optimus robot, and $GME, and neither was a bullish call. On GameStop (Dec 15) he wrote: "i don't follow $GME these days so probably nothing." He reposted the Dec 17 Dumb Money Live livestream, "What the Hell Do We Buy Now?" (1:42:44), which is his own show, not a guest appearance. No new full-length podcast or interview with him as a guest was found for the week.`,
        tickers: [],
        curated: true,
      },
      {
        name: 'Optimus: capacity is not readiness',
        editorial: `On Dec 14, replying to a follower who said the Dumb Money hosts were "calling bullshit" on Optimus ("No real production for 2 to 3 years!"), he wrote: "Production capacity and commercial readiness are two very different things. The same distinction was lost a year ago. Tesla is preparing to manufacture Optimus at scale once the platform is commercially viable. That doesn't mean it's anywhere near ready." It was a point about timing, not a stated position in Tesla.`,
        tickers: [],
        curated: true,
      },
      {
        name: 'Risk, leverage and surprises',
        editorial: `On Dec 16, replying to the "7x leverage guy" from the Words of Rizdom debate, he wrote: "Yahya is young, ambitious and willing to take big swings on his highest conviction ideas. it's easier to teach someone to temper risk than to develop the courage to take it." He added that he was hard on Yahya because he had made many of the same mistakes, and that "Yahya has a bright future ahead of him." The same day, replying to @SharesGem, he posted screenshots of two of his earlier posts. From Oct 30: "I love leverage but this is a dangerous market to overplay your hand on short term trades. Added aggressively to $AMZN last night while deleveraging everywhere else." From Nov 11: "took my position size way down when i reduced leverage this past month." Also on Dec 14, a follower wrote "we missed the social arb trade!!!" and he answered "can't catch them all". On Dec 16, replying to Howard Lindzon's post "The Nvidia Crash, not its chips will change markets forever," he wrote: "markets will always surprise us in ways we never see coming".`,
        tickers: ['AMZN'],
        curated: true,
      },
      {
        name: 'The frontier AI lead keeps changing hands',
        editorial: `On Dec 17, asked whether Amazon could lose big if Google's models outperform Anthropic, and whether it makes sense to own both Google and Amazon, he answered: "hard to predict but I suspect the lead will keep changing hands without any of the three major frontier labs pulling meaningfully ahead for long". He made no new Amazon call. He does not publish his portfolio; camillotracker.com, an unofficial community dashboard built from his public comments, Dumb Money Live and community signals, estimated as of Dec 21 Amazon about 73.2%, Robinhood about 8.2%, Bloom Energy about 4.1%, TransAlta about 4.1%, SK Telecom about 3.6%, AMD about 3.1%, Micron about 2.7% and Amer Sports about 1.0%. These are community tracker estimates, not his own figures.`,
        tickers: ['AMZN'],
        curated: true,
      },
    ],
  },
  {
    name: 'Hougan',
    headline: 'ADVISORS ARE BUYING FOR THE LONG TERM',
    subtitle: 'Matt Hougan — Bitwise CIO; a supporting written voice from the weekly CIO memo',
    asOf: 'December 17, 2026',
    active: true,
    sourceUrl: 'https://www.youtube.com/watch?v=MptkOlog86U',
    sourceLabel: 'Bitcoin ETFs: Why Financial Advisors Are Buying for the Long Term (Synopsis Web3 Summit)',
    themes: [
      {
        name: 'Advisors become the long-term buyers',
        editorial: `On the Synopsis Web3 Summit's Top Crypto Voices interview (Dec 17), he said the first users of spot crypto ETFs were mostly retail investors and hedge funds looking for short-term exposure, but over 2026 "financial advisors and RIAs become the dominant net buyer," helped by large platforms such as Wells Fargo, Morgan Stanley, Merrill Lynch and UBS letting their advisors allocate. He called the shift "exceptionally positive," because advisors invest for multiple years: the holdings move into "diamond hand exposures and people who will tend to buy dips and sell rallies," and "You're going to see volatility compress." Asked for the one signal he will watch most in 2027, he picked "net flows into ETFs specifically from wealth managers," since every crypto bull market has been driven by a new set of investors, and said he thinks the market is still on track for another major bull cycle. No new Bitwise CIO memo was published Dec 14-20; the latest is Dec 9.`,
        tickers: ['BTC'],
        curated: true,
      },
      {
        name: 'Tokenization works for liquid assets first',
        editorial: `He split tokenization into "liquid assets versus illiquid assets." Tokenized treasuries are up "something like 58%" year on year and tokenized equities "something like 600%," and tokenized commodities have grown too, while stablecoin assets have come down. Tokenizing illiquid things such as private loans, real estate or art "is still relatively limited," because "just bringing an illiquid asset on chain doesn't instantly improve its liquidity... the tokenization piece is just a wrapper." He expects institutions to take 12 to 18 months to adopt DeFi, staking and tokenized assets directly, because of career risk, reliability and user experience, and because consultants are only now learning to do due diligence on the space.`,
        tickers: [],
        curated: true,
      },
      {
        name: 'What investors may want in 2027',
        editorial: `For 2027 he expects "a real focus on revenue driven crypto assets," such as Hyperliquid, and on assets tied to the AI boom, such as Near or Venice's token. He personally thinks DeFi apps like Uniswap and Aave "will have a special role in 2027" because their businesses are growing and "undervalued by the market." Diversified index crypto ETFs are held back by a US tax issue, the K-1 form, but "the bigger one is demand," which he expects to grow as crypto moves into institutional hands. He thinks active management "could have an edge," especially in revenue-driven and DeFi tokens, but demand is a couple of years away, so it is "a good time to launch active funds" and "probably a bad time to raise assets into them." Clearer rules, he said, free managers for "increased creativity," such as adding momentum or option strategies, and packaging institutional strategies into simple products available to "my aunt and my uncle." He closed by urging investors to "stay disciplined" and "stay optimistic."`,
        tickers: [],
        curated: true,
      },
    ],
  },
]

export default VOICES
