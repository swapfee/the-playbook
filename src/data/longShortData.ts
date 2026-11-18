import "server-only";
import type { CandlestickData, UTCTimestamp } from "lightweight-charts";

export interface DirectionTradeDataset {
  data: CandlestickData<UTCTimestamp>[];
  entry: number;
  stopLoss: number;
  takeProfit: number;
  entryIndex: number;
  takeProfitIndex: number;
  entryLabel: "Buy Entry" | "Sell Entry";
}

const START_TIME = 1746057600;
const FOUR_HOURS = 14400;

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

function findTakeProfitIndex(
  seeds: OhlcSeed[],
  fromIndex: number,
  takeProfit: number,
  side: "long" | "short",
): number {
  for (let i = fromIndex; i < seeds.length; i += 1) {
    if (side === "long" && seeds[i].high >= takeProfit) return i;
    if (side === "short" && seeds[i].low <= takeProfit) return i;
  }
  return seeds.length - 1;
}

/** Deterministic bar builder — same output every run */
function buildBar(
  prevClose: number,
  closeTarget: number,
  wickBias: { up: number; down: number },
): OhlcSeed {
  const open = Math.round((prevClose + (closeTarget - prevClose) * 0.22) * 100) / 100;
  const close = Math.round(closeTarget * 100) / 100;
  const coreHigh = Math.max(open, close);
  const coreLow = Math.min(open, close);
  const high = Math.round((coreHigh + wickBias.up) * 100) / 100;
  const low = Math.round((coreLow - wickBias.down) * 100) / 100;
  return {
    open,
    high: Math.max(high, open, close),
    low: Math.min(low, open, close),
    close,
  };
}

function buildLongSeeds(): OhlcSeed[] {
  const closeTargets = [
    3986.4, 3987.1, 3988.8, 3987.6, 3989.5, 3991.2, 3990.4, 3992.1, 3993.8, 3992.5, 3994.6, 3996.2,
    3997.8, 3996.1, 3998.4, 3999.6, 3998.2, 4000.1, 3999.0, 3997.4, 3995.8, 3994.2, 3993.5, 3992.8,
    3994.6, 3996.4, 3998.2, 3999.5, 3998.8, 4000.6, 4001.4, 3999.8, 4000.4, 4002.8, 4005.6, 4004.2,
    4007.4, 4010.2, 4008.6, 4012.4, 4014.8, 4013.2, 4016.6, 4015.0, 4013.4, 4011.8, 4010.6, 4009.2,
    4012.8, 4015.4, 4018.6, 4017.0, 4020.8, 4023.2, 4021.4, 4024.6, 4023.0, 4020.6, 4018.8, 4017.4,
    4020.2, 4023.6, 4026.4, 4025.0, 4028.2, 4030.6, 4029.0, 4032.4, 4031.8, 4030.2, 4030.8,
  ];
  const wicks = [
    [0.6, 0.5],
    [0.4, 0.7],
    [0.8, 0.4],
    [0.5, 0.6],
    [0.7, 0.5],
    [0.9, 0.4],
    [0.4, 0.8],
    [0.6, 0.5],
    [1.1, 0.4],
    [0.5, 0.7],
    [0.8, 0.5],
    [0.6, 0.9],
    [0.9, 0.5],
    [0.4, 0.8],
    [0.7, 0.6],
    [1.0, 0.4],
    [0.5, 0.7],
    [0.8, 0.5],
    [0.6, 0.6],
    [0.5, 0.9],
    [0.7, 0.8],
    [0.6, 0.7],
    [0.5, 0.6],
    [0.4, 0.8],
    [0.8, 0.5],
    [0.7, 0.6],
    [0.9, 0.4],
    [0.6, 0.7],
    [0.5, 0.5],
    [0.4, 0.6],
    [0.7, 0.5],
    [0.6, 0.8],
    [0.5, 0.6],
    [0.8, 0.9],
    [1.2, 0.6],
    [1.4, 0.5],
    [0.6, 1.0],
    [1.1, 0.5],
    [1.3, 0.4],
    [0.7, 0.9],
    [1.2, 0.5],
    [1.0, 0.6],
    [0.8, 1.1],
    [0.6, 0.8],
    [0.9, 0.7],
    [0.5, 1.0],
    [0.8, 0.9],
    [0.6, 0.7],
    [0.5, 0.8],
    [1.0, 0.6],
    [0.9, 0.5],
    [1.2, 0.4],
    [0.7, 0.8],
    [1.1, 0.5],
    [0.8, 0.7],
    [0.6, 0.9],
    [1.0, 0.5],
    [0.7, 1.0],
    [0.8, 0.9],
    [0.6, 0.8],
    [0.9, 0.6],
    [1.1, 0.5],
    [0.8, 0.7],
    [1.2, 0.4],
    [0.9, 0.6],
    [1.3, 0.5],
    [1.0, 0.4],
    [0.8, 0.6],
    [1.1, 0.5],
  ];
  const seeds: OhlcSeed[] = [];
  let prev = 3986.0;
  for (let i = 0; i < closeTargets.length; i += 1) {
    const w = wicks[i] ?? [0.6, 0.6];
    const bar = buildBar(prev, closeTargets[i], { up: w[0], down: w[1] });
    seeds.push(bar);
    prev = bar.close;
  }
  return seeds;
}

/** Bearish structure: LH/LL swings, sell entry through 4,000, TP 3,970 untouched stop 4,010 */
const SHORT_OHLC: OhlcSeed[] = [
  { open: 4008.4, high: 4010.2, low: 4007.1, close: 4009.6 },
  { open: 4009.6, high: 4011.4, low: 4008.5, close: 4010.8 },
  { open: 4010.8, high: 4012.6, low: 4009.9, close: 4012.1 },
  { open: 4012.1, high: 4014.0, low: 4011.2, close: 4013.4 },
  { open: 4013.4, high: 4014.4, low: 4010.8, close: 4011.6 },
  { open: 4011.6, high: 4012.2, low: 4008.9, close: 4009.4 },
  { open: 4009.4, high: 4010.1, low: 4006.8, close: 4007.2 },
  { open: 4007.2, high: 4007.8, low: 4004.9, close: 4005.6 },
  { open: 4005.6, high: 4006.2, low: 4003.4, close: 4004.0 },
  { open: 4004.0, high: 4004.8, low: 4001.3, close: 4002.4 },
  { open: 4002.4, high: 4003.2, low: 4001.8, close: 4002.2 },
  { open: 4002.2, high: 4004.0, low: 4001.9, close: 4003.5 },
  { open: 4003.5, high: 4005.8, low: 4003.0, close: 4005.2 },
  { open: 4005.2, high: 4007.6, low: 4004.8, close: 4007.0 },
  { open: 4007.0, high: 4008.7, low: 4006.2, close: 4008.1 },
  { open: 4008.1, high: 4008.4, low: 4005.6, close: 4006.0 },
  { open: 4006.0, high: 4006.4, low: 4003.2, close: 4003.9 },
  { open: 4003.9, high: 4004.3, low: 4000.8, close: 4001.5 },
  { open: 4001.5, high: 4002.0, low: 3998.4, close: 3999.1 },
  { open: 3999.1, high: 3999.8, low: 3995.4, close: 3996.2 },
  { open: 3996.2, high: 3997.6, low: 3995.8, close: 3997.0 },
  { open: 3997.0, high: 3999.4, low: 3996.6, close: 3998.8 },
  { open: 3998.8, high: 4001.6, low: 3998.2, close: 4000.9 },
  { open: 4000.9, high: 4004.9, low: 4000.4, close: 4003.7 },
  { open: 4003.7, high: 4004.1, low: 4001.6, close: 4002.0 },
  { open: 4002.0, high: 4002.4, low: 3999.2, close: 3999.8 },
  { open: 3999.8, high: 4000.2, low: 3997.0, close: 3997.6 },
  { open: 3997.6, high: 3998.0, low: 3995.2, close: 3995.8 },
  { open: 3995.8, high: 3996.4, low: 3994.0, close: 3994.8 },
  { open: 3994.8, high: 3996.8, low: 3994.2, close: 3996.4 },
  { open: 3996.4, high: 3998.6, low: 3995.8, close: 3998.0 },
  { open: 3998.0, high: 3999.4, low: 3996.1, close: 3996.8 },
  { open: 3996.8, high: 3998.4, low: 3995.4, close: 3996.0 },
  { open: 3996.0, high: 3997.8, low: 3994.2, close: 3995.0 },
  { open: 3995.0, high: 3997.2, low: 3993.8, close: 3996.4 },
  { open: 3996.4, high: 3997.6, low: 3993.2, close: 3994.1 },
  { open: 3994.1, high: 4001.2, low: 3993.6, close: 3999.2 },
  { open: 3999.2, high: 3999.6, low: 3995.8, close: 3996.4 },
  { open: 3996.4, high: 3996.8, low: 3992.6, close: 3993.2 },
  { open: 3993.2, high: 3993.8, low: 3989.4, close: 3990.2 },
  { open: 3990.2, high: 3991.0, low: 3987.5, close: 3988.4 },
  { open: 3988.4, high: 3989.2, low: 3987.8, close: 3988.8 },
  { open: 3988.8, high: 3992.8, low: 3988.2, close: 3992.0 },
  { open: 3992.0, high: 3995.8, low: 3991.6, close: 3995.2 },
  { open: 3995.2, high: 3998.9, low: 3994.8, close: 3997.6 },
  { open: 3997.6, high: 3998.0, low: 3993.4, close: 3994.2 },
  { open: 3994.2, high: 3994.6, low: 3990.4, close: 3991.2 },
  { open: 3991.2, high: 3991.6, low: 3987.2, close: 3988.0 },
  { open: 3988.0, high: 3988.4, low: 3983.6, close: 3984.4 },
  { open: 3984.4, high: 3984.8, low: 3977.2, close: 3978.0 },
  { open: 3978.0, high: 3982.2, low: 3977.6, close: 3981.6 },
  { open: 3981.6, high: 3986.4, low: 3981.0, close: 3985.8 },
  { open: 3985.8, high: 3989.1, low: 3985.2, close: 3987.4 },
  { open: 3987.4, high: 3987.8, low: 3983.6, close: 3984.4 },
  { open: 3984.4, high: 3984.8, low: 3980.4, close: 3981.2 },
  { open: 3981.2, high: 3981.6, low: 3977.0, close: 3977.8 },
  { open: 3977.8, high: 3978.2, low: 3973.6, close: 3974.4 },
  { open: 3974.4, high: 3974.8, low: 3971.0, close: 3971.8 },
  { open: 3971.8, high: 3972.4, low: 3968.0, close: 3969.2 },
  { open: 3969.2, high: 3971.0, low: 3967.2, close: 3970.4 },
  { open: 3970.4, high: 3971.2, low: 3969.4, close: 3970.6 },
  { open: 3970.6, high: 3971.4, low: 3969.8, close: 3970.2 },
];

function buildShortSeeds(): OhlcSeed[] {
  return SHORT_OHLC;
}

const LONG_SEEDS = buildLongSeeds();
const SHORT_SEEDS = buildShortSeeds();

const LONG_ENTRY_INDEX = 32;
const SHORT_ENTRY_INDEX = 37;

const LONG_TP = 4030;
const LONG_SL = 3990;
const LONG_ENTRY = 4000;

const SHORT_TP = 3970;
const SHORT_SL = 4010;
const SHORT_ENTRY = 4000;

export const LONG_BUY_DATASET: DirectionTradeDataset = {
  data: toSeries(LONG_SEEDS),
  entry: LONG_ENTRY,
  stopLoss: LONG_SL,
  takeProfit: LONG_TP,
  entryIndex: LONG_ENTRY_INDEX,
  takeProfitIndex: findTakeProfitIndex(LONG_SEEDS, LONG_ENTRY_INDEX, LONG_TP, "long"),
  entryLabel: "Buy Entry",
};

export const SHORT_SELL_DATASET: DirectionTradeDataset = {
  data: toSeries(SHORT_SEEDS),
  entry: SHORT_ENTRY,
  stopLoss: SHORT_SL,
  takeProfit: SHORT_TP,
  entryIndex: SHORT_ENTRY_INDEX,
  takeProfitIndex: findTakeProfitIndex(SHORT_SEEDS, SHORT_ENTRY_INDEX, SHORT_TP, "short"),
  entryLabel: "Sell Entry",
};
