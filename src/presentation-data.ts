import "server-only";

import type { BranchedMenuItem } from "./components/BranchedMenu";
import {
  BEARISH_STRUCTURE,
  BULLISH_STRUCTURE,
  type MarketStructureDataset,
} from "./data/marketStructureData";
import {
  LONG_BUY_DATASET,
  SHORT_SELL_DATASET,
  type DirectionTradeDataset,
} from "./data/longShortData";
import {
  RETRACEMENT_DATASET,
  REVERSAL_DATASET,
  type StructureExampleDataset,
} from "./data/retracementReversalData";
import {
  STOP_LOSS_DATA,
  STOP_LOSS_ENTRY,
  STOP_LOSS_ENTRY_INDEX,
  STOP_LOSS_PRICE,
} from "./data/stopLossData";
import {
  TAKE_PROFIT_DATA,
  TAKE_PROFIT_ENTRY,
  TAKE_PROFIT_ENTRY_INDEX,
  TAKE_PROFIT_STOP,
  TAKE_PROFIT_TARGET,
  TAKE_PROFIT_TP_INDEX,
} from "./data/takeProfitData";
import { XAUUSD_TRADE_DATA, XAUUSD_TRADE_LEVELS } from "./data/xauusdTradeData";
import { presentationCopy } from "./presentation-copy";
import type { PresentationShell } from "./lesson-types";

export function pickCopy(source: readonly string[], indices: readonly number[]) {
  return Object.fromEntries(indices.map((index) => [index, source[index]])) as Record<number, string>;
}

// Cover and contents copy plus shared button labels. Lesson text is served per lesson.
export const presentationShell: PresentationShell = {
  text: pickCopy(presentationCopy.text, [1, 2, 3, 4, 5, 6, 11, 12]),
  words: presentationCopy.words,
  nav: presentationCopy.chartBasics.nav,
};

const unavailable = (
  value: string,
  label: string,
): NonNullable<BranchedMenuItem["children"]>[number] => ({
  value,
  label,
  disabled: true,
  status: "Unavailable",
});

export const presentationMenuItems: BranchedMenuItem[] = [
  {
    label: "01 — Foundations",
    children: [
      { value: "what-is-trading", label: "What Is Trading?", slideId: "what-is-trading" },
      { value: "forex-vs-stocks", label: "Forex vs. Stocks", slideId: "forex-vs-stocks" },
      { value: "trading-sessions", label: "Trading Sessions", slideId: "trading-sessions" },
      { value: "how-a-trade-works", label: "How a Trade Works", slideId: "how-a-trade-works" },
      {
        value: "three-ways-to-analyze-a-market",
        label: "Three Ways to Analyze a Market",
        slideId: "three-ways-to-analyze-a-market",
      },
    ],
  },
  {
    label: "02 — Trading Terminology",
    children: [
      { value: "bullish-bearish", label: "Bullish & Bearish", slideId: "bullish-bearish" },
      { value: "long-short", label: "Long & Short", slideId: "long-short" },
      { value: "bid-ask", label: "Bid & Ask", slideId: "bid-ask" },
      { value: "understanding-spread", label: "Spread", slideId: "spread" },
      { value: "understanding-lot-size", label: "Lot Size", slideId: "lot-size" },
      {
        value: "lot-size-comparisons",
        label: "Lot Size (Continued)",
        slideId: "lot-size-continued",
      },
      { value: "stop-loss", label: "Stop Loss", slideId: "stop-loss" },
      { value: "take-profit", label: "Take Profit", slideId: "take-profit" },
      { value: "leverage", label: "Leverage", slideId: "leverage" },
      { value: "margin", label: "Margin", slideId: "margin" },
      {
        value: "retracement-reversal",
        label: "Retracement & Reversal",
        slideId: "retracement-reversal",
      },
    ],
  },
  {
    label: "03 — Technical Analysis",
    children: [
      { value: "candlesticks", label: "Candlesticks", slideId: "candlesticks" },
      {
        value: "reading-candlesticks",
        label: "Reading Candlesticks",
        slideId: "reading-candlesticks",
      },
      { value: "doji-spinning-top", label: "Doji & Spinning Top", slideId: "doji-spinning-top" },
      { value: "marubozu", label: "Marubozu", slideId: "marubozu" },
      {
        value: "hammer-hanging-man",
        label: "Hammer & Hanging Man",
        slideId: "hammer-hanging-man",
      },
      {
        value: "inverted-hammer-shooting-star",
        label: "Inverted Hammer & Shooting Star",
        slideId: "inverted-hammer-shooting-star",
      },
      {
        value: "bullish-bearish-engulfing",
        label: "Bullish & Bearish Engulfing",
        slideId: "bullish-bearish-engulfing",
      },
      {
        value: "tweezer-tops-bottoms",
        label: "Tweezer Tops & Bottoms",
        slideId: "tweezer-tops-bottoms",
      },
      {
        value: "morning-evening-star",
        label: "Morning Star & Evening Star",
        slideId: "morning-evening-star",
      },
      {
        value: "reading-market-direction",
        label: "Reading Market Direction",
        slideId: "reading-market-direction",
      },
      {
        value: "support-resistance",
        label: "Support & Resistance",
        slideId: "support-resistance",
      },
      {
        value: "psychological-levels",
        label: "Psychological Levels",
        slideId: "psychological-levels",
      },
      {
        value: "double-top-bottom",
        label: "Double Top & Double Bottom",
        slideId: "double-top-bottom",
      },
      { value: "head-and-shoulders", label: "Head & Shoulders", slideId: "head-and-shoulders" },
      { value: "breakout-retest", label: "Breakout Retest", slideId: "breakout-retest" },
      {
        value: "continuation-execution",
        label: "Continuation & Execution",
        slideId: "continuation-execution",
      },
    ],
  },
  {
    label: "04 — Fundamentals",
    children: [
      {
        value: "why-fundamentals-matter",
        label: "Why Fundamentals Matter",
        slideId: "why-fundamentals-matter",
      },
      {
        value: "gdp-gross-domestic-product",
        label: "GDP (Gross Domestic Product)",
        slideId: "gdp-gross-domestic-product",
      },
      { value: "inflation", label: "Inflation", slideId: "inflation" },
      {
        value: "fomc-monetary-policy-interest-rates",
        label: "FOMC: Monetary Policy & Interest Rates",
        slideId: "fomc-monetary-policy-interest-rates",
      },
      {
        value: "nonfarm-payrolls-nfp",
        label: "Nonfarm Payrolls (NFP)",
        slideId: "nonfarm-payrolls-nfp",
      },
      {
        value: "consumer-price-index-cpi",
        label: "Consumer Price Index (CPI)",
        slideId: "consumer-price-index-cpi",
      },
      { value: "where-to-find-news", label: "Where to Find News", slideId: "where-to-find-news" },
    ],
  },
  {
    label: "05 — Risk Management",
    children: [
      { value: "risk-per-trade", label: "Risk Per Trade", slideId: "risk-per-trade" },
      {
        value: "lot-size-risk-management",
        label: "Lot Size (Risk Management)",
        slideId: "lot-size-risk-management",
      },
      {
        value: "risk-to-reward",
        label: "Risk-to-Reward Ratio",
        slideId: "risk-to-reward",
      },
      {
        value: "managing-open-trades",
        label: "Managing Open Trades",
        slideId: "managing-open-trades",
      },
      {
        value: "drawdown-loss-limits",
        label: "Drawdown & Loss Limits",
        slideId: "drawdown-loss-limits",
      },
      {
        value: "discipline-overtrading",
        label: "Discipline & Overtrading",
        slideId: "discipline-overtrading",
      },
    ],
  },
  {
    label: "06 — Backtesting",
    children: [
      { value: "backtesting", label: "Backtesting & Trade Journal", slideId: "backtesting" },
    ],
  },
];

export const presentationChartData = {
  marketStructure: { bullish: BULLISH_STRUCTURE, bearish: BEARISH_STRUCTURE },
  longShort: { long: LONG_BUY_DATASET, short: SHORT_SELL_DATASET },
  // 0.10 lot of gold is treated as 10 ounces for the worked example.
  riskToReward: { long: LONG_BUY_DATASET, exposureOunces: 10 },
  readingCandles: { data: SHORT_SELL_DATASET.data.slice(24, 54) },
  tradePlayback: { data: XAUUSD_TRADE_DATA, levels: XAUUSD_TRADE_LEVELS },
  stopLoss: {
    data: STOP_LOSS_DATA,
    entry: STOP_LOSS_ENTRY,
    entryIndex: STOP_LOSS_ENTRY_INDEX,
    stop: STOP_LOSS_PRICE,
    target: 3972,
  },
  takeProfit: {
    data: TAKE_PROFIT_DATA,
    entry: TAKE_PROFIT_ENTRY,
    entryIndex: TAKE_PROFIT_ENTRY_INDEX,
    stop: TAKE_PROFIT_STOP,
    target: TAKE_PROFIT_TARGET,
    targetIndex: TAKE_PROFIT_TP_INDEX,
  },
  retracementReversal: { retracement: RETRACEMENT_DATASET, reversal: REVERSAL_DATASET },
} satisfies {
  marketStructure: { bullish: MarketStructureDataset; bearish: MarketStructureDataset };
  longShort: { long: DirectionTradeDataset; short: DirectionTradeDataset };
  riskToReward: { long: DirectionTradeDataset; exposureOunces: number };
  readingCandles: { data: DirectionTradeDataset["data"] };
  tradePlayback: {
    data: typeof XAUUSD_TRADE_DATA;
    levels: typeof XAUUSD_TRADE_LEVELS;
  };
  stopLoss: {
    data: typeof STOP_LOSS_DATA;
    entry: number;
    entryIndex: number;
    stop: number;
    target: number;
  };
  takeProfit: {
    data: typeof TAKE_PROFIT_DATA;
    entry: number;
    entryIndex: number;
    stop: number;
    target: number;
    targetIndex: number;
  };
  retracementReversal: {
    retracement: StructureExampleDataset;
    reversal: StructureExampleDataset;
  };
};

export type PresentationCopy = typeof presentationCopy;
export type PresentationChartData = typeof presentationChartData;
