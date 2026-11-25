import type { PatternExample } from "../lesson-types";
import { PATTERN_HEIGHT, PATTERN_WIDTH, layoutPattern } from "../utils/candlePatternLayout";

function PatternFigure({ example }: { example: PatternExample }) {
  const layout = layoutPattern(example);

  return (
    <figure className="pattern-diagram">
      <figcaption className="pattern-diagram__title">{example.title}</figcaption>
      <svg viewBox={`0 0 ${PATTERN_WIDTH} ${PATTERN_HEIGHT}`} role="img" aria-label={example.description}>
        {layout.highlight ? (
          <rect className="pattern-diagram__highlight" rx={6} {...layout.highlight} />
        ) : null}

        {layout.lines.map((line) => (
          <g key={`${line.x1}-${line.y1}-${line.x2}-${line.y2}`}>
            <line className="pattern-diagram__level" x1={line.x1} y1={line.y1} x2={line.x2} y2={line.y2} />
            {line.text ? (
              <text className="pattern-diagram__label" x={line.textX} y={line.textY}>
                {line.text}
              </text>
            ) : null}
          </g>
        ))}

        {layout.candles.map((candle, index) => {
          const tone = candle.bullish ? "bullish" : "bearish";
          return (
            <g key={index}>
              <line
                className={`candle-diagram__wick candle-diagram__wick--${tone}`}
                x1={candle.x}
                x2={candle.x}
                y1={candle.wickTop}
                y2={candle.wickBottom}
              />
              <rect
                className={`candle-diagram__body candle-diagram__body--${tone}`}
                x={candle.bodyX}
                y={candle.bodyY}
                width={candle.bodyWidth}
                height={candle.bodyHeight}
              />
            </g>
          );
        })}

        {layout.labels.map((label) => (
          <text
            key={`${label.text}-${label.x}`}
            className="pattern-diagram__label"
            x={label.x}
            y={label.y}
            textAnchor="middle"
          >
            {label.text}
          </text>
        ))}
      </svg>
    </figure>
  );
}

export default function CandlePatternDiagram({ examples }: { examples: PatternExample[] }) {
  return (
    <div className="pattern-examples">
      {examples.map((example) => (
        <PatternFigure key={example.title} example={example} />
      ))}
    </div>
  );
}
