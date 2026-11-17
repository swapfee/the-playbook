import "server-only";
import type { CandlestickData, UTCTimestamp } from "lightweight-charts";

const START_TIME = 1752883200;
const FOUR_HOURS = 14400;

export const REFERENCE_HIGHER_LOW = 3990;

type OhlcSeed = { open: number; high: number; low: number; close: number };

export type StructureExampleMode = "retracement" | "reversal";

export interface StructureExampleDataset {
  data: CandlestickData<UTCTimestamp>[];
  referenceHigherLow: number;
  highlightStartIndex: number;
  highlightEndIndex: number;
  caption: string;
  ariaSummary: string;
  scalePadding: { min: number; max: number };
}

function toSeries(seeds: OhlcSeed[]): CandlestickData<UTCTimestamp>[] {
  return seeds.map((bar, index) => ({
    time: (START_TIME + index * FOUR_HOURS) as UTCTimestamp,
    open: bar.open,
    high: bar.high,
    low: bar.low,
    close: bar.close,
  }));
}

/** Shared bullish lead-in: 3,980 → 4,000 → 3,990 → 4,020 */
const BULLISH_PREFIX: OhlcSeed[] = [
  { open: 3976.2, high: 3979.4, low: 3975.0, close: 3978.6 },
  { open: 3978.6, high: 3982.8, low: 3978.0, close: 3981.4 },
  { open: 3981.4, high: 3983.6, low: 3979.8, close: 3980.2 },
  { open: 3980.2, high: 3984.0, low: 3979.6, close: 3983.2 },
  { open: 3983.2, high: 3987.6, low: 3982.8, close: 3986.4 },
  { open: 3986.4, high: 3991.2, low: 3986.0, close: 3990.0 },
  { open: 3990.0, high: 3994.8, low: 3989.4, close: 3993.6 },
  { open: 3993.6, high: 3998.4, low: 3993.0, close: 3997.2 },
  { open: 3997.2, high: 4001.6, low: 3996.8, close: 4000.4 },
  { open: 4000.4, high: 4001.0, low: 3997.8, close: 3998.6 },
  { open: 3998.6, high: 3999.2, low: 3995.4, close: 3996.2 },
  { open: 3996.2, high: 3996.8, low: 3993.6, close: 3994.4 },
  { open: 3994.4, high: 3995.0, low: 3991.2, close: 3992.0 },
  { open: 3992.0, high: 3993.2, low: 3989.4, close: 3990.2 },
  { open: 3990.2, high: 3992.6, low: 3989.6, close: 3991.8 },
  { open: 3991.8, high: 3995.4, low: 3991.2, close: 3994.6 },
  { open: 3994.6, high: 3999.0, low: 3994.0, close: 3998.2 },
  { open: 3998.2, high: 4003.6, low: 3997.6, close: 4002.4 },
  { open: 4002.4, high: 4008.2, low: 4002.0, close: 4006.8 },
  { open: 4006.8, high: 4012.4, low: 4006.2, close: 4010.6 },
  { open: 4010.6, high: 4016.8, low: 4010.0, close: 4014.4 },
  { open: 4014.4, high: 4021.6, low: 4014.0, close: 4020.2 },
];

const RETRACEMENT_SUFFIX: OhlcSeed[] = [
  { open: 4020.2, high: 4020.8, low: 4017.4, close: 4018.0 },
  { open: 4018.0, high: 4018.6, low: 4014.8, close: 4015.4 },
  { open: 4015.4, high: 4016.0, low: 4012.2, close: 4012.8 },
  { open: 4012.8, high: 4013.4, low: 4009.6, close: 4010.2 },
  { open: 4010.2, high: 4010.8, low: 4007.4, close: 4008.0 },
  { open: 4008.0, high: 4008.6, low: 4005.2, close: 4005.8 },
  { open: 4005.8, high: 4009.4, low: 4005.2, close: 4008.6 },
  { open: 4008.6, high: 4013.2, low: 4008.0, close: 4012.4 },
  { open: 4012.4, high: 4017.6, low: 4012.0, close: 4016.2 },
  { open: 4016.2, high: 4021.4, low: 4015.8, close: 4020.6 },
  { open: 4020.6, high: 4026.8, low: 4020.0, close: 4025.4 },
  { open: 4025.4, high: 4031.6, low: 4025.0, close: 4030.2 },
  { open: 4030.2, high: 4036.4, low: 4029.8, close: 4035.0 },
];

const REVERSAL_SUFFIX: OhlcSeed[] = [
  { open: 4020.2, high: 4020.8, low: 4017.0, close: 4017.6 },
  { open: 4017.6, high: 4018.2, low: 4013.8, close: 4014.4 },
  { open: 4014.4, high: 4015.0, low: 4010.6, close: 4011.2 },
  { open: 4011.2, high: 4011.8, low: 4007.4, close: 4008.0 },
  { open: 4008.0, high: 4008.6, low: 4004.2, close: 4004.8 },
  { open: 4004.8, high: 4005.4, low: 4001.6, close: 4002.2 },
  { open: 4002.2, high: 4002.8, low: 3998.4, close: 3999.0 },
  { open: 3999.0, high: 3999.6, low: 3995.2, close: 3996.0 },
  { open: 3996.0, high: 3996.6, low: 3992.8, close: 3993.6 },
  { open: 3993.6, high: 3994.2, low: 3989.8, close: 3990.6 },
  { open: 3990.6, high: 3991.2, low: 3987.4, close: 3988.2 },
  { open: 3988.2, high: 3992.8, low: 3987.6, close: 3991.4 },
  { open: 3991.4, high: 3997.2, low: 3991.0, close: 3995.8 },
  { open: 3995.8, high: 4002.4, low: 3995.4, close: 4000.6 },
  { open: 4000.6, high: 4006.8, low: 4000.2, close: 4005.4 },
  { open: 4005.4, high: 4006.0, low: 4001.2, close: 4001.8 },
  { open: 4001.8, high: 4002.4, low: 3997.6, close: 3998.4 },
  { open: 3998.4, high: 3999.0, low: 3994.8, close: 3995.6 },
  { open: 3995.6, high: 3996.2, low: 3991.4, close: 3992.2 },
  { open: 3992.2, high: 3992.8, low: 3988.0, close: 3988.8 },
  { open: 3988.8, high: 3989.4, low: 3985.2, close: 3986.0 },
  { open: 3986.0, high: 3986.6, low: 3982.4, close: 3983.2 },
  { open: 3983.2, high: 3983.8, low: 3979.6, close: 3980.4 },
  { open: 3980.4, high: 3981.0, low: 3976.8, close: 3977.6 },
  { open: 3977.6, high: 3978.2, low: 3974.8, close: 3975.6 },
  { open: 3975.6, high: 3976.2, low: 3972.4, close: 3973.2 },
  { open: 3973.2, high: 3976.8, low: 3972.8, close: 3975.4 },
  { open: 3975.4, high: 3979.2, low: 3975.0, close: 3978.6 },
  { open: 3978.6, high: 3981.4, low: 3978.0, close: 3980.2 },
  { open: 3980.2, high: 3980.8, low: 3977.2, close: 3977.8 },
  { open: 3977.8, high: 3978.4, low: 3974.6, close: 3975.4 },
  { open: 3975.4, high: 3976.0, low: 3972.8, close: 3973.6 },
  { open: 3973.6, high: 3974.2, low: 3970.4, close: 3971.2 },
  { open: 3971.2, high: 3971.8, low: 3968.6, close: 3969.4 },
  { open: 3969.4, high: 3970.0, low: 3966.2, close: 3967.0 },
  { open: 3967.0, high: 3967.6, low: 3964.8, close: 3965.6 },
];

const RETRACEMENT_SEEDS = [...BULLISH_PREFIX, ...RETRACEMENT_SUFFIX];
const REVERSAL_SEEDS = [...BULLISH_PREFIX, ...REVERSAL_SUFFIX];

/** Swing high at 4,020 before the pullback (index 22). */
const RETRACEMENT_HIGH_INDEX = 22;
/** Higher low of the pullback at ~4,005 (index 28). */
const RETRACEMENT_LOW_INDEX = 28;

/** First break below the 3,990 higher low after the 4,020 peak (index 33). */
const REVERSAL_BREAK_INDEX = 33;

export const RETRACEMENT_DATASET: StructureExampleDataset = {
  data: toSeries(RETRACEMENT_SEEDS),
  referenceHigherLow: REFERENCE_HIGHER_LOW,
  highlightStartIndex: RETRACEMENT_HIGH_INDEX,
  highlightEndIndex: RETRACEMENT_LOW_INDEX,
  caption: "Price pulls back, holds above the previous higher low, and continues to a new high.",
  ariaSummary:
    "Simulated bullish XAUUSD trend with a visible retracement that holds above 3,990 and resumes upward.",
  scalePadding: { min: 3968, max: 4040 },
};

export const REVERSAL_DATASET: StructureExampleDataset = {
  data: toSeries(REVERSAL_SEEDS),
  referenceHigherLow: REFERENCE_HIGHER_LOW,
  highlightStartIndex: REVERSAL_BREAK_INDEX,
  highlightEndIndex: REVERSAL_SEEDS.length - 1,
  caption: "Price breaks the previous higher low, then develops lower highs and lower lows.",
  ariaSummary:
    "Simulated XAUUSD structure shift below 3,990 with lower highs and lower lows forming afterward.",
  scalePadding: { min: 3958, max: 4026 },
};

export function datasetForMode(mode: StructureExampleMode): StructureExampleDataset {
  return mode === "retracement" ? RETRACEMENT_DATASET : REVERSAL_DATASET;
}
