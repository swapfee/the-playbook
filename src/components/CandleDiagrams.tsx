export interface CandleAnatomyLabels {
  description: string;
  bullish: string;
  bearish: string;
  high: string;
  low: string;
  open: string;
  close: string;
  upperWick: string;
  body: string;
  lowerWick: string;
}

const BULL_X = 170;
const BEAR_X = 470;
const BODY_HALF = 32;
const Y_HIGH = 64;
const Y_BODY_TOP = 134;
const Y_BODY_BOTTOM = 274;
const Y_LOW = 344;

function Leader({ x1, x2, y }: { x1: number; x2: number; y: number }) {
  return <line className="candle-diagram__leader" x1={x1} x2={x2} y1={y} y2={y} />;
}

function AnatomyCandle({ x, bullish }: { x: number; bullish: boolean }) {
  return (
    <g>
      <line
        className={`candle-diagram__wick ${bullish ? "candle-diagram__wick--bullish" : "candle-diagram__wick--bearish"}`}
        x1={x}
        x2={x}
        y1={Y_HIGH}
        y2={Y_LOW}
      />
      <rect
        className={`candle-diagram__body ${bullish ? "candle-diagram__body--bullish" : "candle-diagram__body--bearish"}`}
        x={x - BODY_HALF}
        y={Y_BODY_TOP}
        width={BODY_HALF * 2}
        height={Y_BODY_BOTTOM - Y_BODY_TOP}
      />
    </g>
  );
}

export function CandleAnatomyDiagram({ labels }: { labels: CandleAnatomyLabels }) {
  const inner: Array<{ y: number; text: string; width: number }> = [
    { y: (Y_HIGH + Y_BODY_TOP) / 2, text: labels.upperWick, width: 104 },
    { y: (Y_BODY_TOP + Y_BODY_BOTTOM) / 2, text: labels.body, width: 48 },
    { y: (Y_BODY_BOTTOM + Y_LOW) / 2, text: labels.lowerWick, width: 104 },
  ];

  return (
    <figure className="candle-diagram">
      <svg viewBox="0 0 640 380" role="img" aria-label={labels.description}>
        <text className="candle-diagram__heading" x={BULL_X} y={26} textAnchor="middle">
          {labels.bullish}
        </text>
        <text className="candle-diagram__heading" x={BEAR_X} y={26} textAnchor="middle">
          {labels.bearish}
        </text>

        <AnatomyCandle x={BULL_X} bullish />
        <AnatomyCandle x={BEAR_X} bullish={false} />

        {[
          { y: Y_HIGH, text: labels.high, to: BULL_X },
          { y: Y_BODY_TOP, text: labels.close, to: BULL_X - BODY_HALF },
          { y: Y_BODY_BOTTOM, text: labels.open, to: BULL_X - BODY_HALF },
          { y: Y_LOW, text: labels.low, to: BULL_X },
        ].map((row) => (
          <g key={`bull-${row.text}`}>
            <Leader x1={104} x2={row.to} y={row.y} />
            <text className="candle-diagram__label" x={96} y={row.y + 7} textAnchor="end">
              {row.text}
            </text>
          </g>
        ))}

        {[
          { y: Y_HIGH, text: labels.high, to: BEAR_X },
          { y: Y_BODY_TOP, text: labels.open, to: BEAR_X + BODY_HALF },
          { y: Y_BODY_BOTTOM, text: labels.close, to: BEAR_X + BODY_HALF },
          { y: Y_LOW, text: labels.low, to: BEAR_X },
        ].map((row) => (
          <g key={`bear-${row.text}`}>
            <Leader x1={536} x2={row.to} y={row.y} />
            <text className="candle-diagram__label" x={544} y={row.y + 7} textAnchor="start">
              {row.text}
            </text>
          </g>
        ))}

        {inner.map((row) => (
          <g key={row.text}>
            <Leader x1={BULL_X + 6} x2={320 - row.width / 2 - 8} y={row.y} />
            <Leader x1={320 + row.width / 2 + 8} x2={BEAR_X - 6} y={row.y} />
            <text
              className="candle-diagram__label candle-diagram__label--part"
              x={320}
              y={row.y + 7}
              textAnchor="middle"
            >
              {row.text}
            </text>
          </g>
        ))}
      </svg>
    </figure>
  );
}
