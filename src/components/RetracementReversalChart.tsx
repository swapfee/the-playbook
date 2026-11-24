import { useEffect, useRef, useState } from "react";
import {
  CandlestickSeries,
  ColorType,
  CrosshairMode,
  createChart,
  type ISeriesApi,
  type Logical,
} from "lightweight-charts";
import type { PresentationChartData } from "../presentation-data";
import type { StructureExampleMode } from "../data/retracementReversalData";
import { fitCandleSequenceToPlot, labelReservePx } from "../utils/chartTimeScale";
import { getCandleColors } from "../utils/candleColors";

interface RetracementReversalChartProps {
  active?: boolean;
  datasets: PresentationChartData["retracementReversal"];
}

interface OverlayGeometry {
  width: number;
  height: number;
  timeWidth: number;
  highlightX0: number;
  highlightX1: number;
  yHighlightTop: number;
  yHighlightBottom: number;
  yReference: number;
  mode: StructureExampleMode;
}

export default function RetracementReversalChart({
  active = true,
  datasets,
}: RetracementReversalChartProps) {
  const [mode, setMode] = useState<StructureExampleMode>("retracement");
  const plotRef = useRef<HTMLDivElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const seriesRef = useRef<ISeriesApi<"Candlestick"> | null>(null);
  const [geometry, setGeometry] = useState<OverlayGeometry | null>(null);

  const dataset = mode === "retracement" ? datasets.retracement : datasets.reversal;

  useEffect(() => {
    if (!active) {
      setGeometry(null);
      return;
    }

    const plot = plotRef.current;
    const host = hostRef.current;
    if (!plot || !host) return;

    const activeDataset = dataset;
    const activeMode = mode;

    const chart = createChart(host, {
      width: Math.max(plot.clientWidth, 1),
      height: Math.max(plot.clientHeight, 1),
      layout: {
        background: { type: ColorType.Solid, color: "transparent" },
        textColor: "rgba(229, 231, 235, 0.58)",
        fontFamily: "Raleway, sans-serif",
        fontSize: 10,
        attributionLogo: true,
      },
      grid: {
        vertLines: { color: "rgba(255, 255, 255, 0.03)" },
        horzLines: { color: "rgba(255, 255, 255, 0.03)" },
      },
      rightPriceScale: {
        borderColor: "rgba(255, 255, 255, 0.1)",
        scaleMargins: { top: 0.12, bottom: 0.12 },
      },
      timeScale: {
        borderColor: "rgba(255, 255, 255, 0.1)",
        timeVisible: true,
        secondsVisible: false,
        rightOffset: 0,
        barSpacing: 6,
        minBarSpacing: 2,
      },
      crosshair: {
        mode: CrosshairMode.Normal,
        vertLine: {
          color: "rgba(255, 255, 255, 0.16)",
          labelBackgroundColor: "#3a3b40",
        },
        horzLine: {
          color: "rgba(255, 255, 255, 0.16)",
          labelBackgroundColor: "#3a3b40",
        },
      },
      handleScroll: false,
      handleScale: false,
    });

    const candleColors = getCandleColors();
    const series = chart.addSeries(CandlestickSeries, {
      upColor: candleColors.upBody,
      downColor: candleColors.downBody,
      borderUpColor: candleColors.upEdge,
      borderDownColor: candleColors.downEdge,
      wickUpColor: candleColors.upEdge,
      wickDownColor: candleColors.downEdge,
      priceLineVisible: false,
      lastValueVisible: false,
      priceFormat: { type: "price", precision: 2, minMove: 0.01 },
      autoscaleInfoProvider: () => ({
        priceRange: {
          minValue: activeDataset.scalePadding.min,
          maxValue: activeDataset.scalePadding.max,
        },
      }),
    });
    seriesRef.current = series;

    const readGeometry = () => {
      const seriesApi = seriesRef.current;
      if (!seriesApi) return;

      const width = plot.clientWidth;
      const height = plot.clientHeight;
      if (width <= 0 || height <= 0) return;

      const timeScale = chart.timeScale();
      const timeWidth = timeScale.width();
      if (timeWidth <= 0) return;

      const x0 = timeScale.logicalToCoordinate(activeDataset.highlightStartIndex as Logical);
      const x1 = timeScale.logicalToCoordinate(activeDataset.highlightEndIndex as Logical);
      const yReference = seriesApi.priceToCoordinate(activeDataset.referenceHigherLow);

      let yHighlightTop: number | null = null;
      let yHighlightBottom: number | null = null;

      if (activeMode === "retracement") {
        const high = activeDataset.data[activeDataset.highlightStartIndex].high;
        const lowBar = activeDataset.data[activeDataset.highlightEndIndex];
        yHighlightTop = seriesApi.priceToCoordinate(high);
        yHighlightBottom = seriesApi.priceToCoordinate(lowBar.low);
      } else {
        let rangeHigh = -Infinity;
        let rangeLow = Infinity;
        for (
          let i = activeDataset.highlightStartIndex;
          i <= activeDataset.highlightEndIndex;
          i += 1
        ) {
          rangeHigh = Math.max(rangeHigh, activeDataset.data[i].high);
          rangeLow = Math.min(rangeLow, activeDataset.data[i].low);
        }
        yHighlightTop = seriesApi.priceToCoordinate(rangeHigh);
        yHighlightBottom = seriesApi.priceToCoordinate(rangeLow);
      }

      if (
        x0 === null ||
        x1 === null ||
        yReference === null ||
        yHighlightTop === null ||
        yHighlightBottom === null
      ) {
        return;
      }

      const next: OverlayGeometry = {
        width,
        height,
        timeWidth,
        highlightX0: Math.min(x0, x1),
        highlightX1: Math.max(x0, x1),
        yHighlightTop: Math.min(yHighlightTop, yHighlightBottom),
        yHighlightBottom: Math.max(yHighlightTop, yHighlightBottom),
        yReference,
        mode: activeMode,
      };
      setGeometry((prev) =>
        prev &&
        prev.width === next.width &&
        prev.height === next.height &&
        prev.timeWidth === next.timeWidth &&
        prev.highlightX0 === next.highlightX0 &&
        prev.highlightX1 === next.highlightX1 &&
        prev.yHighlightTop === next.yHighlightTop &&
        prev.yHighlightBottom === next.yHighlightBottom &&
        prev.yReference === next.yReference &&
        prev.mode === next.mode
          ? prev
          : next,
      );
    };

    const fitAndOverlay = () => {
      const seriesApi = seriesRef.current;
      if (!seriesApi) return;

      const width = plot.clientWidth;
      const height = plot.clientHeight;
      if (width <= 0 || height <= 0) return;

      seriesApi.setData(activeDataset.data);

      chart.resize(Math.floor(width), Math.floor(height));
      fitCandleSequenceToPlot(chart, {
        barCount: activeDataset.data.length,
        plotWidth: width,
        labelReservePx: labelReservePx(width, 0),
        maxBarSpacing: 12,
        minBarSpacing: 2,
      });

      readGeometry();
    };

    chart.timeScale().subscribeVisibleLogicalRangeChange(readGeometry);
    chart.timeScale().subscribeSizeChange(readGeometry);

    let fitFrame = 0;
    const scheduleFit = () => {
      cancelAnimationFrame(fitFrame);
      fitFrame = requestAnimationFrame(() => {
        fitFrame = requestAnimationFrame(() => {
          fitAndOverlay();
          fitFrame = requestAnimationFrame(readGeometry);
        });
      });
    };
    const observer = new ResizeObserver(scheduleFit);
    observer.observe(plot);
    scheduleFit();

    return () => {
      cancelAnimationFrame(fitFrame);
      observer.disconnect();
      chart.timeScale().unsubscribeVisibleLogicalRangeChange(readGeometry);
      chart.timeScale().unsubscribeSizeChange(readGeometry);
      chart.remove();
      seriesRef.current = null;
      setGeometry(null);
    };
  }, [active, mode]);

  const highlightX = geometry?.highlightX0 ?? 0;
  const highlightWidth = geometry ? Math.max(0, geometry.highlightX1 - geometry.highlightX0) : 0;
  const referenceX1 = geometry?.timeWidth ?? 0;

  return (
    <div className="retracement-reversal-example">
      <div
        className="long-short-toggle"
        role="group"
        aria-label="Retracement or reversal market structure example"
      >
        <button
          type="button"
          className="long-short-toggle__option"
          aria-pressed={mode === "retracement"}
          onClick={() => setMode("retracement")}
        >
          Retracement
        </button>
        <button
          type="button"
          className="long-short-toggle__option"
          aria-pressed={mode === "reversal"}
          onClick={() => setMode("reversal")}
        >
          Reversal
        </button>
      </div>
      <div ref={plotRef} className="retracement-reversal-example__plot">
        {geometry ? (
          <>
            <svg
              className="retracement-reversal-example__overlay retracement-reversal-example__overlay--areas"
              viewBox={`0 0 ${geometry.width} ${geometry.height}`}
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <defs>
                <clipPath id="retracement-reversal-area-clip">
                  <rect x={0} y={0} width={geometry.timeWidth} height={geometry.height} />
                </clipPath>
              </defs>
              <g clipPath="url(#retracement-reversal-area-clip)">
                <rect
                  x={highlightX}
                  y={geometry.yHighlightTop}
                  width={highlightWidth}
                  height={geometry.yHighlightBottom - geometry.yHighlightTop}
                  fill="rgba(100, 130, 170, 0.16)"
                />
              </g>
            </svg>
            <svg
              className="retracement-reversal-example__overlay retracement-reversal-example__overlay--lines"
              viewBox={`0 0 ${geometry.width} ${geometry.height}`}
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <defs>
                <clipPath id="retracement-reversal-line-clip">
                  <rect x={0} y={0} width={geometry.timeWidth} height={geometry.height} />
                </clipPath>
              </defs>
              <g clipPath="url(#retracement-reversal-line-clip)">
                <line
                  x1={0}
                  x2={referenceX1}
                  y1={geometry.yReference}
                  y2={geometry.yReference}
                  className="retracement-reversal-example__reference"
                />
              </g>
            </svg>
          </>
        ) : null}
        <div
          ref={hostRef}
          className="retracement-reversal-example__host"
          role="img"
          aria-label={dataset.ariaSummary}
        />
      </div>
      <p className="retracement-reversal-example__caption">{dataset.caption}</p>
    </div>
  );
}
