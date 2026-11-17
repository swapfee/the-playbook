import type { IChartApi } from "lightweight-charts";

let measureCtx: CanvasRenderingContext2D | null = null;

function getMeasureContext(): CanvasRenderingContext2D | null {
  if (typeof document === "undefined") return null;
  if (!measureCtx) {
    const canvas = document.createElement("canvas");
    measureCtx = canvas.getContext("2d");
  }
  return measureCtx;
}

export function overlayFontFromElement(el: Element | null | undefined): string {
  if (!el || typeof getComputedStyle === "undefined") return "500 9px Raleway, sans-serif";
  const style = getComputedStyle(el);
  return `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
}

export function measureTextWidth(text: string, font: string): number {
  const ctx = getMeasureContext();
  if (!ctx) return text.length * 6.35;
  ctx.font = font;
  return ctx.measureText(text).width;
}

export function longestLineWidth(labelLines: string[][], font: string): number {
  let max = 0;
  for (const group of labelLines) {
    for (const line of group) {
      max = Math.max(max, measureTextWidth(line, font));
    }
  }
  return max;
}

export function longestLineWidthFromProbe(
  probe: HTMLElement,
  labelLines: string[][],
  font?: string,
): number {
  const restore = probe.textContent ?? "";
  let max = 0;
  for (const group of labelLines) {
    for (const line of group) {
      probe.textContent = line;
      const domWidth = probe.getBoundingClientRect().width;
      const canvasWidth = font ? measureTextWidth(line, font) : 0;
      max = Math.max(max, domWidth, canvasWidth);
    }
  }
  probe.textContent = restore;
  return Math.ceil(max);
}

export type MeasuredLabelGutterOptions = {
  /** Space between the last candle body and the gutter’s left edge */
  candleGapPx?: number;
  /** Padding from gutter’s left edge to label text */
  innerPadPx?: number;
  /** Minimum clearance between label’s right edge and the price scale */
  priceScaleClearancePx?: number;
};

/** Gutter width (for rightOffsetPixels) from rendered label text. */
export function measureLabelGutterPx(
  labelLines: string[][],
  font: string,
  options: MeasuredLabelGutterOptions = {},
): number {
  const {
    candleGapPx = 10,
    innerPadPx = 8,
    priceScaleClearancePx = 12,
  } = options;
  const textWidth = longestLineWidth(labelLines, font);
  return Math.ceil(candleGapPx + innerPadPx + textWidth + priceScaleClearancePx);
}

export function measureLabelGutterFromProbe(
  probe: HTMLElement,
  labelLines: string[][],
  font: string,
  options: MeasuredLabelGutterOptions = {},
): number {
  const textWidth = longestLineWidthFromProbe(probe, labelLines, font);
  const {
    candleGapPx = 10,
    innerPadPx = 8,
    priceScaleClearancePx = 12,
  } = options;
  return Math.ceil(candleGapPx + innerPadPx + textWidth + priceScaleClearancePx);
}

export type FitCandleSequenceOptions = {
  barCount: number;
  plotWidth: number;
  labelReservePx?: number;
  leadingPaddingBars?: number;
  minBarSpacing?: number;
  maxBarSpacing?: number;
};

export function labelReservePx(
  plotWidth: number,
  labelLineCount: number,
  maxCharsPerLine = 26,
): number {
  if (plotWidth <= 0) return 72;
  if (labelLineCount <= 0) {
    return Math.min(Math.floor(plotWidth * 0.14), Math.max(56, 64));
  }
  const charPx = 6.4;
  const longestLine = maxCharsPerLine * charPx + 12;
  const scaled = longestLine + Math.max(0, labelLineCount - 1) * 4;
  return Math.min(Math.floor(plotWidth * 0.36), Math.max(72, Math.ceil(scaled)));
}

export function fitCandleSequenceToPlot(
  chart: IChartApi,
  options: FitCandleSequenceOptions,
): boolean {
  const {
    barCount,
    plotWidth,
    labelReservePx: labelReserve = labelReservePx(plotWidth, 2),
    leadingPaddingBars = 0.35,
    minBarSpacing = 3,
    maxBarSpacing = 16,
  } = options;

  if (barCount <= 0 || plotWidth <= 0) return false;

  const timeScale = chart.timeScale();
  const timeWidth = timeScale.width();
  if (timeWidth <= 0) return false;

  const trailingPaddingBars = 0.6;
  const bodyBars = barCount + leadingPaddingBars + trailingPaddingBars;
  const usableWidth = Math.max(64, timeWidth - labelReserve);
  const spacing = Math.min(maxBarSpacing, Math.max(minBarSpacing, usableWidth / bodyBars));

  timeScale.applyOptions({
    barSpacing: spacing,
    rightOffset: 0,
    rightOffsetPixels: labelReserve,
  });

  timeScale.setVisibleLogicalRange({
    from: -leadingPaddingBars,
    to: barCount - 1 + trailingPaddingBars,
  });

  return true;
}