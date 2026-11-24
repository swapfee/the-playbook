import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import {
  CandlestickSeries,
  ColorType,
  CrosshairMode,
  createChart,
  type CandlestickData,
  type MouseEventParams,
  type Time,
  type UTCTimestamp,
} from "lightweight-charts";
import type { PresentationChartData } from "../presentation-data";
import { fitCandleSequenceToPlot } from "../utils/chartTimeScale";

interface ReadingCandlesChartProps {
  active?: boolean;
  dataset: PresentationChartData["readingCandles"];
}

const READOUT_FIELDS = [
  { key: "open", label: "O", name: "Open" },
  { key: "high", label: "H", name: "High" },
  { key: "low", label: "L", name: "Low" },
  { key: "close", label: "C", name: "Close" },
] as const;

const fmt = (value: number) =>
  value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function ReadingCandlesChart({ active = true, dataset }: ReadingCandlesChartProps) {
  const { data, initialIndex } = dataset;
  const plotRef = useRef<HTMLDivElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const [selectedIndex, setSelectedIndex] = useState(initialIndex);

  const indexByTime = useMemo(() => {
    const map = new Map<number, number>();
    data.forEach((bar, index) => map.set(bar.time as number, index));
    return map;
  }, [data]);

  useEffect(() => {
    if (!active) return;

    const plot = plotRef.current;
    const host = hostRef.current;
    if (!plot || !host) return;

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
        barSpacing: 40,
        minBarSpacing: 8,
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

    const series = chart.addSeries(CandlestickSeries, {
      upColor: "#ffffff",
      downColor: "#050505",
      borderUpColor: "#ffffff",
      borderDownColor: "#ffffff",
      wickUpColor: "#ffffff",
      wickDownColor: "#ffffff",
      priceLineVisible: false,
      lastValueVisible: false,
      priceFormat: { type: "price", precision: 2, minMove: 0.01 },
    });
    series.setData(data as CandlestickData<UTCTimestamp>[]);

    const selectFromEvent = (param: MouseEventParams<Time>) => {
      if (param.time === undefined) return;
      const index = indexByTime.get(param.time as number);
      if (index !== undefined) setSelectedIndex(index);
    };
    chart.subscribeCrosshairMove(selectFromEvent);
    chart.subscribeClick(selectFromEvent);

    const fit = () => {
      const width = plot.clientWidth;
      const height = plot.clientHeight;
      if (width <= 0 || height <= 0) return;
      chart.resize(Math.floor(width), Math.floor(height));
      fitCandleSequenceToPlot(chart, {
        barCount: data.length,
        plotWidth: width,
        labelReservePx: 8,
        leadingPaddingBars: 0.6,
        minBarSpacing: 8,
        maxBarSpacing: 64,
      });
    };

    let frame = 0;
    const scheduleFit = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(fit);
      });
    };
    const observer = new ResizeObserver(scheduleFit);
    observer.observe(plot);
    scheduleFit();

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      chart.remove();
    };
  }, [active, data, indexByTime]);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    event.stopPropagation();
    const step = event.key === "ArrowRight" ? 1 : -1;
    setSelectedIndex((current) => Math.min(data.length - 1, Math.max(0, current + step)));
  };

  const selected = data[selectedIndex];

  return (
    <div className="long-short-example reading-candles">
      <dl
        className="reading-candles__readout"
        aria-label="Selected candle open, high, low, and close"
        data-selected-index={selectedIndex}
      >
        {READOUT_FIELDS.map((field) => (
          <div key={field.key} className="reading-candles__field">
            <dt title={field.name}>
              <span aria-hidden="true">{field.label}</span>
              <span className="sr-only">{field.name}</span>
            </dt>
            <dd data-ohlc={field.key}>{fmt(selected[field.key])}</dd>
          </div>
        ))}
      </dl>
      <div ref={plotRef} className="long-short-example__plot">
        <div
          ref={hostRef}
          className="long-short-example__host"
          role="application"
          tabIndex={0}
          aria-label="Candlestick chart. Use the left and right arrow keys to choose a candle, or hover or tap one."
          onKeyDown={handleKeyDown}
        />
      </div>
    </div>
  );
}
