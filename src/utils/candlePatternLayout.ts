import type { PatternExample } from "../lesson-types";

export const PATTERN_WIDTH = 360;
export const PATTERN_HEIGHT = 260;

const PAD_X = 16;
const PAD_TOP = 36;
const PAD_BOTTOM = 38;
const LINE_LABEL_PAD = 70;
const MAX_SLOT = 46;
const MIN_BODY_HEIGHT = 3;
const LABEL_CHAR_WIDTH = 7.4;

export type LaidOutCandle = {
  x: number;
  bodyX: number;
  bodyY: number;
  bodyWidth: number;
  bodyHeight: number;
  wickTop: number;
  wickBottom: number;
  bullish: boolean;
};

export type LaidOutLabel = { text: string; x: number; y: number; width: number };

export type LaidOutLine = { x1: number; y1: number; x2: number; y2: number; text?: string; textX: number; textY: number };

export type PatternLayout = {
  candles: LaidOutCandle[];
  highlight: { x: number; y: number; width: number; height: number } | null;
  labels: LaidOutLabel[];
  lines: LaidOutLine[];
};

// Turns an example's prices into SVG coordinates. The vertical scale fits the example, so
// every pattern fills its frame regardless of the price units it was written in.
export function layoutPattern(example: PatternExample): PatternLayout {
  const { candles, lines = [], labels = [], highlight } = example;
  const padRight = lines.some((line) => line.text) ? LINE_LABEL_PAD : PAD_X;
  const innerWidth = PATTERN_WIDTH - PAD_X - padRight;
  const slot = Math.min(MAX_SLOT, innerWidth / candles.length);
  const left = PAD_X + (innerWidth - slot * candles.length) / 2;
  const bodyWidth = Math.min(slot * 0.58, 24);

  const prices = [
    ...candles.flatMap(([, high, low]) => [high, low]),
    ...lines.flatMap((line) => [line.from[1], line.to[1]]),
  ];
  const max = Math.max(...prices);
  const min = Math.min(...prices);
  const span = max - min || 1;
  const plotHeight = PATTERN_HEIGHT - PAD_TOP - PAD_BOTTOM;

  const xOf = (index: number) => left + slot * (index + 0.5);
  const yOf = (price: number) => PAD_TOP + ((max - price) / span) * plotHeight;

  const laidCandles = candles.map(([open, high, low, close], index) => {
    const x = xOf(index);
    const top = yOf(Math.max(open, close));
    const height = Math.max(yOf(Math.min(open, close)) - top, MIN_BODY_HEIGHT);
    return {
      x,
      bodyX: x - bodyWidth / 2,
      bodyY: top,
      bodyWidth,
      bodyHeight: height,
      wickTop: yOf(high),
      wickBottom: yOf(low),
      bullish: close >= open,
    };
  });

  let laidHighlight: PatternLayout["highlight"] = null;
  if (highlight) {
    const covered = candles.slice(highlight[0], highlight[1] + 1);
    const top = yOf(Math.max(...covered.map((candle) => candle[1]))) - 6;
    const bottom = yOf(Math.min(...covered.map((candle) => candle[2]))) + 6;
    const x = xOf(highlight[0]) - slot / 2 + 2;
    laidHighlight = { x, y: top, width: xOf(highlight[1]) + slot / 2 - 2 - x, height: bottom - top };
  }

  const laidLabels = labels.map((label) => {
    const nearest = candles[Math.min(candles.length - 1, Math.max(0, Math.round(label.index)))];
    const price = label.price ?? (label.place === "above" ? nearest[1] : nearest[2]);
    const width = label.text.length * LABEL_CHAR_WIDTH;
    const x = Math.min(PATTERN_WIDTH - width / 2 - 2, Math.max(width / 2 + 2, xOf(label.index)));
    const y = label.place === "above" ? yOf(price) - 14 : yOf(price) + 26;
    return { text: label.text, x, y, width };
  });

  const laidLines = lines.map((line) => {
    const y2 = yOf(line.to[1]);
    const x2 = xOf(line.to[0]) + slot / 2;
    return {
      x1: xOf(line.from[0]),
      y1: yOf(line.from[1]),
      x2,
      y2,
      text: line.text,
      textX: x2 + 6,
      textY: y2 + 5,
    };
  });

  return { candles: laidCandles, highlight: laidHighlight, labels: laidLabels, lines: laidLines };
}
