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
      "Before you enter a trade, decide the most you are willing to lose on it, in dollars. Many traders set this as a percentage of current account equity, so the amount adjusts as the account grows or shrinks. There is no percentage that suits everyone; choose one you could accept losing several times in a row.",
      "For example, 2% of $5,000 is $100. Your planned risk is the distance from entry to stop loss multiplied by your position size. It is not the margin your broker holds to keep the trade open, and a gap or slippage can make the actual loss larger than planned.",
      "Count your risk across every open trade. Two trades that each risk $100 put $200, or 4% of a $5,000 account, at risk at the same time, especially if both react to the same news or move together.",
    ],
  },
  "lot-size-risk-management": {
    title: "Lot Size (Risk Management)",
    paragraphs: [
      "Before choosing your lot size, decide how much you are prepared to lose if the trade goes against you. Use that amount and the distance between your entry and stop loss to calculate your position size. There is no single lot size that fits every account or setup.",
      "Position size equals your planned risk divided by the stop distance multiplied by the value of each price unit. In this example, 1.00 lot of gold is 100 ounces. A $10 stop with $100 of planned risk gives $100 ÷ ($10 × 100) = 0.10 lot. A $20 stop for the same $100 gives 0.05 lot, so a wider stop requires a smaller position to keep the same planned risk.",
      "Contract sizes and tick values differ by instrument and broker, so check the contract specifications before you calculate. If the position you need is smaller than the broker’s minimum lot, or the loss would be more than you planned, reduce the size or skip the trade. Trading costs and slippage can make the actual loss larger.",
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
  "managing-open-trades": {
    title: "Managing Open Trades",
    paragraphs: [
      "While a trade is open, its profit or loss floats with price. Floating profit is not yours until you close the trade, and it can shrink or turn into a loss. Equity shows your balance plus that floating result: with $2,000 and a trade down $77, equity is $1,923, although the balance still shows $2,000 until you close.",
      "Decide your exits before you enter: where the stop loss goes, where the target goes, and what would make you close early. If your plan includes trailing a stop behind market structure, define that rule beforehand. Moving a stop closer can reduce what you can lose, but price can still gap or slip past it.",
      "Do not widen a stop loss because you cannot accept the loss, and do not remove it. That raises your risk beyond what you sized for. Watching every tick and closing out of nerves can also change your risk-to-reward without any new information. If you close early, record why.",
    ],
  },
  "drawdown-loss-limits": {
    title: "Drawdown & Loss Limits",
    paragraphs: [
      "A trade can move against you while it is open, but drawdown is a measure of your account: how far equity has fallen from its previous peak. If equity drops from $5,000 to $4,500, you are $500 below the peak, a 10% drawdown.",
      "Recovering takes a larger gain than the loss. From $4,500 you need about 11.1% to get back to $5,000, and a 50% loss needs a 100% gain. Small risk per trade slows a drawdown, but several losses in a row still accumulate.",
      "Set loss limits before you trade, for the day and for the week, in dollars or as a percentage of equity. Choose limits that fit your account and plan. When you reach one, stop opening new trades, review what happened, and recalculate your size on your current equity. A limit does not close trades that are already open, so those still need their stops.",
    ],
  },
  "discipline-overtrading": {
    title: "Discipline & Overtrading",
    paragraphs: [
      "Many large losses come from decisions rather than the chart. Revenge trading is entering again just to win back a loss. FOMO is entering because price moved without you. Raising your lot size after a win or a loss, or taking lower-quality setups to feel active, increases risk for emotional reasons.",
      "More trades do not mean more opportunity. Each one adds exposure and costs, and several open at once can stop you from taking a better setup later. Wait for the setup in your plan, risk the amount you decided, and accept that some days have no trade.",
      "A loss is not automatically a mistake. If you followed your plan, review it and move on. If you broke your rules, write down which one and what triggered it. After a loss or an urge to chase, step away from the screen before your next entry. A demo account lets you rehearse the process, but real money feels different.",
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
