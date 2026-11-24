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

interface OverlayGeometry {
  width: number;
  height: number;
  xStart: number;
  xEnd: number;
  yEntry: number;
  yStop: number;
  yTarget: number;
}

interface TakeProfitChartProps {
  active?: boolean;
  dataset: PresentationChartData["takeProfit"];
}

export default function TakeProfitChart({ active = true, dataset }: TakeProfitChartProps) {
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
        scaleMargins: { top: 0.14, bottom: 0.12 },
      },
      timeScale: {
        borderColor: "rgba(255, 255, 255, 0.1)",
        timeVisible: true,
        secondsVisible: false,
        rightOffset: 0,
        barSpacing: 9,
        minBarSpacing: 3,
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
        priceRange: { minValue: 3974, maxValue: 4016 },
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
        maxBarSpacing: 13,
      });

      const xStart = chart.timeScale().logicalToCoordinate(dataset.entryIndex as Logical);
      const xEnd = chart.timeScale().logicalToCoordinate(dataset.targetIndex as Logical);
      const yEntry = series.priceToCoordinate(dataset.entry);
      const yStop = series.priceToCoordinate(dataset.stop);
      const yTarget = series.priceToCoordinate(dataset.target);
      if (xStart === null || xEnd === null || yEntry === null || yStop === null || yTarget === null)
        return;

      setOverlay({
        width,
        height,
        xStart,
        xEnd,
        yEntry,
        yStop,
        yTarget,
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
    const observer = new ResizeObserver(scheduleFit);
    observer.observe(plot);
    scheduleFit();

    return () => {
      cancelAnimationFrame(fitFrame);
      observer.disconnect();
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
    <div className="stop-loss-chart">
      <div className="stop-loss-chart__heading">
        <strong>GOLD · XAUUSD</strong>
        <span>SELL · 0.10 LOTS</span>
      </div>
      <div ref={plotRef} className="stop-loss-chart__plot">
        {overlay ? (
          <>
            <svg
              className="stop-loss-chart__overlay stop-loss-chart__overlay--area"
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
                height={overlay.yTarget - overlay.yEntry}
                fill="rgba(70, 137, 91, 0.14)"
              />
            </svg>
            <svg
              className="stop-loss-chart__overlay stop-loss-chart__overlay--lines"
              viewBox={`0 0 ${overlay.width} ${overlay.height}`}
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <line
                x1={x}
                x2={x + width}
                y1={overlay.yEntry}
                y2={overlay.yEntry}
                className="stop-loss-chart__entry"
              />
              <line
                x1={x}
                x2={x + width}
                y1={overlay.yStop}
                y2={overlay.yStop}
                className="stop-loss-chart__stop"
              />
              <line
                x1={x}
                x2={x + width}
                y1={overlay.yTarget}
                y2={overlay.yTarget}
                className="stop-loss-chart__target"
              />
            </svg>
          </>
        ) : null}
        <div
          ref={hostRef}
          className="stop-loss-chart__host"
          role="img"
          aria-label="Simulated XAUUSD sell example reaching take profit at 3,980.00"
        />
      </div>
    </div>
  );
}
