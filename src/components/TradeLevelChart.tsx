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
import type { DirectionTradeDataset } from "../data/longShortData";
import { fitCandleSequenceToPlot, labelReservePx } from "../utils/chartTimeScale";
import { getCandleColors } from "../utils/candleColors";

interface TradeLevelChartProps {
  title: "LONG BUY" | "SHORT SELL";
  dataset: DirectionTradeDataset;
  active?: boolean;
}

interface LevelGeometry {
  width: number;
  height: number;
  xStart: number;
  xEnd: number;
  yEntry: number;
  yTarget: number;
}

export default function TradeLevelChart({ title, dataset, active = true }: TradeLevelChartProps) {
  const plotRef = useRef<HTMLDivElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const seriesRef = useRef<ISeriesApi<"Candlestick"> | null>(null);
  const [geometry, setGeometry] = useState<LevelGeometry | null>(null);

  useEffect(() => {
    if (!active) {
      setGeometry(null);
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
        scaleMargins: { top: 0.13, bottom: 0.13 },
      },
      timeScale: {
        borderColor: "rgba(255, 255, 255, 0.1)",
        timeVisible: true,
        secondsVisible: false,
        rightOffset: 0,
        barSpacing: 8,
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
        priceRange: {
          minValue: Math.min(dataset.entry, dataset.takeProfit) - 5,
          maxValue: Math.max(dataset.entry, dataset.takeProfit) + 5,
        },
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
        labelReservePx: labelReservePx(width, 2, 22),
        maxBarSpacing: 13,
      });

      const xStart = chart.timeScale().logicalToCoordinate(0 as Logical);
      const xEnd = chart.timeScale().logicalToCoordinate((barCount - 1) as Logical);
      const yEntry = series.priceToCoordinate(dataset.entry);
      const yTarget = series.priceToCoordinate(dataset.takeProfit);
      if (xStart === null || xEnd === null || yEntry === null || yTarget === null) return;

      setGeometry({
        width,
        height,
        xStart,
        xEnd,
        yEntry,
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
      setGeometry(null);
    };
  }, [active, dataset]);

  const xStart = geometry ? Math.min(geometry.xStart, geometry.xEnd) : 0;
  const xEnd = geometry ? Math.max(geometry.xStart, geometry.xEnd) : 0;
  const labelReserve = geometry ? labelReservePx(geometry.width, 2, 22) : 156;
  const labelX = geometry ? Math.max(8, Math.min(xEnd + 8, geometry.width - labelReserve)) : 8;

  return (
    <figure className="trade-level-chart">
      <h3>{title}</h3>
      <div ref={plotRef} className="trade-level-chart__plot">
        {geometry ? (
          <svg
            className="trade-level-chart__overlay"
            viewBox={`0 0 ${geometry.width} ${geometry.height}`}
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <line
              x1={xStart}
              x2={xEnd}
              y1={geometry.yEntry}
              y2={geometry.yEntry}
              className="trade-level-chart__entry"
            />
            <line
              x1={xStart}
              x2={xEnd}
              y1={geometry.yTarget}
              y2={geometry.yTarget}
              className="trade-level-chart__target"
            />
            <text x={labelX} y={geometry.yEntry - 5}>
              {dataset.entryLabel}: 4,000.00
            </text>
            <text x={labelX} y={geometry.yTarget - 5}>
              Take Profit:{" "}
              {dataset.takeProfit.toLocaleString("en-US", {
                minimumFractionDigits: 2,
              })}
            </text>
          </svg>
        ) : null}
        <div
          ref={hostRef}
          className="trade-level-chart__host"
          role="img"
          aria-label={`${title.toLowerCase()} simulated gold-price example from ${dataset.entry.toFixed(2)} to ${dataset.takeProfit.toFixed(2)}`}
        />
      </div>
    </figure>
  );
}
