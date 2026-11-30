import type { PresentationChartData, PresentationCopy } from "./presentation-data";

// Slide order is navigation metadata only: ids and sequence, never lesson content.
export const SLIDE_ORDER = [
  "cover",
  "contents",
  "what-is-trading",
  "forex-vs-stocks",
  "trading-sessions",
  "how-a-trade-works",
  "three-ways-to-analyze-a-market",
  "bullish-bearish",
  "long-short",
  "bid-ask",
  "spread",
  "lot-size",
  "lot-size-continued",
  "stop-loss",
  "take-profit",
  "leverage",
  "margin",
  "retracement-reversal",
  "candlesticks",
  "reading-candlesticks",
  "doji-spinning-top",
  "marubozu",
  "hammer-hanging-man",
  "inverted-hammer-shooting-star",
  "bullish-bearish-engulfing",
  "tweezer-tops-bottoms",
  "morning-evening-star",
  "reading-market-direction",
  "support-resistance",
  "psychological-levels",
  "double-top-bottom",
  "head-and-shoulders",
  "breakout-retest",
  "continuation-execution",
  "why-fundamentals-matter",
  "gdp-gross-domestic-product",
  "inflation",
  "fomc-monetary-policy-interest-rates",
  "nonfarm-payrolls-nfp",
  "consumer-price-index-cpi",
  "where-to-find-news",
  "risk-per-trade",
  "lot-size-risk-management",
  "risk-to-reward",
  "managing-open-trades",
  "drawdown-loss-limits",
  "discipline-overtrading",
  "backtesting",
] as const;

export type SlideId = (typeof SLIDE_ORDER)[number];
export type LessonId = Exclude<SlideId, "cover" | "contents">;

export function isLessonId(value: string): value is LessonId {
  return value !== "cover" && value !== "contents" && (SLIDE_ORDER as readonly string[]).includes(value);
}

type ChartBasics = PresentationCopy["chartBasics"];

type LessonCopy = {
  text: Record<number, string>;
  attributes: Record<number, string>;
};

// A lesson description is plain paragraphs and simple bullet lists, rendered as text only.
export type LessonDescriptionBlock =
  | { type: "paragraph"; text: string }
  | { type: "list"; items: string[] };

type Payload<Charts extends object = object, Extra extends object = object> = {
  copy: LessonCopy & Extra;
  charts: Charts;
  description?: LessonDescriptionBlock[];
};

export const PATTERN_LESSON_IDS = [
  "doji-spinning-top",
  "marubozu",
  "hammer-hanging-man",
  "inverted-hammer-shooting-star",
  "bullish-bearish-engulfing",
  "tweezer-tops-bottoms",
  "morning-evening-star",
  "double-top-bottom",
  "head-and-shoulders",
] as const satisfies readonly LessonId[];

export type PatternLessonId = (typeof PATTERN_LESSON_IDS)[number];

// Reading-only lessons: a title and paragraphs, with no chart, video, or other visual.
export const READING_LESSON_IDS = [
  "forex-vs-stocks",
  "trading-sessions",
  "risk-per-trade",
  "lot-size-risk-management",
  "risk-to-reward",
  "managing-open-trades",
  "drawdown-loss-limits",
  "discipline-overtrading",
  "psychological-levels",
  "backtesting",
] as const satisfies readonly LessonId[];

export type ReadingLessonId = (typeof READING_LESSON_IDS)[number];

// One candle as [open, high, low, close], in any consistent price units.
export type PatternCandle = readonly [open: number, high: number, low: number, close: number];

// A short text label near a candle. A fractional index sits between candles, and an explicit
// price overrides the candle's high (above) or low (below) as the anchor.
export type PatternLabel = {
  text: string;
  index: number;
  place: "above" | "below";
  price?: number;
};

// A dashed level through [candleIndex, price] points. Text, when present, sits at the right edge.
export type PatternLine = {
  from: readonly [index: number, price: number];
  to: readonly [index: number, price: number];
  text?: string;
};

export type PatternExample = {
  title: string;
  description: string;
  candles: PatternCandle[];
  highlight?: readonly [first: number, last: number];
  labels?: PatternLabel[];
  lines?: PatternLine[];
};

type PatternPayload = Payload<
  { examples: PatternExample[] },
  {
    chartBasics: Pick<ChartBasics, "nav">;
    pattern: { title: string; paragraphs: string[] };
  }
>;

type ReadingPayload<Charts extends object = object> = Payload<
  Charts,
  {
    chartBasics: Pick<ChartBasics, "nav">;
    reading: { title: string; paragraphs: string[] };
  }
>;

type SpecialLessons = Record<PatternLessonId, PatternPayload> &
  Record<Exclude<ReadingLessonId, "risk-to-reward">, ReadingPayload> & {
  "risk-to-reward": ReadingPayload<Pick<PresentationChartData, "riskToReward">>;
  "how-a-trade-works": Payload<Pick<PresentationChartData, "tradePlayback">>;
  "bullish-bearish": Payload<
    Pick<PresentationChartData, "marketStructure">,
    { attributes: { 0: "BULLISH"; 1: "BEARISH" } }
  >;
  candlesticks: Payload<object, { chartBasics: Pick<ChartBasics, "nav" | "candlesticks"> }>;
  "reading-candlesticks": Payload<
    Pick<PresentationChartData, "readingCandles">,
    { chartBasics: Pick<ChartBasics, "nav" | "readingCandlesticks"> }
  >;
  "long-short": Payload<Pick<PresentationChartData, "longShort">>;
  "stop-loss": Payload<Pick<PresentationChartData, "stopLoss">>;
  "retracement-reversal": Payload<Pick<PresentationChartData, "retracementReversal">>;
};

export type LessonPayloads = { [K in Exclude<LessonId, keyof SpecialLessons>]: Payload } & SpecialLessons;

// What /api/lessons/[lessonId] returns: one lesson's text and chart data, nothing else.
export type LessonResponse<K extends LessonId = LessonId> = { id: K } & LessonPayloads[K];

export type LoadedLessons = { [K in LessonId]?: LessonResponse<K> };

// Cover, contents, and button labels: the chrome around lessons, sent with the page.
export type PresentationShell = {
  text: Record<number, string>;
  words: PresentationCopy["words"];
  nav: ChartBasics["nav"];
};
