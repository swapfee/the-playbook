import "server-only";

import type { ReadingLessonId } from "../lesson-types";

type ReadingLesson = { title: string; paragraphs: string[] };

// Served only through the authorized lesson API, like every other lesson.
export const readingLessons: Record<ReadingLessonId, ReadingLesson> = {
  "forex-vs-stocks": {
    title: "Forex vs. Stocks",
    paragraphs: [
      "When you trade forex, you trade one currency against another, such as EUR/USD, so you are trading changes in their relative value. You can buy one pair and sell another, depending on the move you expect. When you buy a company’s stock, you own a share of that company. A stock CFD is different: it gives you exposure to price changes without owning the underlying shares.",
      "Forex generally runs around the clock during the trading week, while stocks follow their exchange’s trading hours, although some brokers offer extended trading. Both technical and fundamental analysis can be used in either market. Trading costs depend on the product and broker and may include spreads, commissions, financing, or other fees.",
    ],
  },
  "trading-sessions": {
    title: "Trading Sessions",
    paragraphs: [
      "Forex trades around the clock during the week, and activity moves across financial centers as one region’s business day ends and another begins. The sessions are commonly grouped into Sydney, Tokyo, London, and New York, and they overlap. Knowing them helps you see when participation in the market is likely to change.",
      "The London–New York overlap often brings more activity, particularly in heavily traded currency pairs. Asian-session activity can be more relevant to currencies such as the yen and Australian dollar, and liquidity there can be thinner. Much of the major U.S. economic news is released in the morning, New York time, though some events, such as the FOMC announcement, come later in the day. Conditions vary by instrument, holidays, and announcements; an active session does not guarantee a clear trend.",
      "Choose a session that fits your schedule, energy and the pairs you follow. It is okay not to trade London. Check the hours in your own timezone, including daylight-saving changes and any broker maintenance breaks. If you change sessions, practise on a demo account first and keep the same risk rules instead of increasing your size to force an opportunity.",
    ],
  },
  "lot-size-risk-management": {
    title: "Lot Size (Risk Management)",
    paragraphs: [
      "Before choosing your lot size, decide how much you are prepared to lose if the trade goes against you. Use that amount and the distance between your entry and stop loss to calculate your position size. There is no single lot size that fits every account or setup.",
      "If the potential loss exceeds your risk limit, lower your lot size or skip the trade. A wider stop requires a smaller position to keep the same planned risk. Check the instrument’s contract specifications and trading costs, and remember that slippage can increase the actual loss.",
      "Recalculate your position size as your account value changes. Avoid increasing it because you just won, lost, or want to recover quickly. Set limits for both each trade and the trading day; several small losses can still add up. If you reach your limit or start chasing entries, stop and review. Practise the process on a demo account.",
    ],
  },
  "risk-to-reward": {
    title: "Risk-to-Reward Ratio",
    paragraphs: [
      "Risk-to-reward compares your planned loss with your potential profit. If you plan to risk $100 to make $300, the ratio is 1:3: one unit of risk for three units of potential reward. This describes the plan before costs, not a guaranteed outcome.",
      "For a simple illustration, assume every loss is $100 and every win reaches the full $300 target. Across ten trades, three wins total $900 and seven losses total $700, leaving $200 before costs. This shows why the size of your wins and losses matters alongside how often you win.",
      "A larger target can be harder to reach, and actual exits can differ from the plan. Review the results of your setup instead of assuming a particular ratio will make it profitable. Choose your position size separately so the potential loss fits your risk limit.",
    ],
  },
  "psychological-levels": {
    title: "Psychological Levels",
    paragraphs: [
      "Psychological levels are round prices that are easy to notice and remember, such as 4,000 on gold. Traders may watch these areas, but a round number alone does not establish support or resistance.",
      "Check whether price has reacted near the area before and how it fits the broader trend. Confluence means different observations support the same idea—for example, a round price close to a previous swing high. Those observations provide context when assessing a setup.",
      "Treat the level as an area rather than expecting a reaction at an exact number. Price can pause, reverse, or move straight through it. Watch the candle closes and keep a clear plan for being wrong instead of forcing the chart to match your expectation.",
    ],
  },
  backtesting: {
    title: "Backtesting & Trade Journal",
    paragraphs: [
      "Backtesting means applying a defined trading setup to historical price data. Write down the entry, stop-loss and target rules before you start. Move through the chart without using future candles to make a decision, and record every qualifying setup, including the losses.",
      "Keep a journal with the instrument, date, session, timeframe, entry, stop, target, position size, planned risk, costs and result. Save a chart image and a short explanation of the decision. In demo or live trading, also note whether you followed your rules or reacted to fear, impatience or a recent win or loss.",
      "Review a series of trades rather than judging the method by one result. Compare wins, losses, trading costs and losing streaks. If you change the rules, record the change and test them on a different period too. Historical and demo results help you evaluate a process; they do not guarantee future performance.",
    ],
  },
};
