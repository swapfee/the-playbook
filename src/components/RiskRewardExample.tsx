import { useEffect, useMemo, useRef, useState } from "react";
import {
  CandlestickSeries,
  ColorType,
  CrosshairMode,
  createChart,
  type ISeriesApi,
  type Logical,
} from "lightweight-charts";
import type { PresentationChartData } from "../presentation-data";
import { fitCandleSequenceToPlot, labelReservePx } from "../utils/chartTimeScale";
import { getCandleColors } from "../utils/candleColors";
import {
  calculateLongRiskReward,
  formatMoney,
  formatNumber,
  formatPrice,
} from "../utils/riskReward";

interface RiskRewardExampleProps {
  active?: boolean;
  example: PresentationChartData["riskToReward"];
}

interface Geometry {
  width: number;
  height: number;
  timeWidth: number;
  x0: number;
  x1: number;
  yEntry: number;
  yStop: number;
  yTarget: number;
}

export default function RiskRewardExample({ active = true, example }: RiskRewardExampleProps) {
  const dataset = example.long;
  const figures = useMemo(
    () =>
      calculateLongRiskReward(
        dataset.entry,
        dataset.stopLoss,
        dataset.takeProfit,
        example.exposureOunces,
      ),
    [dataset.entry, dataset.stopLoss, dataset.takeProfit, example.exposureOunces],
  );

  const plotRef = useRef<HTMLDivElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const seriesRef = useRef<ISeriesApi<"Candlestick"> | null>(null);
  const fitLockRef = useRef(false);
  const [geometry, setGeometry] = useState<Geometry | null>(null);

  useEffect(() => {
    if (!active) {
      setGeometry(null);
      return;
    }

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
        vertLine: { color: "rgba(255, 255, 255, 0.16)", labelBackgroundColor: "#3a3b40" },
        horzLine: { color: "rgba(255, 255, 255, 0.16)", labelBackgroundColor: "#3a3b40" },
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
          minValue: Math.min(...dataset.data.map((bar) => bar.low), dataset.stopLoss) - 4,
          maxValue: Math.max(...dataset.data.map((bar) => bar.high), dataset.takeProfit) + 4,
        },
      }),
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

      const xStart = timeScale.logicalToCoordinate(dataset.entryIndex as Logical);
      const xEnd = timeScale.logicalToCoordinate(dataset.takeProfitIndex as Logical);
      const yEntry = seriesApi.priceToCoordinate(figures.entry);
      const yStop = seriesApi.priceToCoordinate(figures.stopLoss);
      const yTarget = seriesApi.priceToCoordinate(figures.takeProfit);
      if (xStart === null || xEnd === null || yEntry === null || yStop === null || yTarget === null) {
        return;
      }

      const next: Geometry = {
        width,
        height,
        timeWidth,
        x0: Math.min(xStart, xEnd),
        x1: Math.max(xStart, xEnd),
        yEntry,
        yStop,
        yTarget,
      };
      setGeometry((prev) =>
        prev &&
        prev.width === next.width &&
        prev.height === next.height &&
        prev.timeWidth === next.timeWidth &&
        prev.x0 === next.x0 &&
        prev.x1 === next.x1 &&
        prev.yEntry === next.yEntry &&
        prev.yStop === next.yStop &&
        prev.yTarget === next.yTarget
          ? prev
          : next,
      );
    };

    const fitAndOverlay = () => {
      if (fitLockRef.current) return;
      fitLockRef.current = true;

      const width = plot.clientWidth;
      const height = plot.clientHeight;
      if (!seriesRef.current || width <= 0 || height <= 0) {
        fitLockRef.current = false;
        return;
      }

      seriesRef.current.setData(dataset.data);
      chart.resize(Math.floor(width), Math.floor(height));
      fitCandleSequenceToPlot(chart, {
        barCount: dataset.data.length,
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
  }, [active, dataset, figures]);

  const labelRight = geometry ? geometry.width - geometry.timeWidth + 6 : 0;
  const shadeWidth = geometry ? Math.max(0, geometry.x1 - geometry.x0) : 0;

  return (
    <div className="long-short-example risk-reward-example">
      <div ref={plotRef} className="long-short-example__plot">
        {geometry ? (
          <>
            <svg
              className="long-short-example__overlay long-short-example__overlay--areas"
              viewBox={`0 0 ${geometry.width} ${geometry.height}`}
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <defs>
                <clipPath id="risk-reward-area-clip">
                  <rect x={0} y={0} width={geometry.timeWidth} height={geometry.height} />
                </clipPath>
              </defs>
              <g clipPath="url(#risk-reward-area-clip)">
                <rect
                  className="risk-reward-example__zone risk-reward-example__zone--risk"
                  x={geometry.x0}
                  y={geometry.yEntry}
                  width={shadeWidth}
                  height={Math.max(0, geometry.yStop - geometry.yEntry)}
                />
                <rect
                  className="risk-reward-example__zone risk-reward-example__zone--reward"
                  x={geometry.x0}
                  y={geometry.yTarget}
                  width={shadeWidth}
                  height={Math.max(0, geometry.yEntry - geometry.yTarget)}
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
                <clipPath id="risk-reward-line-clip">
                  <rect x={0} y={0} width={geometry.timeWidth} height={geometry.height} />
                </clipPath>
              </defs>
              <g clipPath="url(#risk-reward-line-clip)">
                <line
                  x1={geometry.x0}
                  x2={geometry.x1}
                  y1={geometry.yStop}
                  y2={geometry.yStop}
                  className="long-short-example__stop"
                />
                <line
                  x1={geometry.x0}
                  x2={geometry.x1}
                  y1={geometry.yEntry}
                  y2={geometry.yEntry}
                  className="long-short-example__entry"
                />
                <line
                  x1={geometry.x0}
                  x2={geometry.x1}
                  y1={geometry.yTarget}
                  y2={geometry.yTarget}
                  className="long-short-example__target"
                />
              </g>
            </svg>
            <div className="risk-reward-example__labels" aria-hidden="true">
              <span
                className="risk-reward-example__label risk-reward-example__label--target"
                style={{ top: geometry.yTarget + 3, right: labelRight }}
              >
                Take Profit<span className="risk-reward-example__price"> {formatPrice(figures.takeProfit)}</span>
              </span>
              <span
                className="risk-reward-example__label risk-reward-example__label--entry"
                style={{ top: geometry.yEntry - 3, right: labelRight, transform: "translateY(-100%)" }}
              >
                Entry<span className="risk-reward-example__price"> {formatPrice(figures.entry)}</span>
              </span>
              <span
                className="risk-reward-example__label risk-reward-example__label--stop"
                style={{ top: geometry.yStop - 3, right: labelRight, transform: "translateY(-100%)" }}
              >
                Stop Loss<span className="risk-reward-example__price"> {formatPrice(figures.stopLoss)}</span>
              </span>
            </div>
          </>
        ) : null}
        <div
          ref={hostRef}
          className="long-short-example__host"
          role="img"
          aria-label={`Long position example: entry ${formatPrice(figures.entry)}, stop loss ${formatPrice(figures.stopLoss)}, take profit ${formatPrice(figures.takeProfit)}`}
        />
      </div>

      <div className="risk-reward-calc">
        <dl className="risk-reward-calc__rows">
          <div className="risk-reward-calc__row">
            <dt>Risk distance</dt>
            <dd>
              {formatNumber(figures.entry)} − {formatNumber(figures.stopLoss)} ={" "}
              <strong>{formatNumber(figures.riskDistance)}</strong>
            </dd>
          </div>
          <div className="risk-reward-calc__row">
            <dt>Reward distance</dt>
            <dd>
              {formatNumber(figures.takeProfit)} − {formatNumber(figures.entry)} ={" "}
              <strong>{formatNumber(figures.rewardDistance)}</strong>
            </dd>
          </div>
          <div className="risk-reward-calc__row">
            <dt>Risk-to-reward</dt>
            <dd>
              {formatNumber(figures.riskDistance)}:{formatNumber(figures.rewardDistance)} ={" "}
              <strong>1:{formatNumber(figures.ratio)}</strong>
            </dd>
          </div>
        </dl>

        <p className="risk-reward-calc__lead">
          Assuming {figures.lots.toFixed(2)} lot represents {formatNumber(figures.exposureOunces)}{" "}
          ounces of gold for this example:
        </p>
        <dl className="risk-reward-calc__rows">
          <div className="risk-reward-calc__row">
            <dt>Planned risk</dt>
            <dd>
              {formatNumber(figures.exposureOunces)} ounces × {formatMoney(figures.riskDistance)} ={" "}
              <strong className="risk-reward-calc__risk">{formatMoney(figures.plannedRisk)}</strong>
            </dd>
          </div>
          <div className="risk-reward-calc__row">
            <dt>Potential reward</dt>
            <dd>
              {formatNumber(figures.exposureOunces)} ounces × {formatMoney(figures.rewardDistance)} ={" "}
              <strong className="risk-reward-calc__reward">{formatMoney(figures.potentialReward)}</strong>
            </dd>
          </div>
        </dl>
        <p className="risk-reward-calc__note">
          Before trading costs. Actual exits can differ from the plan.
        </p>
      </div>
    </div>
  );
}
