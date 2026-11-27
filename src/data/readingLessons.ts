import "server-only";

import type { ReadingLessonId } from "../lesson-types";

type ReadingLesson = { title: string; paragraphs: string[] };

// Served only through the authorized lesson API, like every other lesson.
export const readingLessons: Record<ReadingLessonId, ReadingLesson> = {
  "forex-vs-stocks": {
    title: "Forex vs. Stocks",
    paragraphs: [
      "When you trade forex, you trade one currency against another, such as EUR/USD. You are trading changes in their relative value. When you buy a company’s stock, you own a share of that company. A stock CFD is a different product: it gives you exposure to price changes without ownership of the underlying shares.",
      "Forex generally operates around the clock during the trading week. Stocks follow their exchange’s trading hours, although some brokers offer extended trading. You can use technical and fundamental analysis in both markets. Trading costs depend on the product and broker and may include spreads, commissions, financing, or other fees.",
    ],
  },
  "trading-sessions": {
    title: "Trading Sessions",
    paragraphs: [
      "Forex activity moves across financial centers throughout the trading week, commonly grouped into Sydney, Tokyo, London, and New York sessions. These sessions overlap as one region’s business day continues and another begins. You can use them to understand when participation in the market may change.",
      "The London–New York overlap often brings increased activity, particularly in heavily traded currency pairs. Asian-session activity can be more relevant to currencies such as the yen and Australian dollar. Conditions vary by instrument, holidays, and economic announcements; an active session does not guarantee a clear trend.",
      "Check session hours in your own timezone and account for daylight-saving changes. Your broker’s trading hours may also include maintenance breaks, especially for products such as gold.",
    ],
  },
  "lot-size-risk-management": {
    title: "Lot Size (Risk Management)",
    paragraphs: [
      "Choose your lot size by considering how much you plan to risk and the distance between your entry and stop loss. There is no single lot size that suits every account or trade. For the same instrument and account currency, a wider stop requires a smaller position to keep the planned monetary risk unchanged.",
      "Before entering, calculate the potential loss using the instrument’s contract size and price movement. Include trading costs and allow for slippage, because a stop loss does not guarantee an exact exit price. Margin required to open a position is not the same as the amount you could lose.",
      "If the potential loss exceeds your risk limit, reduce the position size or skip the trade. Recalculate as your account equity changes, and practise checking position sizes on a demo account before using real funds.",
    ],
  },
};
