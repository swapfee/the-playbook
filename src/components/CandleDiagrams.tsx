export interface CandleAnatomyLabels {
  title: string;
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
  note: string;
}

export interface CandleSequenceLabels {
  title: string;
  description: string;
  earlier: string;
  later: string;
  closed: string;
  forming: string;
  note: string;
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
      <line className="candle-diagram__wick" x1={x} x2={x} y1={Y_HIGH} y2={Y_LOW} />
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
      <figcaption className="candle-diagram__title">{labels.title}</figcaption>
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
      <p className="candle-diagram__note">{labels.note}</p>
    </figure>
  );
}

interface SequenceCandle {
  open: number;
  high: number;
  low: number;
  close: number;
}

const SEQUENCE: readonly SequenceCandle[] = [
  { open: 40, high: 52, low: 34, close: 48 },
  { open: 48, high: 60, low: 44, close: 56 },
  { open: 56, high: 62, low: 46, close: 50 },
  { open: 50, high: 58, low: 45, close: 55 },
  { open: 55, high: 70, low: 52, close: 66 },
  { open: 66, high: 78, low: 63, close: 73 },
];

const SEQ_PRICE_MIN = 30;
const SEQ_PRICE_MAX = 80;
const SEQ_Y_TOP = 40;
const SEQ_Y_BOTTOM = 280;
const SEQ_START_X = 70;
const SEQ_STEP = 100;
const SEQ_BODY_HALF = 22;

function priceToY(price: number) {
  const ratio = (price - SEQ_PRICE_MIN) / (SEQ_PRICE_MAX - SEQ_PRICE_MIN);
  return SEQ_Y_BOTTOM - ratio * (SEQ_Y_BOTTOM - SEQ_Y_TOP);
}

export function CandleSequenceDiagram({ labels }: { labels: CandleSequenceLabels }) {
  const lastIndex = SEQUENCE.length - 1;
  const closedStart = SEQ_START_X - SEQ_BODY_HALF - 4;
  const closedEnd = SEQ_START_X + (lastIndex - 1) * SEQ_STEP + SEQ_BODY_HALF + 4;
  const formingCenter = SEQ_START_X + lastIndex * SEQ_STEP;

  return (
    <figure className="candle-diagram">
      <figcaption className="candle-diagram__title">{labels.title}</figcaption>
      <svg viewBox="0 0 640 360" role="img" aria-label={labels.description}>
        <text className="candle-diagram__label" x={44} y={26} textAnchor="start">
          {labels.earlier}
        </text>
        <text className="candle-diagram__label" x={596} y={26} textAnchor="end">
          {labels.later}
        </text>
        <line className="candle-diagram__leader" x1={126} x2={534} y1={19} y2={19} />
        <polyline className="candle-diagram__arrow" points="526,13 536,19 526,25" />

        {SEQUENCE.map((candle, index) => {
          const x = SEQ_START_X + index * SEQ_STEP;
          const bullish = candle.close >= candle.open;
          const forming = index === lastIndex;
          const bodyTop = priceToY(Math.max(candle.open, candle.close));
          const bodyBottom = priceToY(Math.min(candle.open, candle.close));
          const bodyClass = bullish ? "candle-diagram__body--bullish" : "candle-diagram__body--bearish";

          return (
            <g key={index} className={forming ? "candle-diagram__forming" : undefined}>
              <line
                className="candle-diagram__wick"
                x1={x}
                x2={x}
                y1={priceToY(candle.high)}
                y2={priceToY(candle.low)}
              />
              <rect
                className={`candle-diagram__body ${forming ? "candle-diagram__body--forming" : bodyClass}`}
                x={x - SEQ_BODY_HALF}
                y={bodyTop}
                width={SEQ_BODY_HALF * 2}
                height={Math.max(2, bodyBottom - bodyTop)}
              />
            </g>
          );
        })}

        <path className="candle-diagram__bracket" d={`M ${closedStart} 300 V 308 H ${closedEnd} V 300`} />
        <path
          className="candle-diagram__bracket"
          d={`M ${formingCenter - SEQ_BODY_HALF - 4} 300 V 308 H ${formingCenter + SEQ_BODY_HALF + 4} V 300`}
        />
        <text
          className="candle-diagram__label"
          x={(closedStart + closedEnd) / 2}
          y={340}
          textAnchor="middle"
        >
          {labels.closed}
        </text>
        <text className="candle-diagram__label" x={formingCenter} y={340} textAnchor="middle">
          {labels.forming}
        </text>
      </svg>
      <p className="candle-diagram__note">{labels.note}</p>
    </figure>
  );
}
