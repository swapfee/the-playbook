import { useEffect, useRef, useState } from "react";
import {
  CandlestickSeries,
  ColorType,
  CrosshairMode,
  createChart,
  type IChartApi,
  type ISeriesApi,
  type Logical,
} from "lightweight-charts";
import type { PresentationChartData } from "../presentation-data";
import { fitCandleSequenceToPlot, labelReservePx } from "../utils/chartTimeScale";
import { getCandleColors } from "../utils/candleColors";

interface TradePlaybackChartProps {
  active: boolean;
  dataset: PresentationChartData["tradePlayback"];
}

interface OverlayGeometry {
  width: number;
  height: number;
  xStart: number;
  xEnd: number;
  yStop: number;
  yEntry: number;
  yExit: number;
}

export default function TradePlaybackChart({ active, dataset }: TradePlaybackChartProps) {
  const plotRef = useRef<HTMLDivElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const seriesRef = useRef<ISeriesApi<"Candlestick"> | null>(null);
  const [overlay, setOverlay] = useState<OverlayGeometry | null>(null);

  useEffect(() => {
    if (!active) {
      setOverlay(null);
      return;
    }

    const plot = plotRef.current;
    const host = hostRef.current;
    if (!plot || !host) return;

    const barCount = dataset.data.length;

    const chart = createChart(host, {
      width: Math.max(plot.clientWidth, 1),
      height: Math.max(plot.clientHeight, 1),
      layout: {
        background: { type: ColorType.Solid, color: "transparent" },
        textColor: "rgba(229, 231, 235, 0.62)",
        fontFamily: "Raleway, sans-serif",
        fontSize: 11,
        attributionLogo: true,
      },
      grid: {
        vertLines: { color: "rgba(255, 255, 255, 0.035)" },
        horzLines: { color: "rgba(255, 255, 255, 0.035)" },
      },
      rightPriceScale: {
        borderColor: "rgba(255, 255, 255, 0.12)",
        scaleMargins: { top: 0.07, bottom: 0.07 },
      },
      timeScale: {
        borderColor: "rgba(255, 255, 255, 0.12)",
        timeVisible: true,
        secondsVisible: false,
        rightOffset: 0,
        barSpacing: 8,
        minBarSpacing: 3,
      },
      crosshair: {
        mode: CrosshairMode.Normal,
        vertLine: {
          color: "rgba(255, 255, 255, 0.2)",
          labelBackgroundColor: "#3a3b40",
        },
        horzLine: {
          color: "rgba(255, 255, 255, 0.2)",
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
        priceRange: { minValue: 3930, maxValue: 3990 },
      }),
    });
    series.setData(dataset.data);
    chartRef.current = chart;
    seriesRef.current = series;

    const fitAndOverlay = () => {
      const width = plot.clientWidth;
      const height = plot.clientHeight;
      if (width <= 0 || height <= 0) return;

      chart.resize(Math.floor(width), Math.floor(height));
      fitCandleSequenceToPlot(chart, {
        barCount,
        plotWidth: width,
        labelReservePx: labelReservePx(width, 0),
        maxBarSpacing: 14,
      });

      const xStart = chart.timeScale().logicalToCoordinate(dataset.levels.entryIndex as Logical);
      const xEnd = chart.timeScale().logicalToCoordinate((barCount - 1) as Logical);
      const yStop = series.priceToCoordinate(dataset.levels.stopLoss);
      const yEntry = series.priceToCoordinate(dataset.levels.entry);
      const yExit = series.priceToCoordinate(dataset.levels.exit);
      if (xStart === null || xEnd === null || yStop === null || yEntry === null || yExit === null)
        return;

      setOverlay({
        width,
        height,
        xStart,
        xEnd,
        yStop,
        yEntry,
        yExit,
      });
    };

    chart.timeScale().subscribeVisibleLogicalRangeChange(fitAndOverlay);

    let fitFrame = 0;
    const scheduleFit = () => {
      cancelAnimationFrame(fitFrame);
      fitFrame = requestAnimationFrame(() => {
        fitFrame = requestAnimationFrame(fitAndOverlay);
      });
    };
    const resizeObserver = new ResizeObserver(scheduleFit);
    resizeObserver.observe(plot);
    scheduleFit();

    return () => {
      cancelAnimationFrame(fitFrame);
      resizeObserver.disconnect();
      chart.timeScale().unsubscribeVisibleLogicalRangeChange(fitAndOverlay);
      chart.remove();
      chartRef.current = null;
      seriesRef.current = null;
      setOverlay(null);
    };
  }, [active]);

  const x = overlay ? Math.min(overlay.xStart, overlay.xEnd) : 0;
  const width = overlay ? Math.abs(overlay.xEnd - overlay.xStart) : 0;

  return (
    <div className="trade-chart">
      <div className="trade-chart__heading">
        <strong>XAUUSD</strong>
        <span>SELL · 0.14 LOTS</span>
      </div>
      <div ref={plotRef} className="trade-chart__plot">
        {overlay ? (
          <>
            <svg
              className="trade-chart__overlay trade-chart__overlay--areas"
              viewBox={`0 0 ${overlay.width} ${overlay.height}`}
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <rect
                x={x}
                y={overlay.yStop}
                width={width}
                height={overlay.yEntry - overlay.yStop}
                fill="rgba(153, 73, 73, 0.14)"
              />
              <rect
                x={x}
                y={overlay.yEntry}
                width={width}
                height={overlay.yExit - overlay.yEntry}
                fill="rgba(70, 137, 91, 0.14)"
              />
            </svg>
            <svg
              className="trade-chart__overlay trade-chart__overlay--lines"
              viewBox={`0 0 ${overlay.width} ${overlay.height}`}
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <line
                x1={x}
                x2={x + width}
                y1={overlay.yStop}
                y2={overlay.yStop}
                className="trade-chart__line trade-chart__line--stop"
              />
              <line
                x1={x}
                x2={x + width}
                y1={overlay.yEntry}
                y2={overlay.yEntry}
                className="trade-chart__line trade-chart__line--entry"
              />
              <line
                x1={x}
                x2={x + width}
                y1={overlay.yExit}
                y2={overlay.yExit}
                className="trade-chart__line trade-chart__line--exit"
              />
            </svg>
          </>
        ) : null}
        <div
          ref={hostRef}
          className="trade-chart__host"
          role="img"
          aria-label="Simulated XAUUSD candlestick sequence with a short entry at 3,972.72, stop loss at 3,984.95, and actual exit at 3,936.67"
        />
      </div>
      <div className="trade-chart__footer">
        <span>Profit before costs: 504.70</span>
      </div>
    </div>
  );
}
