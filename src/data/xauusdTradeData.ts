import "server-only";
import type { CandlestickData, UTCTimestamp } from "lightweight-charts";

const START_TIME = 1735689600;
const FOUR_HOURS = 14400;

const prices: Array<Omit<CandlestickData<UTCTimestamp>, "time">> = [
  { open: 3950.2, high: 3955.0, low: 3948.8, close: 3953.9 },
  { open: 3953.9, high: 3959.2, low: 3952.8, close: 3958.4 },
  { open: 3958.4, high: 3960.1, low: 3955.6, close: 3956.7 },
  { open: 3956.7, high: 3963.8, low: 3955.9, close: 3962.5 },
  { open: 3962.5, high: 3968.7, low: 3961.4, close: 3967.9 },
  { open: 3967.9, high: 3974.6, low: 3966.8, close: 3973.4 },
  { open: 3973.4, high: 3979.8, low: 3972.6, close: 3978.2 },
  { open: 3978.2, high: 3981.6, low: 3975.2, close: 3976.1 },
  { open: 3976.1, high: 3982.9, low: 3975.4, close: 3980.7 },
  { open: 3980.7, high: 3983.7, low: 3978.6, close: 3982.1 },
  { open: 3982.1, high: 3983.2, low: 3977.3, close: 3978.4 },
  { open: 3978.4, high: 3982.8, low: 3977.8, close: 3981.3 },
  { open: 3981.3, high: 3982.4, low: 3975.6, close: 3976.8 },
  { open: 3976.8, high: 3980.2, low: 3975.9, close: 3979.1 },
  { open: 3979.1, high: 3980.0, low: 3973.2, close: 3974.3 },
  { open: 3974.3, high: 3977.0, low: 3971.8, close: 3972.72 },
  { open: 3972.72, high: 3973.4, low: 3964.2, close: 3965.4 },
  { open: 3965.4, high: 3966.1, low: 3958.7, close: 3959.8 },
  { open: 3959.8, high: 3963.6, low: 3958.9, close: 3962.2 },
  { open: 3962.2, high: 3962.9, low: 3954.2, close: 3955.0 },
  { open: 3955.0, high: 3956.0, low: 3947.4, close: 3948.4 },
  { open: 3948.4, high: 3949.1, low: 3942.2, close: 3943.1 },
  { open: 3943.1, high: 3945.3, low: 3942.4, close: 3944.0 },
  { open: 3944.0, high: 3944.7, low: 3940.9, close: 3941.8 },
  { open: 3941.8, high: 3948.0, low: 3940.8, close: 3947.2 },
  { open: 3947.2, high: 3951.2, low: 3946.3, close: 3950.1 },
  { open: 3950.1, high: 3950.8, low: 3945.5, close: 3946.3 },
  { open: 3946.3, high: 3947.0, low: 3941.8, close: 3942.7 },
  { open: 3942.7, high: 3943.5, low: 3938.5, close: 3939.4 },
  { open: 3939.4, high: 3942.1, low: 3938.9, close: 3941.2 },
  { open: 3941.2, high: 3941.8, low: 3938.1, close: 3938.8 },
  { open: 3938.8, high: 3939.5, low: 3937.1, close: 3937.6 },
  { open: 3937.6, high: 3940.0, low: 3937.2, close: 3939.0 },
  { open: 3939.0, high: 3939.4, low: 3936.9, close: 3937.2 },
  { open: 3937.2, high: 3938.0, low: 3936.72, close: 3936.9 },
  { open: 3936.9, high: 3937.4, low: 3936.67, close: 3936.67 },
];

export const XAUUSD_TRADE_DATA: CandlestickData<UTCTimestamp>[] = prices.map((candle, index) => ({
  time: (START_TIME + index * FOUR_HOURS) as UTCTimestamp,
  ...candle,
}));

export const XAUUSD_TRADE_LEVELS = {
  entry: 3972.72,
  stopLoss: 3984.95,
  exit: 3936.67,
  entryIndex: 15,
  profit: 504.7,
} as const;
