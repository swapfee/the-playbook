import "server-only";

import type { LessonDescriptionBlock, LessonId } from "./lesson-types";

// Edit lesson descriptions here. They are served only through the authorized lesson API,
// and the section under a video stays hidden while a lesson's list is empty.
//
// Each lesson takes a list of blocks, in display order:
//   { type: "paragraph", text: "One short paragraph." }
//   { type: "list", items: ["First bullet", "Second bullet"] }
export const lessonDescriptions: Partial<Record<LessonId, LessonDescriptionBlock[]>> = {
  "support-resistance": [
    {
      type: "paragraph",
      text: "Identify support and resistance by marking areas price has repeatedly revisited. You learn to recognize support as a potential floor and resistance as a potential ceiling, using swing highs, swing lows, and price reactions to understand these areas within market structure.",
    },
    {
      type: "paragraph",
      text: "Follow a chart example where price breaks below support, retests it as resistance, and continues lower. The focus is on identifying levels on higher timeframes and connecting them with market direction, breakouts, and retests.",
    },
  ],
  "breakout-retest": [
    {
      type: "paragraph",
      text: "Recognize breakouts that continue an existing trend or signal a possible change in market direction. You follow chart examples of price breaking a level, retracing to retest it, and developing higher highs and higher lows or lower lows and lower highs.",
    },
    {
      type: "paragraph",
      text: "Compare these examples with false breakouts that return to consolidation. See how support and resistance can exchange roles, and why a break alone does not guarantee that price will continue.",
    },
  ],
  "continuation-execution": [
{
type: "paragraph",
text: "Connect higher-timeframe market direction with potential entries on a lower timeframe. You move from a four-hour lower high to the 15-minute chart to examine bearish signals around resistance, including a head-and-shoulders formation, an evening-star example, and candle closes below nearby lows.",
},
{
type: "paragraph",
text: "Follow potential entry setups around a neckline retest and a break of local support, with four-hour lows used as downside targets. The examples bring market structure, key levels, and lower-timeframe price action together when assessing a possible continuation.",
},
],
  backtesting: [
    {
      type: "paragraph",
      text: "Backtesting means applying a defined setup to historical price data. Write down your entry, stop-loss and target rules first, then record every qualifying setup, including the losses.",
    },
    {
      type: "paragraph",
      text: "Keep a journal of each trade's entry, stop, target, risk and result, and review a series of trades rather than one. Historical results help you evaluate a process; they do not guarantee future performance.",
    },
  ],
};
