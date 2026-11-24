import type { PresentationChartData, PresentationCopy } from "./presentation-data";

// Slide order is navigation metadata only: ids and sequence, never lesson content.
export const SLIDE_ORDER = [
  "cover",
  "contents",
  "what-is-trading",
  "how-a-trade-works",
  "three-ways-to-analyze-a-market",
  "bullish-bearish",
  "candlesticks",
  "reading-candlesticks",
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
  "reading-market-direction",
  "support-resistance",
  "breakout-retest",
  "continuation-execution",
  "why-fundamentals-matter",
  "gdp-gross-domestic-product",
  "inflation",
  "fomc-monetary-policy-interest-rates",
  "nonfarm-payrolls-nfp",
  "consumer-price-index-cpi",
  "where-to-find-news",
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

type SpecialLessons = {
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
