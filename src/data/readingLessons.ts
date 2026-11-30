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
  "risk-per-trade": {
    title: "Risk Per Trade",
    paragraphs: [
      "Before you enter, decide how much of your account you are prepared to risk if the trade goes against you. Turn that amount into a number you understand. For illustration, choosing 2% of $5,000 in current equity gives a $100 risk allowance. The percentage is an example, not a rule that suits every account.",
      "Check your other open positions too. Several trades can add to the total exposure, especially when they respond to the same market move. Margin required to open a position is different from the amount you could lose.",
      "Recalculate as your equity changes. Leave room for costs and understand that actual losses can exceed the amount calculated from the stop price.",
    ],
  },
  "lot-size-risk-management": {
    title: "Lot Size (Risk Management)",
    paragraphs: [
      "Your risk allowance and stop distance work together to determine the position size. First, identify where the trade idea would fail within your plan. Then calculate the size using that distance and the instrument’s contract specifications. There is no single lot size that fits every account or setup.",
      "A wider stop requires a smaller position to keep the same planned monetary risk. Check the value of each price movement, your account currency and the trading costs before entering. If the potential loss exceeds your limit, lower the size or leave the trade alone.",
      "Recalculate when your account value changes. Keep the same process after a win or a loss instead of increasing exposure because you feel confident or want to recover quickly.",
    ],
  },
  "risk-to-reward": {
    title: "Risk-to-Reward Ratio",
    paragraphs: [
      "Risk-to-reward compares the loss you plan for with the profit you are targeting. Risking $100 to aim for $300 gives a 1:3 ratio: one unit of risk for three units of potential reward. The ratio describes the plan before costs; it does not tell you whether the target will be reached.",
      "Look at the entry, stop loss and take profit on the chart. The distance from entry to the stop is the planned risk distance. The distance from entry to the target is the potential reward distance. Position size converts those distances into money.",
      "Your results depend on how often the setup wins, the size of the actual wins and losses, and the costs. A larger target alone does not make a method profitable. Test the setup and keep the potential loss within your chosen limit.",
    ],
  },
  "managing-open-trades": {
    title: "Managing Open Trades",
    paragraphs: [
      "Floating profit is an unrealized gain while the position remains open. It changes with price and can decrease before you close. Plan how you will manage the position instead of making a new decision every time a candle moves.",
      "If your method allows stop adjustments, give each adjustment a clear reason. That could involve reviewing new structure under a rule you have already tested. Moving a stop farther away simply to avoid accepting a loss increases the exposure and changes the original plan.",
      "Use alerts or planned checks where they fit your approach. Moving a stop beyond entry aims to protect part of an open gain, but costs and execution can still affect the result. It does not make the position risk-free.",
    ],
  },
  "drawdown-loss-limits": {
    title: "Drawdown & Loss Limits",
    paragraphs: [
      "An open trade can move against your entry. Account drawdown describes a decline from a previous account-value peak, using a clearly stated measure such as equity. If equity falls from $5,000 to $4,500, the drawdown is $500, or 10% of that peak.",
      "Decide your daily or weekly loss limits before frustration starts influencing the next entry. Several small losses can add up, even when each trade follows the same per-trade rule. When a limit is reached, pause new entries and follow the management plan for any positions already open.",
      "Review your account value, position size and recent decisions. Avoid increasing exposure to force a recovery. Give yourself time to assess what happened before taking more risk.",
    ],
  },
  "discipline-overtrading": {
    title: "Discipline & Overtrading",
    paragraphs: [
      "A loss can make you want to enter again immediately. A win can make you feel ready to use a much bigger position. Recognize both reactions before they change your plan. The next setup still needs its own reason, exit conditions and risk calculation.",
      "Write down the conditions you need to trade and the limits that tell you when to stop. Fear of missing out and the need to recover a loss are reasons to pause and review your decision. They do not tell you whether the setup is valid.",
      "Take a break when stress is affecting the process. Review whether you followed the plan, including after a winning trade. A planned trade can lose, and a trade that broke your rules can still win. Keep records so you can tell the difference.",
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
