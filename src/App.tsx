"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import BranchedMenu, {
  type BranchedMenuChild,
  type BranchedMenuItem,
} from "./components/BranchedMenu";
import MarketStructureChart from "./components/MarketStructureChart";
import PresentationGlow from "./components/PresentationGlow";
import StopLossChart from "./components/StopLossChart";
import TakeProfitChart from "./components/TakeProfitChart";
import RetracementReversalChart from "./components/RetracementReversalChart";
import LongShortExampleChart from "./components/LongShortExampleChart";
import TradePlaybackChart from "./components/TradePlaybackChart";
import { BEARISH_STRUCTURE, BULLISH_STRUCTURE } from "./data/marketStructureData";

const SLIDE_ORDER = [
  "cover",
  "contents",
  "what-is-trading",
  "how-a-trade-works",
  "three-ways-to-analyze-a-market",
  "bullish-bearish",
  "long-short",
  "bid-ask",
  "spread",
  "lot-size",
  "lot-size-continued",
  "stop-loss",
  "take-profit",
  "leverage",
  "margin",
  "retracement-reversal",
  "why-fundamentals-matter",
  "gdp-gross-domestic-product",
  "inflation",
  "fomc-monetary-policy-interest-rates",
  "nonfarm-payrolls-nfp",
  "consumer-price-index-cpi",
  "where-to-find-news",
] as const;
type SlideId = (typeof SLIDE_ORDER)[number];

const unavailable = (value: string, label: string): BranchedMenuChild => ({
  value,
  label,
  disabled: true,
  status: "Unavailable",
});

const CONTENT_SECTIONS: BranchedMenuItem[] = [
  {
    label: "01 — Foundations",
    children: [
      {
        value: "what-is-trading",
        label: "What Is Trading?",
        slideId: "what-is-trading",
      },
      {
        value: "how-a-trade-works",
        label: "How a Trade Works",
        slideId: "how-a-trade-works",
      },
      {
        value: "three-ways-to-analyze-a-market",
        label: "Three Ways to Analyze a Market",
        slideId: "three-ways-to-analyze-a-market",
      },
    ],
  },
  {
    label: "02 — Trading Terminology",
    children: [
      {
        value: "bullish-bearish",
        label: "Bullish & Bearish",
        slideId: "bullish-bearish",
      },
      {
        value: "long-short",
        label: "Long & Short",
        slideId: "long-short",
      },
      {
        value: "bid-ask",
        label: "Bid & Ask",
        slideId: "bid-ask",
      },
      {
        value: "understanding-spread",
        label: "Spread",
        slideId: "spread",
      },
      {
        value: "understanding-lot-size",
        label: "Lot Size",
        slideId: "lot-size",
      },
      {
        value: "lot-size-comparisons",
        label: "Lot Size (Continued)",
        slideId: "lot-size-continued",
      },
      {
        value: "stop-loss",
        label: "Stop Loss",
        slideId: "stop-loss",
      },
      {
        value: "take-profit",
        label: "Take Profit",
        slideId: "take-profit",
      },
      {
        value: "leverage",
        label: "Leverage",
        slideId: "leverage",
      },
      {
        value: "margin",
        label: "Margin",
        slideId: "margin",
      },
      {
        value: "retracement-reversal",
        label: "Retracement & Reversal",
        slideId: "retracement-reversal",
      },
    ],
  },
  {
    label: "03 — Fundamentals",
    children: [
      {
        value: "why-fundamentals-matter",
        label: "Why Fundamentals Matter",
        slideId: "why-fundamentals-matter",
      },
      {
        value: "gdp-gross-domestic-product",
        label: "GDP (Gross Domestic Product)",
        slideId: "gdp-gross-domestic-product",
      },
      {
        value: "inflation",
        label: "Inflation",
        slideId: "inflation",
      },
      {
        value: "fomc-monetary-policy-interest-rates",
        label: "FOMC: Monetary Policy & Interest Rates",
        slideId: "fomc-monetary-policy-interest-rates",
      },
      {
        value: "nonfarm-payrolls-nfp",
        label: "Nonfarm Payrolls (NFP)",
        slideId: "nonfarm-payrolls-nfp",
      },
      {
        value: "consumer-price-index-cpi",
        label: "Consumer Price Index (CPI)",
        slideId: "consumer-price-index-cpi",
      },
      {
        value: "where-to-find-news",
        label: "Where to Find News",
        slideId: "where-to-find-news",
      },
    ],
  },
  {
    label: "04 — Top Down Analysis",
    children: [
      unavailable("reading-market-direction", "Reading Market Direction"),
      unavailable("support-resistance", "Support & Resistance"),
      unavailable("breakout", "Breakout"),
      unavailable("retest", "Retest"),
      unavailable("continuation", "Continuation"),
    ],
  },
  {
    label: "05 — Planning & Execution",
    children: [
      {
        value: "planning-execution-coming-soon",
        label: "Coming soon",
        disabled: true,
      },
    ],
  },
  {
    label: "06 — Risk & Discipline",
    children: [
      {
        value: "risk-discipline-coming-soon",
        label: "Coming soon",
        disabled: true,
      },
    ],
  },
  {
    label: "07 — Trading in Practice",
    children: [
      {
        value: "trading-practice-coming-soon",
        label: "Coming soon",
        disabled: true,
      },
    ],
  },
];

function AnimatedWords({ words, startDelay }: { words: string[]; startDelay: number }) {
  return words.map((word, index) => (
    <span key={`${word}-${index}`}>
      <span className="animated-word" style={{ animationDelay: `${startDelay + index * 0.15}s` }}>
        {word}
      </span>
      {index < words.length - 1 ? " " : null}
    </span>
  ));
}

export default function App() {
  const [slide, setSlide] = useState<SlideId>("cover");
  const [lastLesson, setLastLesson] = useState<SlideId | "">("");
  const stageRef = useRef<HTMLDivElement>(null);
  const slideIndex = SLIDE_ORDER.indexOf(slide);

  const goToSlide = useCallback((nextSlide: SlideId) => {
    setSlide(nextSlide);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target;
      if (target instanceof Element) {
        if (target.closest(".branched-menu")) return;
        const tag = target.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
        if (tag === "A" || target.closest("a")) return;
        if (target instanceof HTMLElement && target.isContentEditable) return;
      }

      if (event.key === "ArrowRight" || event.key === "PageDown" || event.key === " ") {
        event.preventDefault();
        setSlide(
          (current) =>
            SLIDE_ORDER[Math.min(SLIDE_ORDER.length - 1, SLIDE_ORDER.indexOf(current) + 1)],
        );
      }

      if (event.key === "ArrowLeft" || event.key === "PageUp") {
        event.preventDefault();
        setSlide((current) => SLIDE_ORDER[Math.max(0, SLIDE_ORDER.indexOf(current) - 1)]);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (slide !== "cover" && slide !== "contents") setLastLesson(slide);
  }, [slide]);

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, left: 0, behavior: reduceMotion ? "auto" : "instant" });
    const activeSlide = stageRef.current?.querySelector<HTMLElement>(".slide--active");
    if (activeSlide) activeSlide.scrollTop = 0;
  }, [slide]);

  const activeSlideForMenu = slide === "contents" ? lastLesson : slide;
  const activeLesson =
    CONTENT_SECTIONS.flatMap((section) => section.children ?? []).find(
      (item) => item.slideId === activeSlideForMenu,
    )?.value ?? "";

  const selectLesson = (_value: string, item: BranchedMenuChild) => {
    if (item.slideId && SLIDE_ORDER.includes(item.slideId as SlideId))
      goToSlide(item.slideId as SlideId);
  };

  return (
    <main className="presentation-shell">
      <div
        ref={stageRef}
        className="presentation-stage"
        aria-label={`Slide ${slideIndex + 1} of ${SLIDE_ORDER.length}`}
      >
        <PresentationGlow containerRef={stageRef} />

        <section
          className={`slide cover-slide ${slide === "cover" ? "slide--active" : ""}`}
          aria-hidden={slide !== "cover"}
        >
          <p className="presenter">PRESENTED BY: @himnotwho</p>

          <div className="cover-content">
            <h1 className="cover-title">
              <span>
                <AnimatedWords words={["The", "Playbook"]} startDelay={0} />
              </span>
            </h1>
            <div className="cover-hairline" />
            <p className="cover-subtitle">
              <AnimatedWords
                words={["FOUNDATIONS ·", "ANALYSIS ·", "EXECUTION"]}
                startDelay={1.4}
              />
            </p>
          </div>

          <button className="begin-control" type="button" onClick={() => goToSlide("contents")}>
            <span>Begin</span>
            <span aria-hidden="true" className="begin-arrow">
              →
            </span>
          </button>
        </section>

        <section
          className={`slide contents-slide ${slide === "contents" ? "slide--active" : ""}`}
          aria-hidden={slide !== "contents"}
        >
          <header className="contents-header">
            <p className="contents-eyebrow">THE PLAYBOOK</p>
            <h2>Contents</h2>
          </header>
          <div className="contents-menu-region">
            <BranchedMenu
              items={CONTENT_SECTIONS}
              defaultOpen={0}
              activeValue={activeLesson}
              onSelect={selectLesson}
              color="#d4d4d4"
              accentColor="#ffffff"
              lineColor="#404040"
              width={980}
              rowHeight={44}
              indent={56}
              trunk={16}
              radius={10}
              lineWidth={1.5}
              fontSize={24}
              drawDuration={400}
              foldDuration={300}
              visible={slide === "contents"}
            />
          </div>
          <footer className="contents-footer">
            <button className="back-control" type="button" onClick={() => goToSlide("cover")}>
              <span aria-hidden="true">←</span>
              <span>Back</span>
            </button>
          </footer>
        </section>

        <section
          id="what-is-trading"
          className={`slide lesson-slide ${slide === "what-is-trading" ? "slide--active" : ""}`}
          aria-hidden={slide !== "what-is-trading"}
          aria-labelledby="what-is-trading-title"
        >
          <div className="lesson-content">
            <h2 id="what-is-trading-title">What Is Trading?</h2>
            <p>
              Trading involves buying and selling financial instruments such as stocks, bonds,
              commodities, currencies, futures, and options. Your goal is to benefit from price
              movements over short or long periods of time. You can buy when you expect prices to
              rise or take a short position when you expect prices to fall. You analyze market
              structure to evaluate your planned positions, while economic calendars help you track
              scheduled news events that may influence your trade decisions and risk management.
            </p>
          </div>
          <footer className="lesson-footer">
            <div className="lesson-footer__group">
              <button className="back-control" type="button" onClick={() => goToSlide("contents")}>
                <span aria-hidden="true">←</span>
                <span>Contents</span>
              </button>
            </div>
            <button
              className="next-control"
              type="button"
              onClick={() => goToSlide("how-a-trade-works")}
            >
              <span>Next</span>
              <span aria-hidden="true">→</span>
            </button>
          </footer>
        </section>

        <section
          id="how-a-trade-works"
          className={`slide lesson-slide trade-lesson-slide ${slide === "how-a-trade-works" ? "slide--active" : ""}`}
          aria-hidden={slide !== "how-a-trade-works"}
          aria-labelledby="how-a-trade-works-title"
        >
          <div className="trade-lesson-layout">
            <div className="lesson-content trade-lesson-copy">
              <h2 id="how-a-trade-works-title">How a Trade Works</h2>
              <p>
                A trade begins when you choose an instrument, decide how much to trade, and place an
                order through your broker or trading platform. Once the order is filled, the
                position is open, and its value changes as the market moves. Closing the position
                determines the profit or loss based on the entry price, exit price, and position
                size. For example, a sell position on gold (XAUUSD) opened at 3,972.72 with a size
                of 0.14 lots and closed at 3,936.67 produced a profit of 504.70 before trading costs
                because the price fell.
              </p>
            </div>
            <TradePlaybackChart active={slide === "how-a-trade-works"} />
          </div>
          <footer className="lesson-footer">
            <div className="lesson-footer__group">
              <button
                className="back-control"
                type="button"
                onClick={() => goToSlide("what-is-trading")}
              >
                <span aria-hidden="true">←</span>
                <span>Previous</span>
              </button>
              <button className="back-control" type="button" onClick={() => goToSlide("contents")}>
                <span>Contents</span>
              </button>
            </div>
            <button
              className="next-control"
              type="button"
              onClick={() => goToSlide("three-ways-to-analyze-a-market")}
            >
              <span>Next</span>
              <span aria-hidden="true">→</span>
            </button>
          </footer>
        </section>

        <section
          id="three-ways-to-analyze-a-market"
          className={`slide lesson-slide analysis-lesson-slide ${slide === "three-ways-to-analyze-a-market" ? "slide--active" : ""}`}
          aria-hidden={slide !== "three-ways-to-analyze-a-market"}
          aria-labelledby="three-ways-title"
        >
          <div className="lesson-content analysis-lesson-content">
            <h2 id="three-ways-title">Three Ways to Analyze a Market</h2>
            <div className="analysis-list">
              <section className="analysis-item">
                <span className="analysis-item__number">
                  01
                </span>
                <div>
                  <h3>Technical Analysis</h3>
                  <p>
                    Studies price charts, market structure, and patterns to assess potential price
                    movements. This includes reading candlesticks and identifying support and
                    resistance.
                  </p>
                </div>
              </section>
              <section className="analysis-item">
                <span className="analysis-item__number">
                  02
                </span>
                <div>
                  <h3>Fundamental Analysis</h3>
                  <p>
                    Examines economic conditions, interest rates, news, and world events that can
                    influence prices. Economic calendars help traders track scheduled announcements
                    that may affect the market.
                  </p>
                </div>
              </section>
              <section className="analysis-item">
                <span className="analysis-item__number">
                  03
                </span>
                <div>
                  <h3>Sentiment Analysis</h3>
                  <p>
                    Looks at how traders, analysts, and other market participants feel about the
                    market. These views can be bullish or bearish, but opinions alone do not
                    determine price direction. The goal is to understand those expectations while
                    paying attention to what the market is actually showing.
                  </p>
                </div>
              </section>
            </div>
          </div>
          <footer className="lesson-footer">
            <div className="lesson-footer__group">
              <button
                className="back-control"
                type="button"
                onClick={() => goToSlide("how-a-trade-works")}
              >
                <span aria-hidden="true">←</span>
                <span>Previous</span>
              </button>
              <button className="back-control" type="button" onClick={() => goToSlide("contents")}>
                <span>Contents</span>
              </button>
            </div>
            <button
              className="next-control"
              type="button"
              onClick={() => goToSlide("bullish-bearish")}
            >
              <span>Next</span>
              <span aria-hidden="true">→</span>
            </button>
          </footer>
        </section>

        <section
          id="bullish-bearish"
          className={`slide lesson-slide structure-lesson-slide ${slide === "bullish-bearish" ? "slide--active" : ""}`}
          aria-hidden={slide !== "bullish-bearish"}
          aria-labelledby="bullish-bearish-title"
        >
          <div className="structure-lesson-layout">
            <div className="lesson-content structure-lesson-copy">
              <h2 id="bullish-bearish-title">Bullish &amp; Bearish</h2>
              <p>
                Bullish describes an expectation that prices will rise, while bearish describes an
                expectation that prices will fall. These terms can also describe the direction of a
                market over a particular period. A market may appear bullish on one timeframe and
                bearish on another, so the timeframe provides important context.
              </p>
            </div>
            <div className="market-structure-examples">
              <div className="market-structure-examples__charts">
                <MarketStructureChart
                  title="BULLISH"
                  dataset={BULLISH_STRUCTURE}
                  active={slide === "bullish-bearish"}
                />
                <MarketStructureChart
                  title="BEARISH"
                  dataset={BEARISH_STRUCTURE}
                  active={slide === "bullish-bearish"}
                />
              </div>
            </div>
          </div>
          <footer className="lesson-footer">
            <div className="lesson-footer__group">
              <button
                className="back-control"
                type="button"
                onClick={() => goToSlide("three-ways-to-analyze-a-market")}
              >
                <span aria-hidden="true">←</span>
                <span>Previous</span>
              </button>
              <button className="back-control" type="button" onClick={() => goToSlide("contents")}>
                <span>Contents</span>
              </button>
            </div>
            <button className="next-control" type="button" onClick={() => goToSlide("long-short")}>
              <span>Next</span>
              <span aria-hidden="true">→</span>
            </button>
          </footer>
        </section>

        <section
          id="long-short"
          className={`slide lesson-slide long-short-lesson-slide ${slide === "long-short" ? "slide--active" : ""}`}
          aria-hidden={slide !== "long-short"}
          aria-labelledby="long-short-title"
        >
          <div className="long-short-lesson-layout">
            <div className="lesson-content long-short-lesson-copy">
              <h2 id="long-short-title">Long &amp; Short</h2>
              <p>
                Going long means opening a position that benefits when price rises. Going short
                means opening a position that benefits when price falls. For example, a long
                position on gold benefits from an increase after entry, while a short position
                benefits from a decrease. Movement in the opposite direction creates a loss.
              </p>
            </div>
            <LongShortExampleChart active={slide === "long-short"} />
          </div>
          <footer className="lesson-footer">
            <div className="lesson-footer__group">
              <button
                className="back-control"
                type="button"
                onClick={() => goToSlide("bullish-bearish")}
              >
                <span aria-hidden="true">←</span>
                <span>Previous</span>
              </button>
              <button className="back-control" type="button" onClick={() => goToSlide("contents")}>
                <span>Contents</span>
              </button>
            </div>
            <button className="next-control" type="button" onClick={() => goToSlide("bid-ask")}>
              <span>Next</span>
              <span aria-hidden="true">→</span>
            </button>
          </footer>
        </section>

        <section
          id="bid-ask"
          className={`slide lesson-slide bid-ask-lesson-slide ${slide === "bid-ask" ? "slide--active" : ""}`}
          aria-hidden={slide !== "bid-ask"}
          aria-labelledby="bid-ask-title"
        >
          <div className="bid-ask-lesson-layout">
            <div className="lesson-content bid-ask-lesson-copy">
              <h2 id="bid-ask-title">Bid &amp; Ask</h2>
              <p>
                The bid is the price available to sell, while the ask is the price available to buy.
                A buy position generally opens at the ask and closes at the bid. A sell position
                generally opens at the bid and closes at the ask. The difference between these two
                prices is called the spread.
              </p>
            </div>
            <div className="quote-example" aria-label="Illustrative gold bid and ask quotes">
              <h3>GOLD · XAUUSD</h3>
              <div className="quote-example__quotes">
                <div className="quote-group">
                  <span>SELL / BID</span>
                  <strong>3,972.50</strong>
                </div>
                <div className="quote-group">
                  <span>BUY / ASK</span>
                  <strong>3,972.80</strong>
                </div>
              </div>
            </div>
          </div>
          <footer className="lesson-footer">
            <div className="lesson-footer__group">
              <button
                className="back-control"
                type="button"
                onClick={() => goToSlide("long-short")}
              >
                <span aria-hidden="true">←</span>
                <span>Previous</span>
              </button>
              <button className="back-control" type="button" onClick={() => goToSlide("contents")}>
                <span>Contents</span>
              </button>
            </div>
            <button className="next-control" type="button" onClick={() => goToSlide("spread")}>
              <span>Next</span>
              <span aria-hidden="true">→</span>
            </button>
          </footer>
        </section>

        <section
          id="spread"
          className={`slide lesson-slide bid-ask-lesson-slide ${slide === "spread" ? "slide--active" : ""}`}
          aria-hidden={slide !== "spread"}
          aria-labelledby="spread-title"
        >
          <div className="bid-ask-lesson-layout">
            <div className="lesson-content bid-ask-lesson-copy">
              <h2 id="spread-title">Spread</h2>
              <p>
                Spread is the difference between the bid and ask prices. It is a trading cost that
                varies with market conditions and can widen during major news events or periods of
                lower liquidity.
              </p>
            </div>
            <div className="quote-example" aria-label="Illustrative gold spread calculation">
              <h3>GOLD · XAUUSD</h3>
              <div className="quote-example__quotes">
                <div className="quote-group">
                  <span>SELL / BID</span>
                  <strong>3,972.50</strong>
                </div>
                <div className="quote-group">
                  <span>BUY / ASK</span>
                  <strong>3,972.80</strong>
                </div>
              </div>
              <div className="quote-calculation" aria-label="Spread calculation">
                <span className="quote-calculation__operator" aria-hidden="true">
                  &nbsp;
                </span>
                <strong className="quote-calculation__value">3,972.80</strong>
                <span className="quote-calculation__label">Ask</span>
                <span className="quote-calculation__operator" aria-hidden="true">
                  −
                </span>
                <strong className="quote-calculation__value">3,972.50</strong>
                <span className="quote-calculation__label">Bid</span>
                <div className="quote-calculation__divider" aria-hidden="true" />
                <span className="quote-calculation__operator" aria-hidden="true">
                  &nbsp;
                </span>
                <strong className="quote-calculation__value">0.30</strong>
                <span className="quote-calculation__label">Spread</span>
              </div>
            </div>
          </div>
          <footer className="lesson-footer">
            <div className="lesson-footer__group">
              <button className="back-control" type="button" onClick={() => goToSlide("bid-ask")}>
                <span aria-hidden="true">←</span>
                <span>Previous</span>
              </button>
              <button className="back-control" type="button" onClick={() => goToSlide("contents")}>
                <span>Contents</span>
              </button>
            </div>
            <button className="next-control" type="button" onClick={() => goToSlide("lot-size")}>
              <span>Next</span>
              <span aria-hidden="true">→</span>
            </button>
          </footer>
        </section>

        <section
          id="lot-size"
          className={`slide lesson-slide bid-ask-lesson-slide lot-size-lesson-slide ${slide === "lot-size" ? "slide--active" : ""}`}
          aria-hidden={slide !== "lot-size"}
          aria-labelledby="lot-size-title"
        >
          <div className="bid-ask-lesson-layout">
            <div className="lesson-content bid-ask-lesson-copy">
              <h2 id="lot-size-title">Lot Size</h2>
              <p>
                Lot size describes the volume of a trade. A larger position produces a larger gain
                or loss from the same price movement. The quantity represented by one lot depends on
                the instrument’s contract specifications, so the lot size must be considered
                alongside the contract size to understand the position’s exposure.
              </p>
            </div>
            <div className="lot-size-example" aria-label="Illustrative gold lot size calculation">
              <h3>GOLD · XAUUSD</h3>
              <div className="lot-size-example__assumption">
                <span>Contract size</span>
                <strong>1.00 lot = 100 troy ounces</strong>
              </div>
              <div className="lot-size-selected">
                <span>Position size</span>
                <strong>0.14 LOTS</strong>
                <div className="lot-size-selected__calculation">
                  <span>0.14 × 100 =</span>
                  <strong>14</strong>
                </div>
                <p>TROY OUNCES OF EXPOSURE</p>
              </div>
              <table className="lot-size-comparison">
                <thead>
                  <tr>
                    <th>Type</th>
                    <th>Lot volume</th>
                    <th>Gold exposure</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Standard</td>
                    <td>1.00 lot</td>
                    <td>100 troy ounces</td>
                  </tr>
                  <tr>
                    <td>Mini</td>
                    <td>0.10 lot</td>
                    <td>10 troy ounces</td>
                  </tr>
                  <tr>
                    <td>Micro</td>
                    <td>0.01 lot</td>
                    <td>1 troy ounce</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          <footer className="lesson-footer">
            <div className="lesson-footer__group">
              <button className="back-control" type="button" onClick={() => goToSlide("spread")}>
                <span aria-hidden="true">←</span>
                <span>Previous</span>
              </button>
              <button className="back-control" type="button" onClick={() => goToSlide("contents")}>
                <span>Contents</span>
              </button>
            </div>
            <button
              className="next-control"
              type="button"
              onClick={() => goToSlide("lot-size-continued")}
            >
              <span>Next</span>
              <span aria-hidden="true">→</span>
            </button>
          </footer>
        </section>

        <section
          id="lot-size-continued"
          className={`slide lesson-slide bid-ask-lesson-slide lot-size-continued-slide ${slide === "lot-size-continued" ? "slide--active" : ""}`}
          aria-hidden={slide !== "lot-size-continued"}
          aria-labelledby="lot-size-continued-title"
        >
          <div className="bid-ask-lesson-layout">
            <div className="lesson-content bid-ask-lesson-copy">
              <h2 id="lot-size-continued-title">Lot Size (Continued)</h2>
              <p>
                Lot size affects how much you gain or lose when price moves. Even with the same entry
                and exit prices, a larger lot size produces a larger profit or loss. Increasing your
                trade size increases both your potential reward and your risk.
              </p>
            </div>
            <div
              className="lot-size-continued-example"
              aria-label="Illustrative gold lot size outcome comparison"
            >
              <h3>GOLD · XAUUSD</h3>
              <p className="lot-size-continued-example__supporting">
                Same price movement. Different position sizes.
              </p>
              <div className="lot-size-continued-example__contract">
                <span>Contract size</span>
                <strong>1.00 lot = 100 troy ounces</strong>
              </div>
              <table className="lot-size-outcomes">
                <thead>
                  <tr>
                    <th>Lot size</th>
                    <th>Gold exposure</th>
                    <th>$1 favorable move</th>
                    <th>$1 unfavorable move</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>1.00</td>
                    <td>100 troy ounces</td>
                    <td>+$100</td>
                    <td>−$100</td>
                  </tr>
                  <tr>
                    <td>0.10</td>
                    <td>10 troy ounces</td>
                    <td>+$10</td>
                    <td>−$10</td>
                  </tr>
                  <tr>
                    <td>0.01</td>
                    <td>1 troy ounce</td>
                    <td>+$1</td>
                    <td>−$1</td>
                  </tr>
                </tbody>
              </table>
              <p className="lot-size-outcomes__formula">
                Price movement × troy ounces of exposure = profit or loss
              </p>
            </div>
          </div>
          <footer className="lesson-footer">
            <div className="lesson-footer__group">
              <button className="back-control" type="button" onClick={() => goToSlide("lot-size")}>
                <span aria-hidden="true">←</span>
                <span>Previous</span>
              </button>
              <button className="back-control" type="button" onClick={() => goToSlide("contents")}>
                <span>Contents</span>
              </button>
            </div>
            <button className="next-control" type="button" onClick={() => goToSlide("stop-loss")}>
              <span>Next</span>
              <span aria-hidden="true">→</span>
            </button>
          </footer>
        </section>

        <section
          id="stop-loss"
          className={`slide lesson-slide stop-loss-lesson-slide ${slide === "stop-loss" ? "slide--active" : ""}`}
          aria-hidden={slide !== "stop-loss"}
          aria-labelledby="stop-loss-title"
        >
          <div className="stop-loss-lesson-layout">
            <div className="lesson-content stop-loss-lesson-copy">
              <h2 id="stop-loss-title">Stop Loss</h2>
              <p>
                A stop loss sets the level where a trade should close if price moves against the
                position. It helps manage risk based on how much you are comfortable losing, while
                also taking your position size (lot size) into account. During fast market movements
                or price gaps, the trade may close at a different price than the level set.
              </p>
            </div>
            <div className="stop-loss-example">
              <StopLossChart active={slide === "stop-loss"} />
              <div className="stop-loss-calculation">
                <div>
                  <span>Price movement against the trade</span>
                  <strong>4,010.00 − 4,000.00 = 10.00</strong>
                </div>
                <div>
                  <span>Position exposure</span>
                  <strong>0.10 lots × 100 troy ounces = 10 troy ounces</strong>
                </div>
                <div>
                  <span>Illustrated loss</span>
                  <strong>10.00 × 10 troy ounces = $100</strong>
                </div>
                <p>LOSS BEFORE COSTS</p>
              </div>
            </div>
          </div>
          <footer className="lesson-footer">
            <div className="lesson-footer__group">
              <button
                className="back-control"
                type="button"
                onClick={() => goToSlide("lot-size-continued")}
              >
                <span aria-hidden="true">←</span>
                <span>Previous</span>
              </button>
              <button className="back-control" type="button" onClick={() => goToSlide("contents")}>
                <span>Contents</span>
              </button>
            </div>
            <button className="next-control" type="button" onClick={() => goToSlide("take-profit")}>
              <span>Next</span>
              <span aria-hidden="true">→</span>
            </button>
          </footer>
        </section>

        <section
          id="take-profit"
          className={`slide lesson-slide take-profit-lesson-slide ${slide === "take-profit" ? "slide--active" : ""}`}
          aria-hidden={slide !== "take-profit"}
          aria-labelledby="take-profit-title"
        >
          <div className="stop-loss-lesson-layout">
            <div className="lesson-content stop-loss-lesson-copy">
              <h2 id="take-profit-title">Take Profit</h2>
              <p>
                A take profit sets the level where your trade should close to secure a profit when
                price moves in your favor. It allows you to plan your exit ahead of time without
                having to watch the market constantly. Price may reverse before reaching your
                target, so a profit is not guaranteed.
              </p>
            </div>
            <div className="stop-loss-example">
              <TakeProfitChart active={slide === "take-profit"} />
              <div className="stop-loss-calculation">
                <div>
                  <span>Favorable price movement</span>
                  <strong>4,000.00 − 3,980.00 = 20.00</strong>
                </div>
                <div>
                  <span>Position exposure</span>
                  <strong>0.10 lots × 100 troy ounces = 10 troy ounces</strong>
                </div>
                <div>
                  <span>Illustrated profit</span>
                  <strong>20.00 × 10 troy ounces = $200</strong>
                </div>
                <p>PROFIT BEFORE COSTS</p>
              </div>
            </div>
          </div>
          <footer className="lesson-footer">
            <div className="lesson-footer__group">
              <button
                className="back-control"
                type="button"
                onClick={() => goToSlide("stop-loss")}
              >
                <span aria-hidden="true">←</span>
                <span>Previous</span>
              </button>
              <button className="back-control" type="button" onClick={() => goToSlide("contents")}>
                <span>Contents</span>
              </button>
            </div>
            <button className="next-control" type="button" onClick={() => goToSlide("leverage")}>
              <span>Next</span>
              <span aria-hidden="true">→</span>
            </button>
          </footer>
        </section>

        <section
          id="leverage"
          className={`slide lesson-slide leverage-lesson-slide ${slide === "leverage" ? "slide--active" : ""}`}
          aria-hidden={slide !== "leverage"}
          aria-labelledby="leverage-title"
        >
          <div className="lesson-content leverage-lesson-copy">
            <h2 id="leverage-title">Leverage</h2>
            <p>
              Leverage allows you to control a larger position with a smaller amount of your own
              funds, known as margin. It reduces the margin required to open a position, but it
              does not reduce your exposure to price movements. Your profit or loss still depends on
              your position size and how far price moves. Having access to more leverage does not
              mean you need to open a larger trade.
            </p>
          </div>
          <footer className="lesson-footer">
            <div className="lesson-footer__group">
              <button
                className="back-control"
                type="button"
                onClick={() => goToSlide("take-profit")}
              >
                <span aria-hidden="true">←</span>
                <span>Previous</span>
              </button>
              <button className="back-control" type="button" onClick={() => goToSlide("contents")}>
                <span>Contents</span>
              </button>
            </div>
            <button className="next-control" type="button" onClick={() => goToSlide("margin")}>
              <span>Next</span>
              <span aria-hidden="true">→</span>
            </button>
          </footer>
        </section>

        <section
          id="margin"
          className={`slide lesson-slide margin-lesson-slide ${slide === "margin" ? "slide--active" : ""}`}
          aria-hidden={slide !== "margin"}
          aria-labelledby="margin-title"
        >
          <div className="lesson-content margin-lesson-copy">
            <h2 id="margin-title">Margin</h2>
            <p>
              Margin is the amount of your account funds your broker requires you to set aside to
              open and maintain a leveraged position. The amount required depends on your position
              size, leverage, and your broker’s requirements. Margin is not a trading fee or the
              maximum amount you can lose. While your position is open, those funds are committed to
              supporting the trade.
            </p>
          </div>
          <footer className="lesson-footer">
            <div className="lesson-footer__group">
              <button
                className="back-control"
                type="button"
                onClick={() => goToSlide("leverage")}
              >
                <span aria-hidden="true">←</span>
                <span>Previous</span>
              </button>
              <button className="back-control" type="button" onClick={() => goToSlide("contents")}>
                <span>Contents</span>
              </button>
            </div>
            <button
              className="next-control"
              type="button"
              onClick={() => goToSlide("retracement-reversal")}
            >
              <span>Next</span>
              <span aria-hidden="true">→</span>
            </button>
          </footer>
        </section>

        <section
          id="retracement-reversal"
          className={`slide lesson-slide retracement-reversal-lesson-slide ${slide === "retracement-reversal" ? "slide--active" : ""}`}
          aria-hidden={slide !== "retracement-reversal"}
          aria-labelledby="retracement-reversal-title"
        >
          <div className="retracement-reversal-lesson-layout">
            <div className="lesson-content retracement-reversal-lesson-copy">
              <h2 id="retracement-reversal-title">Retracement &amp; Reversal</h2>
              <p>
                A retracement is a temporary move against the current trend. You see price pull back
                before continuing in its original direction, while the main trend structure remains
                intact.
              </p>
              <p>
                A reversal is a change in the overall trend direction. You look for a shift in market
                structure, such as an uptrend breaking a previous higher low and developing lower highs
                and lower lows. One opposing candle or a single break alone does not establish a
                reversal.
              </p>
            </div>
            <RetracementReversalChart active={slide === "retracement-reversal"} />
          </div>
          <footer className="lesson-footer">
            <div className="lesson-footer__group">
              <button
                className="back-control"
                type="button"
                onClick={() => goToSlide("margin")}
              >
                <span aria-hidden="true">←</span>
                <span>Previous</span>
              </button>
              <button className="back-control" type="button" onClick={() => goToSlide("contents")}>
                <span>Contents</span>
              </button>
            </div>
            <button
              className="next-control"
              type="button"
              onClick={() => goToSlide("why-fundamentals-matter")}
            >
              <span>Next</span>
              <span aria-hidden="true">→</span>
            </button>
          </footer>
        </section>

        <section
          id="why-fundamentals-matter"
          className={`slide lesson-slide why-fundamentals-matter-slide ${slide === "why-fundamentals-matter" ? "slide--active" : ""}`}
          aria-hidden={slide !== "why-fundamentals-matter"}
          aria-labelledby="why-fundamentals-matter-title"
        >
          <div className="lesson-content fundamentals-lesson-copy">
            <h2 id="why-fundamentals-matter-title">Why Fundamentals Matter</h2>
            <p>
              Fundamentals help you understand how economic conditions, central bank decisions, and
              major news events can influence the market. Following these developments gives you
              context for price movements and helps you make more informed trading decisions.
            </p>
            <p>
              Before you trade, check which economic announcements are scheduled and when they will
              be released. Major announcements can cause rapid price movements and wider spreads.
              Even when a result seems positive or negative, the market may react differently from
              what you expect.
            </p>
          </div>
          <footer className="lesson-footer">
            <div className="lesson-footer__group">
              <button
                className="back-control"
                type="button"
                onClick={() => goToSlide("retracement-reversal")}
              >
                <span aria-hidden="true">←</span>
                <span>Previous</span>
              </button>
              <button className="back-control" type="button" onClick={() => goToSlide("contents")}>
                <span>Contents</span>
              </button>
            </div>
            <button
              className="next-control"
              type="button"
              onClick={() => goToSlide("gdp-gross-domestic-product")}
            >
              <span>Next</span>
              <span aria-hidden="true">→</span>
            </button>
          </footer>
        </section>

        <section
          id="gdp-gross-domestic-product"
          className={`slide lesson-slide gdp-lesson-slide ${slide === "gdp-gross-domestic-product" ? "slide--active" : ""}`}
          aria-hidden={slide !== "gdp-gross-domestic-product"}
          aria-labelledby="gdp-gross-domestic-product-title"
        >
          <div className="lesson-content fundamentals-lesson-copy">
            <h2 id="gdp-gross-domestic-product-title">GDP (Gross Domestic Product)</h2>
            <p>
              Gross Domestic Product (GDP) measures the total value of final goods and services produced
              within a country over a specific period. You use it to understand the size of an economy
              and whether its output is growing or shrinking. Real GDP adjusts for inflation, helping
              you distinguish changes in production from changes in prices.
            </p>
            <p>
              When GDP data is released, compare the reported growth rate with the forecast and the
              previous reading. This helps you assess whether economic activity is stronger or weaker
              than expected. Do not assume a stronger result automatically means a currency will rise,
              or a weaker result means it will fall. The market’s reaction also depends on what was
              already expected and the wider economic conditions.
            </p>
          </div>
          <footer className="lesson-footer">
            <div className="lesson-footer__group">
              <button
                className="back-control"
                type="button"
                onClick={() => goToSlide("why-fundamentals-matter")}
              >
                <span aria-hidden="true">←</span>
                <span>Previous</span>
              </button>
              <button className="back-control" type="button" onClick={() => goToSlide("contents")}>
                <span>Contents</span>
              </button>
            </div>
            <button className="next-control" type="button" onClick={() => goToSlide("inflation")}>
              <span>Next</span>
              <span aria-hidden="true">→</span>
            </button>
          </footer>
        </section>

        <section
          id="inflation"
          className={`slide lesson-slide inflation-lesson-slide ${slide === "inflation" ? "slide--active" : ""}`}
          aria-hidden={slide !== "inflation"}
          aria-labelledby="inflation-title"
        >
          <div className="lesson-content fundamentals-lesson-copy">
            <h2 id="inflation-title">Inflation</h2>
            <p>
              Inflation is the rate at which the overall price of goods and services increases over time.
              As prices rise, your money buys less, reducing your purchasing power. When inflation slows
              but remains positive, prices are still increasing, just at a slower pace.
            </p>
            <p>
              You follow inflation because it helps you understand changes in living costs and the
              economic conditions central banks consider when making interest rate decisions. Inflation
              reports can influence market expectations, but a higher or lower reading does not
              guarantee that price will move in a particular direction.
            </p>
          </div>
          <footer className="lesson-footer">
            <div className="lesson-footer__group">
              <button
                className="back-control"
                type="button"
                onClick={() => goToSlide("gdp-gross-domestic-product")}
              >
                <span aria-hidden="true">←</span>
                <span>Previous</span>
              </button>
              <button className="back-control" type="button" onClick={() => goToSlide("contents")}>
                <span>Contents</span>
              </button>
            </div>
            <button
              className="next-control"
              type="button"
              onClick={() => goToSlide("fomc-monetary-policy-interest-rates")}
            >
              <span>Next</span>
              <span aria-hidden="true">→</span>
            </button>
          </footer>
        </section>

        <section
          id="fomc-monetary-policy-interest-rates"
          className={`slide lesson-slide fomc-lesson-slide ${slide === "fomc-monetary-policy-interest-rates" ? "slide--active" : ""}`}
          aria-hidden={slide !== "fomc-monetary-policy-interest-rates"}
          aria-labelledby="fomc-monetary-policy-interest-rates-title"
        >
          <div className="lesson-content fundamentals-lesson-copy">
            <h2 id="fomc-monetary-policy-interest-rates-title">
              FOMC: Monetary Policy &amp; Interest Rates
            </h2>
            <p>
              The Federal Open Market Committee (FOMC) makes monetary policy decisions for the United
              States Federal Reserve. Its goals include maximum employment and stable prices. You follow
              its decisions because they influence borrowing costs, financial conditions, and
              expectations across the markets.
            </p>
            <p>
              One of its main tools is the target range for the federal funds rate. Higher interest rates
              generally make borrowing more expensive and help slow spending and inflation. Lower rates
              generally make borrowing less expensive and support economic activity.
            </p>
            <p>
              When you follow an FOMC announcement, pay attention to the rate decision and the
              explanation of the economic outlook. The guidance about future policy can matter as much
              as the decision itself. Compare the announcement with market expectations rather than
              assuming a rate increase or decrease guarantees a particular price direction.
            </p>
          </div>
          <footer className="lesson-footer">
            <div className="lesson-footer__group">
              <button
                className="back-control"
                type="button"
                onClick={() => goToSlide("inflation")}
              >
                <span aria-hidden="true">←</span>
                <span>Previous</span>
              </button>
              <button className="back-control" type="button" onClick={() => goToSlide("contents")}>
                <span>Contents</span>
              </button>
            </div>
            <button
              className="next-control"
              type="button"
              onClick={() => goToSlide("nonfarm-payrolls-nfp")}
            >
              <span>Next</span>
              <span aria-hidden="true">→</span>
            </button>
          </footer>
        </section>

        <section
          id="nonfarm-payrolls-nfp"
          className={`slide lesson-slide nfp-lesson-slide ${slide === "nonfarm-payrolls-nfp" ? "slide--active" : ""}`}
          aria-hidden={slide !== "nonfarm-payrolls-nfp"}
          aria-labelledby="nonfarm-payrolls-nfp-title"
        >
          <div className="lesson-content fundamentals-lesson-copy">
            <h2 id="nonfarm-payrolls-nfp-title">Nonfarm Payrolls (NFP)</h2>
            <p>
              Nonfarm Payrolls (NFP) measures the monthly change in jobs on U.S. nonfarm payrolls. It is
              published by the Bureau of Labor Statistics as part of the Employment Situation report. You
              use it to assess whether employers are adding or cutting jobs and how the labor market is
              developing.
            </p>
            <p>
              When you review the release, compare the payroll change with the forecast and check revisions
              to previous months. You also look at wage growth and the unemployment rate for a broader
              understanding of employment conditions. The unemployment rate is a separate measure, not the
              NFP figure itself.
            </p>
            <p>
              Employment data can influence expectations for Federal Reserve policy and lead to sharp
              movements in the U.S. dollar, gold, and other markets. A stronger or weaker result does not
              guarantee a particular price direction. Check the scheduled release time and consider the full
              report rather than relying only on the headline number.
            </p>
          </div>
          <footer className="lesson-footer">
            <div className="lesson-footer__group">
              <button
                className="back-control"
                type="button"
                onClick={() => goToSlide("fomc-monetary-policy-interest-rates")}
              >
                <span aria-hidden="true">←</span>
                <span>Previous</span>
              </button>
              <button className="back-control" type="button" onClick={() => goToSlide("contents")}>
                <span>Contents</span>
              </button>
            </div>
            <button
              className="next-control"
              type="button"
              onClick={() => goToSlide("consumer-price-index-cpi")}
            >
              <span>Next</span>
              <span aria-hidden="true">→</span>
            </button>
          </footer>
        </section>

        <section
          id="consumer-price-index-cpi"
          className={`slide lesson-slide cpi-lesson-slide ${slide === "consumer-price-index-cpi" ? "slide--active" : ""}`}
          aria-hidden={slide !== "consumer-price-index-cpi"}
          aria-labelledby="consumer-price-index-cpi-title"
        >
          <div className="lesson-content fundamentals-lesson-copy">
            <h2 id="consumer-price-index-cpi-title">Consumer Price Index (CPI)</h2>
            <p>
              The Consumer Price Index (CPI) measures the average change over time in the prices urban
              consumers pay for a basket of goods and services. In the United States, it is published
              monthly by the Bureau of Labor Statistics. You use changes in the index to track consumer
              inflation.
            </p>
            <p>
              When you review CPI, distinguish between the monthly change and the change over the past
              year. Headline CPI includes all categories, while core CPI excludes food and energy to help
              you assess price pressures beyond those often volatile categories.
            </p>
            <p>
              Compare the reported figures with the forecasts and previous readings. You follow CPI
              because it can influence expectations for Federal Reserve policy and trigger market
              reactions. A higher or lower result alone does not tell you which direction to trade.
            </p>
          </div>
          <footer className="lesson-footer">
            <div className="lesson-footer__group">
              <button
                className="back-control"
                type="button"
                onClick={() => goToSlide("nonfarm-payrolls-nfp")}
              >
                <span aria-hidden="true">←</span>
                <span>Previous</span>
              </button>
              <button className="back-control" type="button" onClick={() => goToSlide("contents")}>
                <span>Contents</span>
              </button>
            </div>
            <button
              className="next-control"
              type="button"
              onClick={() => goToSlide("where-to-find-news")}
            >
              <span>Next</span>
              <span aria-hidden="true">→</span>
            </button>
          </footer>
        </section>

        <section
          id="where-to-find-news"
          className={`slide lesson-slide where-to-find-news-lesson-slide ${slide === "where-to-find-news" ? "slide--active" : ""}`}
          aria-hidden={slide !== "where-to-find-news"}
          aria-labelledby="where-to-find-news-title"
        >
          <div className="lesson-content fundamentals-lesson-copy">
            <h2 id="where-to-find-news-title">Where to Find News</h2>
            <p>
              You can use the Forex Factory calendar to track upcoming economic announcements, their
              scheduled times, and their expected market impact. Before you trade, confirm the calendar’s
              time zone and review the events relevant to your market. After a release, compare the actual
              result with the forecast and previous reading.
            </p>
            <p>
              Yahoo Finance and Bloomberg help you follow financial news and broader economic developments.
              Bloomberg requires a subscription for much of its coverage. Use these resources to stay
              informed, while keeping in mind that forecasts and commentary do not guarantee how the market
              will react.
            </p>
            <ul className="fundamentals-news-resources">
              <li>
                <a
                  href="https://www.forexfactory.com/calendar"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Forex Factory — Economic calendar
                </a>
              </li>
              <li>
                <a href="https://finance.yahoo.com/" target="_blank" rel="noopener noreferrer">
                  Yahoo Finance — Financial news
                </a>
              </li>
              <li>
                <a href="https://www.bloomberg.com/" target="_blank" rel="noopener noreferrer">
                  Bloomberg — Financial news (subscription-based)
                </a>
              </li>
            </ul>
          </div>
          <footer className="lesson-footer">
            <div className="lesson-footer__group">
              <button
                className="back-control"
                type="button"
                onClick={() => goToSlide("consumer-price-index-cpi")}
              >
                <span aria-hidden="true">←</span>
                <span>Previous</span>
              </button>
              <button className="back-control" type="button" onClick={() => goToSlide("contents")}>
                <span>Contents</span>
              </button>
            </div>
            <button
              className="next-control"
              type="button"
              disabled
              aria-label="Next lesson unavailable"
            >
              <span>Next</span>
              <span aria-hidden="true">→</span>
            </button>
          </footer>
        </section>
      </div>
    </main>
  );
}
