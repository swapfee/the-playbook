import "server-only";
import type { CandlestickData, UTCTimestamp } from "lightweight-charts";

const START_TIME = 1752019200;
const FOUR_HOURS = 14400;

export const TAKE_PROFIT_ENTRY = 4000;
export const TAKE_PROFIT_STOP = 4010;
export const TAKE_PROFIT_TARGET = 3980;

type OhlcSeed = { open: number; high: number; low: number; close: number };

function toSeries(seeds: OhlcSeed[]): CandlestickData<UTCTimestamp>[] {
  return seeds.map((bar, index) => ({
    time: (START_TIME + index * FOUR_HOURS) as UTCTimestamp,
    open: bar.open,
    high: bar.high,
    low: bar.low,
    close: bar.close,
  }));
}

function findTakeProfitIndex(seeds: OhlcSeed[], fromIndex: number, takeProfit: number): number {
  for (let i = fromIndex; i < seeds.length; i += 1) {
    if (seeds[i].low <= takeProfit) return i;
  }
  return seeds.length - 1;
}

/**
 * Bearish GOLD structure — LH/LL swings, short from 4,000, TP 3,980, stop 4,010 never touched.
 * Anchors: 4014 → 4002 → 4008 → 3996 → 4004 → through entry → 3988 → 3998 → 3978 → 3980 target.
 */
const TAKE_PROFIT_OHLC: OhlcSeed[] = [
  { open: 4009.2, high: 4011.0, low: 4008.4, close: 4010.4 },
  { open: 4010.4, high: 4012.6, low: 4009.8, close: 4012.1 },
  { open: 4012.1, high: 4014.4, low: 4011.6, close: 4013.8 },
  { open: 4013.8, high: 4014.6, low: 4011.2, close: 4011.8 },
  { open: 4011.8, high: 4012.4, low: 4009.0, close: 4009.6 },
  { open: 4009.6, high: 4010.2, low: 4007.1, close: 4007.8 },
  { open: 4007.8, high: 4008.6, low: 4005.4, close: 4006.2 },
  { open: 4006.2, high: 4006.8, low: 4003.6, close: 4004.4 },
  { open: 4004.4, high: 4005.0, low: 4001.8, close: 4002.4 },
  { open: 4002.4, high: 4003.6, low: 4001.6, close: 4002.1 },
  { open: 4002.1, high: 4004.8, low: 4001.9, close: 4004.2 },
  { open: 4004.2, high: 4006.4, low: 4003.8, close: 4005.8 },
  { open: 4005.8, high: 4008.9, low: 4005.2, close: 4008.2 },
  { open: 4008.2, high: 4008.8, low: 4006.4, close: 4007.0 },
  { open: 4007.0, high: 4007.6, low: 4004.8, close: 4005.4 },
  { open: 4005.4, high: 4006.0, low: 4002.6, close: 4003.2 },
  { open: 4003.2, high: 4003.8, low: 4000.4, close: 4001.0 },
  { open: 4001.0, high: 4001.6, low: 3997.2, close: 3997.8 },
  { open: 3997.8, high: 3998.4, low: 3995.6, close: 3996.2 },
  { open: 3996.2, high: 3997.8, low: 3995.8, close: 3997.0 },
  { open: 3997.0, high: 3999.6, low: 3996.6, close: 3999.2 },
  { open: 3999.2, high: 4002.4, low: 3998.8, close: 4001.6 },
  { open: 4001.6, high: 4004.8, low: 4001.2, close: 4004.0 },
  { open: 4004.0, high: 4004.6, low: 4001.8, close: 4002.6 },
  { open: 4002.6, high: 4003.2, low: 3999.4, close: 4000.0 },
  { open: 4000.0, high: 4000.6, low: 3997.6, close: 3998.4 },
  { open: 3998.4, high: 3999.0, low: 3996.2, close: 3996.8 },
  { open: 3996.8, high: 3997.4, low: 3994.0, close: 3994.8 },
  { open: 3996.0, high: 3996.6, low: 3993.4, close: 3994.2 },
  { open: 3994.2, high: 3994.8, low: 3991.6, close: 3992.4 },
  { open: 3992.4, high: 3993.0, low: 3989.8, close: 3990.6 },
  { open: 3990.6, high: 3991.2, low: 3987.4, close: 3988.0 },
  { open: 3988.0, high: 3990.2, low: 3987.6, close: 3989.4 },
  { open: 3989.4, high: 3992.6, low: 3989.0, close: 3992.0 },
  { open: 3992.0, high: 3995.4, low: 3991.6, close: 3994.6 },
  { open: 3994.6, high: 3999.2, low: 3994.2, close: 3998.0 },
  { open: 3998.0, high: 3998.6, low: 3995.8, close: 3996.4 },
  { open: 3996.4, high: 3997.0, low: 3993.6, close: 3994.2 },
  { open: 3994.2, high: 3994.8, low: 3991.4, close: 3992.0 },
  { open: 3992.0, high: 3992.6, low: 3989.2, close: 3990.0 },
  { open: 3990.0, high: 3990.6, low: 3987.8, close: 3988.4 },
  { open: 3988.4, high: 3989.0, low: 3985.6, close: 3986.2 },
  { open: 3986.2, high: 3986.8, low: 3983.4, close: 3984.0 },
  { open: 3984.0, high: 3984.6, low: 3981.2, close: 3981.8 },
  { open: 3981.8, high: 3982.4, low: 3978.6, close: 3979.2 },
  { open: 3979.2, high: 3979.8, low: 3977.4, close: 3978.0 },
  { open: 3978.0, high: 3979.4, low: 3979.0, close: 3979.6 },
  { open: 3979.6, high: 3980.2, low: 3978.8, close: 3979.2 },
  { open: 3979.2, high: 3979.8, low: 3977.6, close: 3978.4 },
];

/** Sell entry at 4,000 on the breakdown bar (close at entry after rally from 4,004). */
export const TAKE_PROFIT_ENTRY_INDEX = 24;

export const TAKE_PROFIT_DATA = toSeries(TAKE_PROFIT_OHLC);

export const TAKE_PROFIT_TP_INDEX = findTakeProfitIndex(
  TAKE_PROFIT_OHLC,
  TAKE_PROFIT_ENTRY_INDEX,
  TAKE_PROFIT_TARGET,
);
