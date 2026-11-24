import { useEffect, useRef } from "react";
import {
  CandlestickSeries,
  ColorType,
  CrosshairMode,
  createChart,
  createSeriesMarkers,
  type IChartApi,
} from "lightweight-charts";
import type { MarketStructureDataset } from "../data/marketStructureData";
import { fitCandleSequenceToPlot, labelReservePx } from "../utils/chartTimeScale";
import { getCandleColors } from "../utils/candleColors";

interface MarketStructureChartProps {
  title: "BULLISH" | "BEARISH";
  dataset: MarketStructureDataset;
  active?: boolean;
}

export default function MarketStructureChart({
  title,
  dataset,
  active = true,
}: MarketStructureChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);

  useEffect(() => {
    if (!active) return;

    const container = containerRef.current;
    if (!container) return;

    const barCount = dataset.data.length;

    const chart = createChart(container, {
      width: Math.max(container.clientWidth, 1),
      height: Math.max(container.clientHeight, 1),
      layout: {
        background: { type: ColorType.Solid, color: "#1f2024" },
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
        scaleMargins: { top: 0.16, bottom: 0.16 },
      },
      timeScale: {
        borderColor: "rgba(255, 255, 255, 0.1)",
        timeVisible: true,
        secondsVisible: false,
        rightOffset: 0,
        barSpacing: 7,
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
    });
    series.setData(dataset.data);
    createSeriesMarkers(series, dataset.markers, {
      autoScale: true,
      zOrder: "aboveSeries",
    });
    chartRef.current = chart;

    const fit = () => {
      const width = container.clientWidth;
      const height = container.clientHeight;
      if (width <= 0 || height <= 0) return;

      chart.resize(Math.floor(width), Math.floor(height));
      fitCandleSequenceToPlot(chart, {
        barCount,
        plotWidth: width,
        labelReservePx: labelReservePx(width, 0, 0),
        maxBarSpacing: 12,
      });
    };

    const observer = new ResizeObserver(() => {
      requestAnimationFrame(fit);
    });
    observer.observe(container);
    requestAnimationFrame(fit);

    return () => {
      observer.disconnect();
      chart.remove();
      chartRef.current = null;
    };
  }, [active, dataset]);

  return (
    <figure className="market-structure-chart">
      <h3>{title}</h3>
      <div
        ref={containerRef}
        className="market-structure-chart__canvas"
        role="img"
        aria-label={`${title.toLowerCase()} simulated gold-price market structure chart`}
      />
    </figure>
  );
}
