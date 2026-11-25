import "server-only";

import type { PatternCandle, PatternExample, PatternLessonId } from "../lesson-types";

type Step = number | readonly [close: number, wickUp?: number, wickDown?: number];

// A run of candles where each opens at the previous close. Steps may override the wicks.
function chain(start: number, steps: Step[], wick = 1.5): PatternCandle[] {
  let open = start;
  return steps.map((step) => {
    const close = typeof step === "number" ? step : step[0];
    const up = typeof step === "number" ? wick : (step[1] ?? wick);
    const down = typeof step === "number" ? wick : (step[2] ?? wick);
    const candle: PatternCandle = [open, Math.max(open, close) + up, Math.min(open, close) - down, close];
    open = close;
    return candle;
  });
}

const candle = (open: number, close: number, wickUp = 1.5, wickDown = 1.5): PatternCandle => [
  open,
  Math.max(open, close) + wickUp,
  Math.min(open, close) - wickDown,
  close,
];

const flip = (price: number) => 100 - price;

// The same structure upside down: peaks become troughs, so a double top becomes a double bottom.
function mirror(
  example: PatternExample,
  title: string,
  description: string,
  texts: Record<string, string> = {},
): PatternExample {
  return {
    title,
    description,
    candles: example.candles.map(([open, high, low, close]) => [flip(open), flip(low), flip(high), flip(close)]),
    highlight: example.highlight,
    labels: example.labels?.map((label) => ({
      ...label,
      text: texts[label.text] ?? label.text,
      place: label.place === "above" ? "below" : "above",
      price: label.price === undefined ? undefined : flip(label.price),
    })),
    lines: example.lines?.map((line) => ({
      ...line,
      from: [line.from[0], flip(line.from[1])],
      to: [line.to[0], flip(line.to[1])],
    })),
  };
}

const decline = (): PatternCandle[] => chain(80, [72, 65, 58, 51]);
const advance = (): PatternCandle[] => chain(30, [38, 45, 52, 59]);

const doubleTop: PatternExample = {
  title: "Double top",
  description:
    "Price rises to a peak, pulls back to a swing low, rises to a similar second peak, then closes below the neckline drawn at the swing low and retests it from below.",
  candles: chain(30, [
    40,
    52,
    62,
    [70, 2, 1.5],
    61,
    52,
    [46, 1.5, 2.5],
    55,
    63,
    [69.5, 2, 1.5],
    60,
    50,
    41,
    [45.5, 2, 1.5],
    38,
  ]),
  lines: [{ from: [6, 43.5], to: [14, 43.5], text: "Neckline" }],
  labels: [
    { text: "First peak", index: 3, place: "above" },
    { text: "Second peak", index: 9, place: "above" },
    { text: "Break", index: 12, place: "below" },
    { text: "Retest", index: 13.9, place: "above", price: 47.5 },
  ],
};

const headAndShoulders: PatternExample = {
  title: "Head and shoulders",
  description:
    "Price makes a left shoulder, a higher head, and a right shoulder, then closes below the neckline connecting the two swing lows.",
  candles: chain(34, [
    44,
    [54, 2.5, 1.5],
    47,
    [42, 1.5, 2],
    54,
    [64, 3, 1.5],
    54,
    [44, 1.5, 3.5],
    50,
    [55, 2.5, 1.5],
    47,
    39,
    34,
  ]),
  lines: [{ from: [3, 40], to: [12, 41.1], text: "Neckline" }],
  labels: [
    { text: "Left shoulder", index: 1, place: "above" },
    { text: "Head", index: 5, place: "above" },
    { text: "Right shoulder", index: 9, place: "above" },
    { text: "Break", index: 10.6, place: "below", price: 37.5 },
  ],
};

export const candlePatternLessons: Record<
  PatternLessonId,
  { title: string; paragraphs: string[]; examples: PatternExample[] }
> = {
  "doji-spinning-top": {
    title: "Doji & Spinning Top",
    paragraphs: [
      "A doji opens and closes at nearly the same price, so its body is a thin line. A spinning top has a small body with upper and lower wicks, showing that price moved in both directions before settling near where it began.",
      "Both candles point to indecision: neither buyers nor sellers made lasting progress during that period. This does not mean the two sides were equal, and it does not signal an automatic reversal. Check the preceding trend and the next candle, because price can pause and then continue in the same direction.",
    ],
    examples: [
      {
        title: "Doji",
        description:
          "Four rising candles followed by a doji, a candle whose open and close are almost equal, with long upper and lower wicks.",
        candles: [...chain(30, [38, 46, 54, 61]), [61.5, 70, 52.5, 61]],
        highlight: [4, 4],
        labels: [{ text: "Open ≈ close", index: 4, place: "above" }],
      },
      {
        title: "Spinning top",
        description:
          "Four rising candles followed by a spinning top, a candle with a small body and upper and lower wicks of similar length.",
        candles: [...chain(30, [38, 46, 54, 60]), [60, 74, 50, 64]],
        highlight: [4, 4],
        labels: [{ text: "Small body", index: 4, place: "above" }],
      },
    ],
  },

  marubozu: {
    title: "Marubozu",
    paragraphs: [
      "A marubozu has a long body and little or no wick on either end. A bullish marubozu opens near its low and closes near its high; a bearish marubozu opens near its high and closes near its low.",
      "The long body shows a large difference between the opening and closing prices, with little or no movement beyond those prices. Treat it as information about that period only. Price can still stall, retrace, or reverse on the next candle, so look at the surrounding structure and nearby levels before drawing conclusions.",
    ],
    examples: [
      {
        title: "Bullish marubozu",
        description:
          "Three small candles followed by a long bullish candle that opens near its low and closes near its high with almost no wicks.",
        candles: [candle(48, 52, 2, 2), candle(52, 49, 2, 2), candle(49, 53, 2, 2), [52.5, 84.8, 52.2, 84]],
        highlight: [3, 3],
        labels: [{ text: "Closes near the high", index: 3, place: "above" }],
      },
      {
        title: "Bearish marubozu",
        description:
          "Three small candles followed by a long bearish candle that opens near its high and closes near its low with almost no wicks.",
        candles: [candle(64, 68, 2, 2), candle(68, 65, 2, 2), candle(65, 69, 2, 2), [69.2, 69.5, 36.2, 36.5]],
        highlight: [3, 3],
        labels: [{ text: "Closes near the low", index: 3, place: "below" }],
      },
    ],
  },

  "hammer-hanging-man": {
    title: "Hammer & Hanging Man",
    paragraphs: [
      "A hammer and a hanging man look almost the same: a small body near the top of the candle and a long lower wick, usually at least twice the height of the body. What separates them is the trend that comes before.",
      "A hammer appears after a decline and shows price rejecting lower levels. A hanging man appears after an advance and suggests that buyers may be losing momentum. Body color matters less than this context, and neither candle confirms a reversal on its own. Wait for the following candles to show whether price follows through.",
    ],
    examples: [
      {
        title: "Hammer after a decline",
        description: "Four falling candles followed by a hammer with a small body at the top and a long lower wick.",
        candles: [...decline(), [50, 54, 36, 53]],
        highlight: [4, 4],
        labels: [{ text: "Long lower wick", index: 4, place: "below" }],
      },
      {
        title: "Hanging man after an advance",
        description:
          "Four rising candles followed by a hanging man with a small body at the top and a long lower wick.",
        candles: [...advance(), [61, 62, 42, 58]],
        highlight: [4, 4],
        labels: [{ text: "Long lower wick", index: 4, place: "below" }],
      },
    ],
  },

  "inverted-hammer-shooting-star": {
    title: "Inverted Hammer & Shooting Star",
    paragraphs: [
      "An inverted hammer and a shooting star share the same shape: a small body near the bottom of the candle and a long upper wick. Again, the preceding trend decides which name applies.",
      "An inverted hammer follows a decline and shows that buyers pushed price higher before sellers pulled it back. A shooting star follows an advance and shows a similar push higher that failed to hold. Either candle only hints at a possible shift. Confirmation from later candles matters more than the shape alone.",
    ],
    examples: [
      {
        title: "Inverted hammer after a decline",
        description:
          "Four falling candles followed by an inverted hammer with a small body at the bottom and a long upper wick.",
        candles: [...decline(), [50, 70, 49, 53]],
        highlight: [4, 4],
        labels: [{ text: "Long upper wick", index: 4, place: "above" }],
      },
      {
        title: "Shooting star after an advance",
        description:
          "Four rising candles followed by a shooting star with a small body at the bottom and a long upper wick.",
        candles: [...advance(), [60, 77, 56.5, 57.5]],
        highlight: [4, 4],
        labels: [{ text: "Long upper wick", index: 4, place: "above" }],
      },
    ],
  },

  "bullish-bearish-engulfing": {
    title: "Bullish & Bearish Engulfing",
    paragraphs: [
      "An engulfing pattern uses two candles. The second candle's real body covers the first candle's entire real body, reaching beyond both its open and its close. The wicks do not need to be engulfed.",
      "A bullish engulfing pattern follows a decline and shows a green body over a smaller red one. A bearish engulfing pattern follows an advance and shows a red body over a smaller green one. The pattern shows a shift in momentum, but it carries more weight near a key level and less in choppy markets. It does not guarantee a reversal.",
    ],
    examples: [
      {
        title: "Bullish engulfing",
        description:
          "Three falling candles, then a small bearish candle, then a larger bullish candle whose body covers the bearish body.",
        candles: [...chain(80, [73, 66, 59]), [59, 60, 52.5, 54], [52.5, 64.5, 52, 63]],
        highlight: [3, 4],
        labels: [{ text: "Body engulfs prior body", index: 4, place: "above" }],
      },
      {
        title: "Bearish engulfing",
        description:
          "Three rising candles, then a small bullish candle, then a larger bearish candle whose body covers the bullish body.",
        candles: [...chain(28, [35, 42, 49]), [49, 55.5, 47.5, 54], [55.5, 57, 44.5, 46]],
        highlight: [3, 4],
        labels: [{ text: "Body engulfs prior body", index: 4, place: "above" }],
      },
    ],
  },

  "tweezer-tops-bottoms": {
    title: "Tweezer Tops & Bottoms",
    paragraphs: [
      "Tweezer patterns use two nearby candles that reach about the same high or low. A tweezer top forms after an advance, when price fails twice to move above roughly the same level. A tweezer bottom forms after a decline, when price holds above roughly the same low twice.",
      "The matching levels do not need to be exact; a small difference is acceptable. The pattern suggests that price was rejected in that area, so treat it as an area of interest instead of a precise signal. Candle colors can vary, and the pattern is more useful when it appears at support or resistance.",
    ],
    examples: [
      {
        title: "Tweezer top",
        description: "Three rising candles followed by a bullish and a bearish candle that reach almost the same high.",
        candles: [...chain(32, [40, 47, 55]), [55, 66, 54, 62], [61, 65.5, 52.5, 54]],
        highlight: [3, 4],
        lines: [{ from: [2.7, 65.75], to: [4, 65.75] }],
        labels: [{ text: "Similar highs", index: 3.5, place: "above", price: 66 }],
      },
      {
        title: "Tweezer bottom",
        description: "Three falling candles followed by a bearish and a bullish candle that reach almost the same low.",
        candles: [...chain(70, [62, 55, 47]), [47, 48.5, 33, 40], [39.5, 48, 33.5, 46]],
        highlight: [3, 4],
        lines: [{ from: [2.7, 33.25], to: [4, 33.25] }],
        labels: [{ text: "Similar lows", index: 3.5, place: "below", price: 33 }],
      },
    ],
  },

  "morning-evening-star": {
    title: "Morning Star & Evening Star",
    paragraphs: [
      "A morning star is a three-candle pattern that appears after a decline: a strong bearish candle, a small-bodied candle, then a strong bullish candle that closes well into the first candle's body. An evening star is the reverse, after an advance.",
      "The middle candle shows hesitation and does not need to be a doji. Many markets trade almost continuously, so gaps between candles are not required. These patterns suggest momentum may be changing, but they work best with context, such as a nearby level, and they do not guarantee a reversal.",
    ],
    examples: [
      {
        title: "Morning star",
        description:
          "Three falling candles, then a long bearish candle, a small candle, and a long bullish candle that closes well into the bearish body.",
        candles: [
          ...chain(82, [77, 71, 65]),
          [65, 66.5, 45, 46],
          [45.5, 50, 43, 47.5],
          [47.5, 63, 46.5, 62],
        ],
        highlight: [3, 5],
        labels: [{ text: "Small body", index: 4, place: "below" }],
      },
      {
        title: "Evening star",
        description:
          "Three rising candles, then a long bullish candle, a small candle, and a long bearish candle that closes well into the bullish body.",
        candles: [
          ...chain(40, [45, 51, 57]),
          [57, 77, 56, 76],
          [77.5, 80, 74, 75.5],
          [75.5, 76.5, 59, 60],
        ],
        highlight: [3, 5],
        labels: [{ text: "Small body", index: 4, place: "above" }],
      },
    ],
  },

  "double-top-bottom": {
    title: "Double Top & Double Bottom",
    paragraphs: [
      "A double top looks like the letter M and a double bottom looks like the letter W. Each forms over many candles as price reaches approximately the same peak or trough twice, with a swing between them. A line through that swing is the neckline.",
      "The pattern is confirmed when price closes beyond the neckline. A double top's neckline acts as support, so a break below it suggests lower prices. A double bottom's neckline acts as resistance, so a break above it suggests higher prices. Price may retest the neckline first, and the pattern can still fail.",
    ],
    examples: [
      doubleTop,
      mirror(
        doubleTop,
        "Double bottom",
        "Price falls to a trough, bounces to a swing high, falls to a similar second trough, then closes above the neckline at the swing high and retests it from above.",
        { "First peak": "First trough", "Second peak": "Second trough" },
      ),
    ],
  },

  "head-and-shoulders": {
    title: "Head & Shoulders",
    paragraphs: [
      "A head and shoulders has three peaks: a left shoulder, a higher head, and a right shoulder at a similar height to the left. The neckline connects the swing lows between them. An inverse head and shoulders flips the structure, with three troughs and a neckline connecting the swing highs.",
      "These are multi-candle chart patterns, not three-candle formations. The pattern is confirmed when price breaks the neckline, but a break is not a guaranteed reversal. Price can retest the neckline, return into the pattern, or fail, so plan for the pattern not working.",
    ],
    examples: [
      headAndShoulders,
      mirror(
        headAndShoulders,
        "Inverse head and shoulders",
        "Price makes a left shoulder, a lower head, and a right shoulder, then closes above the neckline connecting the two swing highs.",
      ),
    ],
  },
};
