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

type TradeDirection = "long" | "short";

interface LongShortExampleChartProps {
  active?: boolean;
  datasets: PresentationChartData["longShort"];
}

interface LevelGeometry {
  width: number;
  height: number;
  timeWidth: number;
  overlayX0: number;
  overlayX1: number;
  yEntry: number;
  yStop: number;
  yTarget: number;
  direction: TradeDirection;
}

const fmt = (value: number) => value.toLocaleString("en-US", { minimumFractionDigits: 2 });

export default function LongShortExampleChart({
  active = true,
  datasets,
}: LongShortExampleChartProps) {
  const [direction, setDirection] = useState<TradeDirection>("long");
  const plotRef = useRef<HTMLDivElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const seriesRef = useRef<ISeriesApi<"Candlestick"> | null>(null);
  const fitLockRef = useRef(false);
  const [geometry, setGeometry] = useState<LevelGeometry | null>(null);

  const dataset = direction === "long" ? datasets.long : datasets.short;

  useEffect(() => {
    if (!active) {
      setGeometry(null);
      return;
    }

    const plot = plotRef.current;
    const host = hostRef.current;
    if (!plot || !host) return;

    const activeDataset = dataset;
    const activeDirection = direction;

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
        scaleMargins: { top: 0.1, bottom: 0.1 },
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
      autoscaleInfoProvider: () => {
        const lows = activeDataset.data.map((b) => b.low);
        const highs = activeDataset.data.map((b) => b.high);
        return {
          priceRange: {
            minValue: Math.min(...lows, activeDataset.stopLoss) - 4,
            maxValue: Math.max(...highs, activeDataset.takeProfit) + 4,
          },
        };
      },
    });
    seriesRef.current = series;

    const readGeometry = () => {
      const seriesApi = seriesRef.current;
      const width = plot.clientWidth;
      const height = plot.clientHeight;
      if (!seriesApi || width <= 0 || height <= 0) return;

      const timeScale = chart.timeScale();
      const timeWidth = timeScale.width();
      if (timeWidth <= 0) return;

      const xStart = timeScale.logicalToCoordinate(activeDataset.entryIndex as Logical);
      const xEnd = timeScale.logicalToCoordinate(activeDataset.takeProfitIndex as Logical);
      const yEntry = seriesApi.priceToCoordinate(activeDataset.entry);
      const yStop = seriesApi.priceToCoordinate(activeDataset.stopLoss);
      const yTarget = seriesApi.priceToCoordinate(activeDataset.takeProfit);
      if (
        xStart === null ||
        xEnd === null ||
        yEntry === null ||
        yStop === null ||
        yTarget === null
      ) {
        return;
      }

      const next: LevelGeometry = {
        width,
        height,
        timeWidth,
        overlayX0: Math.min(xStart, xEnd),
        overlayX1: Math.max(xStart, xEnd),
        yEntry,
        yStop,
        yTarget,
        direction: activeDirection,
      };
      setGeometry((prev) =>
        prev &&
        prev.width === next.width &&
        prev.height === next.height &&
        prev.timeWidth === next.timeWidth &&
        prev.overlayX0 === next.overlayX0 &&
        prev.overlayX1 === next.overlayX1 &&
        prev.yEntry === next.yEntry &&
        prev.yStop === next.yStop &&
        prev.yTarget === next.yTarget &&
        prev.direction === next.direction
          ? prev
          : next,
      );
    };

    const fitAndOverlay = () => {
      if (fitLockRef.current) return;
      fitLockRef.current = true;

      const seriesApi = seriesRef.current;
      if (!seriesApi) {
        fitLockRef.current = false;
        return;
      }

      const width = plot.clientWidth;
      const height = plot.clientHeight;
      if (width <= 0 || height <= 0) {
        fitLockRef.current = false;
        return;
      }

      const barCount = activeDataset.data.length;
      seriesApi.setData(activeDataset.data);

      chart.resize(Math.floor(width), Math.floor(height));
      fitCandleSequenceToPlot(chart, {
        barCount,
        plotWidth: width,
        labelReservePx: labelReservePx(width, 0),
        maxBarSpacing: 12,
        minBarSpacing: 2,
      });

      readGeometry();
      fitLockRef.current = false;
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
      fitLockRef.current = false;
      chart.remove();
      seriesRef.current = null;
      setGeometry(null);
    };
  }, [active, direction]);

  const shadeX = geometry?.overlayX0 ?? 0;
  const shadeEndX = geometry?.overlayX1 ?? 0;
  const shadeWidth = geometry ? Math.max(0, shadeEndX - shadeX) : 0;

  const redZone =
    geometry && geometry.direction === "long"
      ? { y: geometry.yEntry, h: geometry.yStop - geometry.yEntry }
      : geometry
        ? { y: geometry.yStop, h: geometry.yEntry - geometry.yStop }
        : null;

  const greenZone =
    geometry && geometry.direction === "long"
      ? { y: geometry.yTarget, h: geometry.yEntry - geometry.yTarget }
      : geometry
        ? { y: geometry.yEntry, h: geometry.yTarget - geometry.yEntry }
        : null;

  return (
    <div className="long-short-example">
      <div className="long-short-toggle" role="group" aria-label="Trade direction example">
        <button
          type="button"
          className="long-short-toggle__option"
          aria-pressed={direction === "long"}
          onClick={() => setDirection("long")}
        >
          Long
        </button>
        <button
          type="button"
          className="long-short-toggle__option"
          aria-pressed={direction === "short"}
          onClick={() => setDirection("short")}
        >
          Short
        </button>
      </div>
      <div ref={plotRef} className="long-short-example__plot">
        {geometry && redZone && greenZone ? (
          <>
            <svg
              className="long-short-example__overlay long-short-example__overlay--areas"
              viewBox={`0 0 ${geometry.width} ${geometry.height}`}
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <defs>
                <clipPath id="long-short-area-clip">
                  <rect x={0} y={0} width={geometry.timeWidth} height={geometry.height} />
                </clipPath>
              </defs>
              <g clipPath="url(#long-short-area-clip)">
                <rect
                  x={shadeX}
                  y={redZone.y}
                  width={shadeWidth}
                  height={redZone.h}
                  fill="rgba(153, 73, 73, 0.13)"
                />
                <rect
                  x={shadeX}
                  y={greenZone.y}
                  width={shadeWidth}
                  height={greenZone.h}
                  fill="rgba(70, 137, 91, 0.13)"
                />
              </g>
            </svg>
            <svg
              className="long-short-example__overlay long-short-example__overlay--lines"
              viewBox={`0 0 ${geometry.width} ${geometry.height}`}
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <defs>
                <clipPath id="long-short-line-clip">
                  <rect x={0} y={0} width={geometry.timeWidth} height={geometry.height} />
                </clipPath>
              </defs>
              <g clipPath="url(#long-short-line-clip)">
                <line
                  x1={shadeX}
                  x2={shadeEndX}
                  y1={geometry.yStop}
                  y2={geometry.yStop}
                  className="long-short-example__stop"
                />
                <line
                  x1={shadeX}
                  x2={shadeEndX}
                  y1={geometry.yEntry}
                  y2={geometry.yEntry}
                  className="long-short-example__entry"
                />
                <line
                  x1={shadeX}
                  x2={shadeEndX}
                  y1={geometry.yTarget}
                  y2={geometry.yTarget}
                  className="long-short-example__target"
                />
              </g>
            </svg>
          </>
        ) : null}
        <div
          ref={hostRef}
          className="long-short-example__host"
          role="img"
          aria-label={`${direction} position example: entry ${fmt(dataset.entry)}, stop ${fmt(dataset.stopLoss)}, take profit ${fmt(dataset.takeProfit)}`}
        />
      </div>
    </div>
  );
}
