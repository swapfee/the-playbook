import "server-only";

import {
  isLessonId,
  PATTERN_LESSON_IDS,
  READING_LESSON_IDS,
  type LessonId,
  type LessonPayloads,
  type LessonResponse,
} from "./lesson-types";
import { candlePatternLessons } from "./data/candlePatternLessons";
import { readingLessons } from "./data/readingLessons";
import { lessonDescriptions } from "./lesson-descriptions";
import { presentationCopy } from "./presentation-copy";
import { pickCopy, presentationChartData } from "./presentation-data";

const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

// Each lesson's slice of presentationCopy.text, including its own footer labels.
const textIndices: Record<LessonId, readonly number[]> = {
  "what-is-trading": range(7, 12),
  "forex-vs-stocks": [],
  "trading-sessions": [],
  "risk-per-trade": [],
  "lot-size-risk-management": [],
  "risk-to-reward": [],
  "managing-open-trades": [],
  "drawdown-loss-limits": [],
  "discipline-overtrading": [],
  "psychological-levels": [],
  backtesting: [],
  "how-a-trade-works": range(13, 19),
  "three-ways-to-analyze-a-market": range(20, 34),
  "bullish-bearish": range(35, 41),
  candlesticks: [],
  "reading-candlesticks": [],
  "doji-spinning-top": [],
  marubozu: [],
  "hammer-hanging-man": [],
  "inverted-hammer-shooting-star": [],
  "bullish-bearish-engulfing": [],
  "tweezer-tops-bottoms": [],
  "morning-evening-star": [],
  "double-top-bottom": [],
  "head-and-shoulders": [],
  "long-short": range(42, 48),
  "bid-ask": range(49, 60),
  spread: range(61, 79),
  "lot-size": range(80, 106),
  "lot-size-continued": range(107, 134),
  "stop-loss": [135, 136, ...range(144, 148)],
  "take-profit": [149, 150, ...range(158, 162)],
  leverage: range(163, 169),
  margin: range(170, 176),
  "retracement-reversal": range(177, 184),
  "reading-market-direction": range(242, 248),
  "support-resistance": [...range(242, 246), 249, 250],
  "breakout-retest": [...range(242, 246), 251, 252],
  "continuation-execution": [...range(242, 246), 253, 254],
  "why-fundamentals-matter": range(185, 192),
  "gdp-gross-domestic-product": range(193, 200),
  inflation: range(201, 208),
  "fomc-monetary-policy-interest-rates": range(209, 217),
  "nonfarm-payrolls-nfp": range(218, 226),
  "consumer-price-index-cpi": range(227, 235),
  "where-to-find-news": range(236, 246),
};

const attributeIndices: Partial<Record<LessonId, readonly number[]>> = {
  "bullish-bearish": [0, 1],
  "bid-ask": [2],
  spread: [3, 4],
  "lot-size": [5],
  "lot-size-continued": [6],
  "where-to-find-news": [7],
};

const { chartBasics } = presentationCopy;

const patternCopy = Object.fromEntries(
  PATTERN_LESSON_IDS.map((id) => [
    id,
    {
      chartBasics: { nav: chartBasics.nav },
      pattern: { title: candlePatternLessons[id].title, paragraphs: candlePatternLessons[id].paragraphs },
    },
  ]),
);

const patternCharts = Object.fromEntries(
  PATTERN_LESSON_IDS.map((id) => [id, { examples: candlePatternLessons[id].examples }]),
);

const readingCopy = Object.fromEntries(
  READING_LESSON_IDS.map((id) => [
    id,
    {
      chartBasics: { nav: chartBasics.nav },
      reading: { title: readingLessons[id].title, paragraphs: readingLessons[id].paragraphs },
    },
  ]),
);

const copyExtras: Partial<Record<LessonId, object>> = {
  candlesticks: { chartBasics: { nav: chartBasics.nav, candlesticks: chartBasics.candlesticks } },
  "reading-candlesticks": {
    chartBasics: { nav: chartBasics.nav, readingCandlesticks: chartBasics.readingCandlesticks },
  },
  ...patternCopy,
  ...readingCopy,
};

const {
  tradePlayback,
  marketStructure,
  readingCandles,
  longShort,
  riskToReward,
  stopLoss,
  retracementReversal,
} = presentationChartData;

const lessonCharts: Partial<Record<LessonId, object>> = {
  "how-a-trade-works": { tradePlayback },
  "bullish-bearish": { marketStructure },
  "reading-candlesticks": { readingCandles },
  "long-short": { longShort },
  "risk-to-reward": { riskToReward },
  "stop-loss": { stopLoss },
  "retracement-reversal": { retracementReversal },
  ...patternCharts,
};

// Returns only the requested lesson. Callers must authorize the member first.
export function getLessonPayload(lessonId: string): LessonResponse | null {
  if (!isLessonId(lessonId)) return null;

  const payload: LessonPayloads[LessonId] = {
    copy: {
      text: pickCopy(presentationCopy.text, textIndices[lessonId]),
      attributes: pickCopy(presentationCopy.attributes, attributeIndices[lessonId] ?? []),
      ...copyExtras[lessonId],
    },
    charts: lessonCharts[lessonId] ?? {},
  };
  const description = lessonDescriptions[lessonId];

  return {
    id: lessonId,
    ...payload,
    ...(description?.length ? { description } : {}),
  } as LessonResponse;
}
