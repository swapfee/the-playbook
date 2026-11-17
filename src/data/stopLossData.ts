import "server-only";
import type { CandlestickData, UTCTimestamp } from "lightweight-charts";

const START_TIME = 1751328000;
const FOUR_HOURS = 14400;

export const STOP_LOSS_ENTRY_INDEX = 7;
export const STOP_LOSS_ENTRY = 4000;
export const STOP_LOSS_PRICE = 4010;

const closes = [
  3996, 3998, 3997, 3999.5, 4001, 3999.5, 4000.8, 4000, 3998.5, 3996.8, 3995, 3996.2, 3994.8,
  3996.5, 3998.2, 3997.4, 3999, 4001.2, 4000.4, 4002.5, 4004, 4003, 4005.2, 4006.5, 4005.6, 4007.1,
  4008.3, 4007.6, 4009, 4010,
];

const HIGH_WICKS = [0.7, 1.0, 0.5, 0.9, 0.6, 1.1];
const LOW_WICKS = [0.8, 0.5, 1.0, 0.6, 1.2, 0.7];

export const STOP_LOSS_DATA: CandlestickData<UTCTimestamp>[] = closes.map((close, index) => {
  const open = index === 0 ? 3994 : closes[index - 1];
  const final = index === closes.length - 1;
  return {
    time: (START_TIME + index * FOUR_HOURS) as UTCTimestamp,
    open,
    high: final ? STOP_LOSS_PRICE : Math.max(open, close) + HIGH_WICKS[index % HIGH_WICKS.length],
    low: final
      ? Math.min(open, close) - 0.5
      : Math.min(open, close) - LOW_WICKS[index % LOW_WICKS.length],
    close,
  };
});
