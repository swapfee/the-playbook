import "server-only";

import type { ReadingLessonId } from "../lesson-types";

type ReadingLesson = { title: string; paragraphs: string[] };

// Served only through the authorized lesson API, like every other lesson.
export const readingLessons: Record<ReadingLessonId, ReadingLesson> = {
  "forex-vs-stocks": {
    title: "Forex vs. Stocks",
    paragraphs: [
      "When you trade forex, you trade one currency against another, such as EUR/USD, so you are trading changes in their relative value. You can buy one pair and sell another, depending on the move you expect. When you buy a company’s stock, you own a share of that company. A stock CFD is different: it gives you exposure to price changes without owning the underlying shares.",
      "Forex generally runs around the clock during the trading week, while stocks follow their exchange’s trading hours, although some brokers offer extended trading. Forex traders tend to lean more on technical analysis and stock traders on fundamentals, but you can use both in either market. Trading costs depend on the product and broker and may include spreads, commissions, financing, or other fees.",
    ],
  },
  "trading-sessions": {
    title: "Trading Sessions",
    paragraphs: [
      "Forex trades around the clock during the week, and activity moves across financial centers as one region’s business day ends and another begins. The sessions are commonly grouped into Sydney, Tokyo, London, and New York, and they overlap. Knowing them helps you see when participation in the market is likely to change.",
      "The London–New York overlap often brings more activity, particularly in heavily traded currency pairs. Asian-session activity can be more relevant to currencies such as the yen and Australian dollar, and liquidity there can be thinner. Much of the major U.S. economic news is released in the morning, New York time, though some events, such as the FOMC announcement, come later in the day. Conditions vary by instrument, holidays, and announcements; an active session does not guarantee a clear trend.",
      "Check session hours in your own timezone and account for daylight-saving changes. Your broker’s trading hours may also include maintenance breaks, especially for products such as gold.",
    ],
  },
  "lot-size-risk-management": {
    title: "Lot Size (Risk Management)",
    paragraphs: [
      "Before choosing your lot size, decide how much you are prepared to lose if the trade goes against you. Use that amount and the distance between your entry and stop loss to calculate your position size. There is no single lot size that fits every account or setup.",
      "If the potential loss exceeds your risk limit, lower your lot size or skip the trade. A wider stop requires a smaller position to keep the same planned risk. Check the instrument’s contract specifications and trading costs, and remember that slippage can increase the actual loss.",
      "Recalculate your position size as your account balance changes. Avoid increasing it just to recover losses or grow the account quickly. Practise sizing trades on a demo account until you understand the potential loss before entering.",
    ],
  },
};
