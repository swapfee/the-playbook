import "server-only";
import type { CandlestickData, SeriesMarker, UTCTimestamp } from "lightweight-charts";

export interface MarketStructureDataset {
  data: CandlestickData<UTCTimestamp>[];
  markers: SeriesMarker<UTCTimestamp>[];
}

const START_TIME = 1740787200;
const FOUR_HOURS = 14400;
const HIGH_WICKS = [1.4, 2.1, 1.2, 1.8, 2.4, 1.5];
const LOW_WICKS = [1.1, 1.9, 1.5, 2.2, 1.3, 1.7];

function buildCandles(
  closes: number[],
  firstOpen: number,
  overrides: Record<number, { high?: number; low?: number }>,
) {
  return closes.map((close, index) => {
    const open = index === 0 ? firstOpen : closes[index - 1];
    const high =
      overrides[index]?.high ?? Math.max(open, close) + HIGH_WICKS[index % HIGH_WICKS.length];
    const low =
      overrides[index]?.low ?? Math.min(open, close) - LOW_WICKS[index % LOW_WICKS.length];

    return {
      time: (START_TIME + index * FOUR_HOURS) as UTCTimestamp,
      open,
      high,
      low,
      close,
    };
  });
}

const bullishData = buildCandles(
  [
    1951, 1955, 1959, 1964, 1970, 1975, 1980, 1978, 1975, 1971, 1968, 1966, 1969, 1974, 1980, 1986,
    1992, 1997, 1999, 1996, 1992, 1988, 1984, 1982, 1987, 1993, 1999, 2006, 2012, 2017, 2013, 2008,
    2004, 2009, 2015, 2021, 2027,
  ],
  1948,
  {
    6: { high: 1983 },
    11: { low: 1963 },
    18: { high: 2002 },
    23: { low: 1981 },
    29: { high: 2021 },
    32: { low: 2001 },
  },
);

const bearishData = buildCandles(
  [
    2048, 2044, 2039, 2034, 2029, 2024, 2020, 2023, 2027, 2030, 2033, 2035, 2031, 2026, 2021, 2015,
    2009, 2004, 1999, 2003, 2007, 2011, 2015, 2018, 2014, 2008, 2002, 1995, 1986, 1978, 1982, 1987,
    1990, 1985, 1978, 1970, 1962,
  ],
  2052,
  {
    6: { low: 2017 },
    11: { high: 2036.5 },
    18: { low: 1996 },
    23: { high: 2018.2 },
    29: { low: 1975 },
    32: { high: 1993 },
  },
);

const marker = (
  data: CandlestickData<UTCTimestamp>[],
  index: number,
  text: "HH" | "HL" | "LL" | "LH",
  position: "aboveBar" | "belowBar",
): SeriesMarker<UTCTimestamp> => ({
  time: data[index].time,
  position,
  shape: "circle",
  color: "#e5e7eb",
  text,
  size: 0.35,
});

export const BULLISH_STRUCTURE: MarketStructureDataset = {
  data: bullishData,
  markers: [
    marker(bullishData, 18, "HH", "aboveBar"),
    marker(bullishData, 23, "HL", "belowBar"),
    marker(bullishData, 29, "HH", "aboveBar"),
    marker(bullishData, 32, "HL", "belowBar"),
  ],
};

export const BEARISH_STRUCTURE: MarketStructureDataset = {
  data: bearishData,
  markers: [
    marker(bearishData, 18, "LL", "belowBar"),
    marker(bearishData, 23, "LH", "aboveBar"),
    marker(bearishData, 29, "LL", "belowBar"),
    marker(bearishData, 32, "LH", "aboveBar"),
  ],
};
