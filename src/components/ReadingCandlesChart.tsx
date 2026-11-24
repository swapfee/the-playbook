import { useEffect, useRef, useState, type KeyboardEvent } from "react";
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

type Ohlc = Pick<CandlestickData, "open" | "high" | "low" | "close">;

const SYMBOL = "XAUUSD";
const TIMEFRAME = "4H";

const READOUT_FIELDS = [
  { key: "open", label: "O", name: "Open" },
  { key: "high", label: "H", name: "High" },
  { key: "low", label: "L", name: "Low" },
  { key: "close", label: "C", name: "Close" },
] as const;

const COLORS = {
  upBody: "#2c9f7a",
  upEdge: "#5fd6ad",
  downBody: "#c9453f",
  downEdge: "#f0807a",
} as const;

const fmt = (value: number) =>
  value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const toOhlc = ({ open, high, low, close }: Ohlc): Ohlc => ({ open, high, low, close });

export default function ReadingCandlesChart({ active = true, dataset }: ReadingCandlesChartProps) {
  const { data } = dataset;
  const latest = toOhlc(data[data.length - 1]);
  const plotRef = useRef<HTMLDivElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const keyboardIndexRef = useRef<number | null>(null);
  const [legend, setLegend] = useState<Ohlc>(latest);

  useEffect(() => {
    setLegend(toOhlc(data[data.length - 1]));
  }, [data]);

  useEffect(() => {
    if (!active) return;

    const plot = plotRef.current;
    const host = hostRef.current;
    if (!plot || !host) return;

    const latestBar = toOhlc(data[data.length - 1]);
    let pointerType = "mouse";
    const trackPointer = (event: PointerEvent) => {
      pointerType = event.pointerType;
    };
    host.addEventListener("pointerdown", trackPointer);
    host.addEventListener("pointermove", trackPointer);

    const chart = createChart(host, {
      width: Math.max(plot.clientWidth, 1),
      height: Math.max(plot.clientHeight, 1),
      layout: {
        background: { type: ColorType.Solid, color: "transparent" },
        textColor: "rgba(229, 231, 235, 0.78)",
        fontFamily: "Raleway, sans-serif",
        fontSize: 12,
        attributionLogo: true,
      },
      grid: {
        vertLines: { color: "rgba(255, 255, 255, 0.04)" },
        horzLines: { color: "rgba(255, 255, 255, 0.04)" },
      },
      rightPriceScale: {
        borderColor: "rgba(255, 255, 255, 0.14)",
        scaleMargins: { top: 0.12, bottom: 0.12 },
      },
      timeScale: {
        borderColor: "rgba(255, 255, 255, 0.14)",
        timeVisible: true,
        secondsVisible: false,
        rightOffset: 0,
        barSpacing: 14,
        minBarSpacing: 3,
      },
      crosshair: {
        mode: CrosshairMode.Normal,
        vertLine: {
          color: "rgba(255, 255, 255, 0.22)",
          labelBackgroundColor: "#3a3b40",
        },
        horzLine: {
          color: "rgba(255, 255, 255, 0.22)",
          labelBackgroundColor: "#3a3b40",
        },
      },
      handleScroll: false,
      handleScale: false,
    });

    const series = chart.addSeries(CandlestickSeries, {
      upColor: COLORS.upBody,
      downColor: COLORS.downBody,
      borderUpColor: COLORS.upEdge,
      borderDownColor: COLORS.downEdge,
      wickUpColor: COLORS.upEdge,
      wickDownColor: COLORS.downEdge,
      priceLineVisible: false,
      lastValueVisible: false,
      priceFormat: { type: "price", precision: 2, minMove: 0.01 },
    });
    series.setData(data as CandlestickData<UTCTimestamp>[]);

    const updateLegend = (param: MouseEventParams<Time>) => {
      const bar = (param.time === undefined ? undefined : param.seriesData.get(series)) as
        | CandlestickData<Time>
        | undefined;
      if (bar) {
        keyboardIndexRef.current = null;
        setLegend(toOhlc(bar));
        return;
      }
      // Touch keeps the tapped candle selected; a mouse leaving the chart returns to the latest candle.
      if (pointerType === "mouse" && keyboardIndexRef.current === null) setLegend(latestBar);
    };
    chart.subscribeCrosshairMove(updateLegend);
    chart.subscribeClick(updateLegend);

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
        minBarSpacing: 3,
        maxBarSpacing: 24,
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
      host.removeEventListener("pointerdown", trackPointer);
      host.removeEventListener("pointermove", trackPointer);
      chart.remove();
    };
  }, [active, data]);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    event.stopPropagation();
    const step = event.key === "ArrowRight" ? 1 : -1;
    const current = keyboardIndexRef.current ?? data.length - 1;
    const next = Math.min(data.length - 1, Math.max(0, current + step));
    keyboardIndexRef.current = next;
    setLegend(toOhlc(data[next]));
  };

  const handleBlur = () => {
    keyboardIndexRef.current = null;
    setLegend(toOhlc(data[data.length - 1]));
  };

  const direction = legend.close >= legend.open ? "up" : "down";

  return (
    <div className="long-short-example reading-candles">
      <div className="reading-candles__header">
        <div className="reading-candles__heading">
          <strong>
            {SYMBOL} · {TIMEFRAME}
          </strong>
          <span>Example data</span>
        </div>
        <dl
          className="reading-candles__readout"
          aria-label="Open, high, low, and close of the selected candle. Shows the latest candle when nothing is selected."
          data-direction={direction}
        >
          {READOUT_FIELDS.map((field) => (
            <div key={field.key} className="reading-candles__field">
              <dt title={field.name}>
                <span aria-hidden="true">{field.label}</span>
                <span className="sr-only">{field.name}</span>
              </dt>
              <dd data-ohlc={field.key}>{fmt(legend[field.key])}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div ref={plotRef} className="long-short-example__plot">
        <div
          ref={hostRef}
          className="long-short-example__host"
          role="application"
          tabIndex={0}
          aria-label="Candlestick chart of example data. Hover or tap a candle, or use the left and right arrow keys, to read its open, high, low, and close."
          onKeyDown={handleKeyDown}
          onBlur={handleBlur}
        />
      </div>
    </div>
  );
}
