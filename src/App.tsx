"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  PATTERN_LESSON_IDS,
  READING_LESSON_IDS,
  SLIDE_ORDER,
  type LessonId,
  type PresentationShell,
  type SlideId,
} from "./lesson-types";
import { useLessons } from "./hooks/use-lessons";
import { clearProtectedClientState, useInactivityGuard } from "./hooks/use-inactivity";
import { TIMED_OUT_LOGIN_PATH } from "../lib/auth/inactivity-config";
import { useSignOut } from "../lib/auth/use-sign-out";
import BranchedMenu, {
  type BranchedMenuChild,
  type BranchedMenuItem,
} from "./components/BranchedMenu";
import { AnimateIcon } from "@/components/animate-ui/icons/icon";
import { LogOut } from "@/components/ui/icons-log-out";
import PresentationGlow from "./components/PresentationGlow";
import RetracementReversalChart from "./components/RetracementReversalChart";
import RiskRewardExample from "./components/RiskRewardExample";
import TradePlaybackChart from "./components/TradePlaybackChart";
import MuxLesson from "./components/MuxLesson";
import LessonDescription from "./components/LessonDescription";
import LessonSection from "./components/LessonSection";
import { CandleAnatomyDiagram } from "./components/CandleDiagrams";
import ReadingCandlesChart from "./components/ReadingCandlesChart";
import CandlePatternDiagram from "./components/CandlePatternDiagram";

export type AppProps = {
  shell: PresentationShell;
  menuItems: BranchedMenuItem[];
};

// Video lessons share one layout; each is a signed Mux video with optional description text.
const VIDEO_LESSONS = [
  { id: "support-resistance", titleIndex: 247, labelIndex: 248 },
  {
    id: "top-down-analysis",
    titleIndex: 249,
    labelIndex: 250,
    extraVideo: { videoId: "top-down-analysis-part-two", labelIndex: 255 },
  },
  { id: "continuation-execution", titleIndex: 251, labelIndex: 252 },
  { id: "backtesting", titleIndex: 253, labelIndex: 254 },
] as const satisfies readonly {
  id: LessonId;
  titleIndex: number;
  labelIndex: number;
  extraVideo?: { videoId: string; labelIndex: number };
}[];

// The cover is the public landing page at "/", so the playbook starts at the contents.
const FIRST_SLIDE_INDEX = SLIDE_ORDER.indexOf("contents");

// The open lesson lives in the URL hash, so a refresh lands on the same lesson.
// Anything missing, unknown, or not part of the playbook opens the contents.
function readSlideFromHash(): SlideId {
  let id = "";
  try {
    id = decodeURIComponent(window.location.hash.slice(1));
  } catch {
    return "contents";
  }
  const index = SLIDE_ORDER.indexOf(id as SlideId);
  return index > FIRST_SLIDE_INDEX ? SLIDE_ORDER[index] : "contents";
}

function writeSlideToHash(slide: SlideId) {
  const { pathname, search } = window.location;
  window.history.replaceState(window.history.state, "", slide === "contents" ? `${pathname}${search}` : `#${slide}`);
}

export default function App({ shell, menuItems }: AppProps) {
  const router = useRouter();
  const { signOut, pending: signingOut } = useSignOut();
  const { lessons, states, open, close } = useLessons();
  const [initialSlide] = useState(readSlideFromHash);
  const [slide, setSlide] = useState<SlideId>(initialSlide);
  const [lastLesson, setLastLesson] = useState<SlideId | "">("");
  const slideRef = useRef<SlideId>(initialSlide);

  const expireSession = useCallback(() => {
    close();
    clearProtectedClientState();
    window.location.replace(TIMED_OUT_LOGIN_PATH);
  }, [close]);
  useInactivityGuard(expireSession);

  useEffect(() => {
    open(initialSlide);
  }, [open, initialSlide]);
  const stageRef = useRef<HTMLDivElement>(null);
  const slideIndex = SLIDE_ORDER.indexOf(slide) - FIRST_SLIDE_INDEX;
  const slideCount = SLIDE_ORDER.length - FIRST_SLIDE_INDEX;

  const goToSlide = useCallback(
    (nextSlide: SlideId) => {
      if (slideRef.current === nextSlide) return;
      slideRef.current = nextSlide;
      setSlide(nextSlide);
      writeSlideToHash(nextSlide);
      open(nextSlide);
    },
    [open],
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target;
      if (target instanceof Element) {
        if (target.closest(".branched-menu, .video-lesson__player")) return;
        const tag = target.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
        if (tag === "A" || target.closest("a")) return;
        if (target instanceof HTMLElement && target.isContentEditable) return;
      }

      const current = SLIDE_ORDER.indexOf(slideRef.current);

      if (event.key === "ArrowRight" || event.key === "PageDown" || event.key === " ") {
        event.preventDefault();
        goToSlide(SLIDE_ORDER[Math.min(SLIDE_ORDER.length - 1, current + 1)]);
      }

      if (event.key === "ArrowLeft" || event.key === "PageUp") {
        event.preventDefault();
        goToSlide(SLIDE_ORDER[Math.max(FIRST_SLIDE_INDEX, current - 1)]);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [goToSlide]);

  useEffect(() => {
    if (slide !== "cover" && slide !== "contents") setLastLesson(slide);
  }, [slide]);

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, left: 0, behavior: reduceMotion ? "auto" : "instant" });
    const activeSlide = stageRef.current?.querySelector<HTMLElement>(".slide--active");
    if (activeSlide) activeSlide.scrollTop = 0;
  }, [slide]);

  const menuLessons = menuItems.flatMap((section) => section.children ?? []);
  const activeSlideForMenu = slide === "contents" ? lastLesson : slide;
  const activeLesson = menuLessons.find((item) => item.slideId === activeSlideForMenu)?.value ?? "";

  const selectLesson = (_value: string, item: BranchedMenuChild) => {
    if (item.slideId && SLIDE_ORDER.includes(item.slideId as SlideId))
      goToSlide(item.slideId as SlideId);
  };

  // Loaded lessons are dropped from memory before the session ends.
  const handleSignOut = () => {
    close();
    void signOut();
  };

  const lessonProps = <K extends LessonId>(id: K) => {
    const index = SLIDE_ORDER.indexOf(id);
    return {
      id,
      active: slide === id,
      lesson: lessons[id],
      state: states[id] ?? ("idle" as const),
      label: menuLessons.find((item) => item.slideId === id)?.label ?? "",
      nav: shell.nav,
      previousId: SLIDE_ORDER[index - 1],
      nextId: SLIDE_ORDER[index + 1] ?? null,
      onNavigate: goToSlide,
      onRetry: open,
    };
  };

  return (
    <main className="presentation-shell">
      <div
        ref={stageRef}
        className="presentation-stage"
        aria-label={`Slide ${slideIndex + 1} of ${slideCount}`}
      >
        <PresentationGlow containerRef={stageRef} />
        <header className="presentation-account" aria-label="Account controls">
          <AnimateIcon animateOnHover asChild>
            <button
              className="presentation-account__signout"
              type="button"
              onClick={handleSignOut}
              disabled={signingOut}
            >
              <LogOut size={18} aria-hidden="true" />
              <span>Sign out</span>
            </button>
          </AnimateIcon>
        </header>

        <div className="presentation-slides">
        <section
          className={`slide contents-slide ${slide === "contents" ? "slide--active" : ""}`}
          aria-hidden={slide !== "contents"}
        >
          <header className="contents-header">
            <p className="contents-eyebrow">{shell.text[3]}</p>
            <h2>{shell.text[4]}</h2>
          </header>
          <div className="contents-menu-region">
            <BranchedMenu
              items={menuItems}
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
            <button className="back-control" type="button" onClick={() => router.push("/")}>
              <span aria-hidden="true">{shell.text[5]}</span>
              <span>{shell.text[6]}</span>
            </button>
            <button
              className="next-control"
              type="button"
              onClick={() => goToSlide("what-is-trading")}
            >
              <span>{shell.text[11]}</span>
              <span aria-hidden="true">{shell.text[12]}</span>
            </button>
          </footer>
        </section>


        <LessonSection
          {...lessonProps("what-is-trading")}
          className="lesson-slide"
          titleId="what-is-trading-title"
        >
          {({ copy }) => (
            <>
              <div className="lesson-content">
                <h2 id="what-is-trading-title">{copy.text[7]}</h2>
                <p>{copy.text[8]}</p>
              </div>
              <footer className="lesson-footer">
                <div className="lesson-footer__group">
                  <button className="back-control" type="button" onClick={() => goToSlide("contents")}>
                    <span aria-hidden="true">{copy.text[9]}</span>
                    <span>{copy.text[10]}</span>
                  </button>
                </div>
                <button
                  className="next-control"
                  type="button"
                  onClick={() => goToSlide("forex-vs-stocks")}
                >
                  <span>{copy.text[11]}</span>
                  <span aria-hidden="true">{copy.text[12]}</span>
                </button>
              </footer>
            </>
          )}
        </LessonSection>

        <LessonSection
          {...lessonProps("how-a-trade-works")}
          className="lesson-slide trade-lesson-slide"
          titleId="how-a-trade-works-title"
        >
          {({ copy, charts }) => (
            <>
              <div className="trade-lesson-layout">
                <div className="lesson-content trade-lesson-copy">
                  <h2 id="how-a-trade-works-title">{copy.text[13]}</h2>
                  <p>{copy.text[14]}</p>
                </div>
                <TradePlaybackChart
                  active={slide === "how-a-trade-works"}
                  dataset={charts.tradePlayback}
                />
              </div>
              <footer className="lesson-footer">
                <div className="lesson-footer__group">
                  <button
                    className="back-control"
                    type="button"
                    onClick={() => goToSlide("trading-sessions")}
                  >
                    <span aria-hidden="true">{copy.text[15]}</span>
                    <span>{copy.text[16]}</span>
                  </button>
                  <button className="back-control" type="button" onClick={() => goToSlide("contents")}>
                    <span>{copy.text[17]}</span>
                  </button>
                </div>
                <button
                  className="next-control"
                  type="button"
                  onClick={() => goToSlide("three-ways-to-analyze-a-market")}
                >
                  <span>{copy.text[18]}</span>
                  <span aria-hidden="true">{copy.text[19]}</span>
                </button>
              </footer>
            </>
          )}
        </LessonSection>

        <LessonSection
          {...lessonProps("three-ways-to-analyze-a-market")}
          className="lesson-slide analysis-lesson-slide"
          titleId="three-ways-title"
        >
          {({ copy }) => (
            <>
              <div className="lesson-content analysis-lesson-content">
                <h2 id="three-ways-title">{copy.text[20]}</h2>
                <div className="analysis-list">
                  <section className="analysis-item">
                    <span className="analysis-item__number">{copy.text[21]}</span>
                    <div>
                      <h3>{copy.text[22]}</h3>
                      <p>{copy.text[23]}</p>
                    </div>
                  </section>
                  <section className="analysis-item">
                    <span className="analysis-item__number">{copy.text[24]}</span>
                    <div>
                      <h3>{copy.text[25]}</h3>
                      <p>{copy.text[26]}</p>
                    </div>
                  </section>
                  <section className="analysis-item">
                    <span className="analysis-item__number">{copy.text[27]}</span>
                    <div>
                      <h3>{copy.text[28]}</h3>
                      <p>{copy.text[29]}</p>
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
                    <span aria-hidden="true">{copy.text[30]}</span>
                    <span>{copy.text[31]}</span>
                  </button>
                  <button className="back-control" type="button" onClick={() => goToSlide("contents")}>
                    <span>{copy.text[32]}</span>
                  </button>
                </div>
                <button
                  className="next-control"
                  type="button"
                  onClick={() => goToSlide("bullish-bearish")}
                >
                  <span>{copy.text[33]}</span>
                  <span aria-hidden="true">{copy.text[34]}</span>
                </button>
              </footer>
            </>
          )}
        </LessonSection>

        <LessonSection
          {...lessonProps("bullish-bearish")}
          className="lesson-slide structure-lesson-slide"
          titleId="bullish-bearish-title"
        >
          {({ copy }) => (
            <>
              <div className="structure-lesson-layout">
                <div className="lesson-content structure-lesson-copy">
                  <h2 id="bullish-bearish-title">{copy.text[35]}</h2>
                  <p>{copy.text[36]}</p>
                </div>
                <div className="market-structure-examples">
                  <MuxLesson
                    lessonId="bullish-bearish"
                    active={slide === "bullish-bearish"}
                    label={copy.text[35]}
                  />
                </div>
              </div>
              <footer className="lesson-footer">
                <div className="lesson-footer__group">
                  <button
                    className="back-control"
                    type="button"
                    onClick={() => goToSlide("three-ways-to-analyze-a-market")}
                  >
                    <span aria-hidden="true">{copy.text[37]}</span>
                    <span>{copy.text[38]}</span>
                  </button>
                  <button className="back-control" type="button" onClick={() => goToSlide("contents")}>
                    <span>{copy.text[39]}</span>
                  </button>
                </div>
                <button className="next-control" type="button" onClick={() => goToSlide("long-short")}>
                  <span>{copy.text[40]}</span>
                  <span aria-hidden="true">{copy.text[41]}</span>
                </button>
              </footer>
            </>
          )}
        </LessonSection>

        <LessonSection
          {...lessonProps("candlesticks")}
          className="lesson-slide bid-ask-lesson-slide"
          titleId="candlesticks-title"
        >
          {({ copy }) => (
            <>
              <div className="bid-ask-lesson-layout">
                <div className="lesson-content bid-ask-lesson-copy">
                  <h2 id="candlesticks-title">{copy.chartBasics.candlesticks.title}</h2>
                  {copy.chartBasics.candlesticks.paragraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
                <CandleAnatomyDiagram labels={copy.chartBasics.candlesticks.diagram} />
              </div>
              <footer className="lesson-footer">
                <div className="lesson-footer__group">
                  <button
                    className="back-control"
                    type="button"
                    onClick={() => goToSlide("retracement-reversal")}
                  >
                    <span aria-hidden="true">{copy.chartBasics.nav.back}</span>
                    <span>{copy.chartBasics.nav.previous}</span>
                  </button>
                  <button className="back-control" type="button" onClick={() => goToSlide("contents")}>
                    <span>{copy.chartBasics.nav.contents}</span>
                  </button>
                </div>
                <button
                  className="next-control"
                  type="button"
                  onClick={() => goToSlide("reading-candlesticks")}
                >
                  <span>{copy.chartBasics.nav.next}</span>
                  <span aria-hidden="true">{copy.chartBasics.nav.forward}</span>
                </button>
              </footer>
            </>
          )}
        </LessonSection>

        <LessonSection
          {...lessonProps("reading-candlesticks")}
          className="lesson-slide bid-ask-lesson-slide"
          titleId="reading-candlesticks-title"
        >
          {({ copy, charts }) => (
            <>
              <div className="bid-ask-lesson-layout">
                <div className="lesson-content bid-ask-lesson-copy">
                  <h2 id="reading-candlesticks-title">{copy.chartBasics.readingCandlesticks.title}</h2>
                  {copy.chartBasics.readingCandlesticks.paragraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
                <ReadingCandlesChart
                  active={slide === "reading-candlesticks"}
                  dataset={charts.readingCandles}
                />
              </div>
              <footer className="lesson-footer">
                <div className="lesson-footer__group">
                  <button
                    className="back-control"
                    type="button"
                    onClick={() => goToSlide("candlesticks")}
                  >
                    <span aria-hidden="true">{copy.chartBasics.nav.back}</span>
                    <span>{copy.chartBasics.nav.previous}</span>
                  </button>
                  <button className="back-control" type="button" onClick={() => goToSlide("contents")}>
                    <span>{copy.chartBasics.nav.contents}</span>
                  </button>
                </div>
                <button
                  className="next-control"
                  type="button"
                  onClick={() => goToSlide("doji-spinning-top")}
                >
                  <span>{copy.chartBasics.nav.next}</span>
                  <span aria-hidden="true">{copy.chartBasics.nav.forward}</span>
                </button>
              </footer>
            </>
          )}
        </LessonSection>

        {PATTERN_LESSON_IDS.map((id) => {
          const props = lessonProps(id);
          return (
            <LessonSection
              key={id}
              {...props}
              className="lesson-slide bid-ask-lesson-slide"
              titleId={`${id}-title`}
            >
              {({ copy, charts }) => (
                <>
                  <div className="bid-ask-lesson-layout">
                    <div className="lesson-content bid-ask-lesson-copy">
                      <h2 id={`${id}-title`}>{copy.pattern.title}</h2>
                      {copy.pattern.paragraphs.map((paragraph) => (
                        <p key={paragraph}>{paragraph}</p>
                      ))}
                    </div>
                    <CandlePatternDiagram examples={charts.examples} />
                  </div>
                  <footer className="lesson-footer">
                    <div className="lesson-footer__group">
                      <button
                        className="back-control"
                        type="button"
                        onClick={() => goToSlide(props.previousId)}
                      >
                        <span aria-hidden="true">{copy.chartBasics.nav.back}</span>
                        <span>{copy.chartBasics.nav.previous}</span>
                      </button>
                      <button
                        className="back-control"
                        type="button"
                        onClick={() => goToSlide("contents")}
                      >
                        <span>{copy.chartBasics.nav.contents}</span>
                      </button>
                    </div>
                    <button
                      className="next-control"
                      type="button"
                      disabled={!props.nextId}
                      onClick={() => props.nextId && goToSlide(props.nextId)}
                    >
                      <span>{copy.chartBasics.nav.next}</span>
                      <span aria-hidden="true">{copy.chartBasics.nav.forward}</span>
                    </button>
                  </footer>
                </>
              )}
            </LessonSection>
          );
        })}

        <LessonSection
          {...lessonProps("long-short")}
          className="lesson-slide structure-lesson-slide"
          titleId="long-short-title"
        >
          {({ copy }) => (
            <>
              <div className="structure-lesson-layout">
                <div className="lesson-content structure-lesson-copy">
                  <h2 id="long-short-title">{copy.text[42]}</h2>
                  <p>{copy.text[43]}</p>
                </div>
                <div className="market-structure-examples">
                  <MuxLesson
                    lessonId="long-short"
                    active={slide === "long-short"}
                    label={copy.text[42]}
                  />
                </div>
              </div>
              <footer className="lesson-footer">
                <div className="lesson-footer__group">
                  <button
                    className="back-control"
                    type="button"
                    onClick={() => goToSlide("bullish-bearish")}
                  >
                    <span aria-hidden="true">{copy.text[44]}</span>
                    <span>{copy.text[45]}</span>
                  </button>
                  <button className="back-control" type="button" onClick={() => goToSlide("contents")}>
                    <span>{copy.text[46]}</span>
                  </button>
                </div>
                <button className="next-control" type="button" onClick={() => goToSlide("bid-ask")}>
                  <span>{copy.text[47]}</span>
                  <span aria-hidden="true">{copy.text[48]}</span>
                </button>
              </footer>
            </>
          )}
        </LessonSection>

        <LessonSection
          {...lessonProps("bid-ask")}
          className="lesson-slide bid-ask-lesson-slide"
          titleId="bid-ask-title"
        >
          {({ copy }) => (
            <>
              <div className="bid-ask-lesson-layout">
                <div className="lesson-content bid-ask-lesson-copy">
                  <h2 id="bid-ask-title">{copy.text[49]}</h2>
                  <p>{copy.text[50]}</p>
                </div>
                <div className="quote-example" aria-label={copy.attributes[2]}>
                  <h3>{copy.text[51]}</h3>
                  <div className="quote-example__quotes">
                    <div className="quote-group">
                      <span>{copy.text[52]}</span>
                      <strong>{copy.text[53]}</strong>
                    </div>
                    <div className="quote-group">
                      <span>{copy.text[54]}</span>
                      <strong>{copy.text[55]}</strong>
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
                    <span aria-hidden="true">{copy.text[56]}</span>
                    <span>{copy.text[57]}</span>
                  </button>
                  <button className="back-control" type="button" onClick={() => goToSlide("contents")}>
                    <span>{copy.text[58]}</span>
                  </button>
                </div>
                <button className="next-control" type="button" onClick={() => goToSlide("spread")}>
                  <span>{copy.text[59]}</span>
                  <span aria-hidden="true">{copy.text[60]}</span>
                </button>
              </footer>
            </>
          )}
        </LessonSection>

        <LessonSection
          {...lessonProps("spread")}
          className="lesson-slide bid-ask-lesson-slide"
          titleId="spread-title"
        >
          {({ copy }) => (
            <>
              <div className="bid-ask-lesson-layout">
                <div className="lesson-content bid-ask-lesson-copy">
                  <h2 id="spread-title">{copy.text[61]}</h2>
                  <p>{copy.text[62]}</p>
                </div>
                <div className="quote-example" aria-label={copy.attributes[3]}>
                  <h3>{copy.text[63]}</h3>
                  <div className="quote-example__quotes">
                    <div className="quote-group">
                      <span>{copy.text[64]}</span>
                      <strong>{copy.text[65]}</strong>
                    </div>
                    <div className="quote-group">
                      <span>{copy.text[66]}</span>
                      <strong>{copy.text[67]}</strong>
                    </div>
                  </div>
                  <div className="quote-calculation" aria-label={copy.attributes[4]}>
                    <span className="quote-calculation__operator" aria-hidden="true">
                      &nbsp;
                    </span>
                    <strong className="quote-calculation__value">{copy.text[68]}</strong>
                    <span className="quote-calculation__label">{copy.text[69]}</span>
                    <span className="quote-calculation__operator" aria-hidden="true">
                      {copy.text[70]}
                    </span>
                    <strong className="quote-calculation__value">{copy.text[71]}</strong>
                    <span className="quote-calculation__label">{copy.text[72]}</span>
                    <div className="quote-calculation__divider" aria-hidden="true" />
                    <span className="quote-calculation__operator" aria-hidden="true">
                      &nbsp;
                    </span>
                    <strong className="quote-calculation__value">{copy.text[73]}</strong>
                    <span className="quote-calculation__label">{copy.text[74]}</span>
                  </div>
                </div>
              </div>
              <footer className="lesson-footer">
                <div className="lesson-footer__group">
                  <button className="back-control" type="button" onClick={() => goToSlide("bid-ask")}>
                    <span aria-hidden="true">{copy.text[75]}</span>
                    <span>{copy.text[76]}</span>
                  </button>
                  <button className="back-control" type="button" onClick={() => goToSlide("contents")}>
                    <span>{copy.text[77]}</span>
                  </button>
                </div>
                <button className="next-control" type="button" onClick={() => goToSlide("lot-size")}>
                  <span>{copy.text[78]}</span>
                  <span aria-hidden="true">{copy.text[79]}</span>
                </button>
              </footer>
            </>
          )}
        </LessonSection>

        <LessonSection
          {...lessonProps("lot-size")}
          className="lesson-slide bid-ask-lesson-slide lot-size-lesson-slide"
          titleId="lot-size-title"
        >
          {({ copy }) => (
            <>
              <div className="bid-ask-lesson-layout">
                <div className="lesson-content bid-ask-lesson-copy">
                  <h2 id="lot-size-title">{copy.text[80]}</h2>
                  <p>{copy.text[81]}</p>
                </div>
                <div className="lot-size-example" aria-label={copy.attributes[5]}>
                  <h3>{copy.text[82]}</h3>
                  <div className="lot-size-example__assumption">
                    <span>{copy.text[83]}</span>
                    <strong>{copy.text[84]}</strong>
                  </div>
                  <div className="lot-size-selected">
                    <span>{copy.text[85]}</span>
                    <strong>{copy.text[86]}</strong>
                    <div className="lot-size-selected__calculation">
                      <span>{copy.text[87]}</span>
                      <strong>{copy.text[88]}</strong>
                    </div>
                    <p>{copy.text[89]}</p>
                  </div>
                  <table className="lot-size-comparison">
                    <thead>
                      <tr>
                        <th>{copy.text[90]}</th>
                        <th>{copy.text[91]}</th>
                        <th>{copy.text[92]}</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>{copy.text[93]}</td>
                        <td>{copy.text[94]}</td>
                        <td>{copy.text[95]}</td>
                      </tr>
                      <tr>
                        <td>{copy.text[96]}</td>
                        <td>{copy.text[97]}</td>
                        <td>{copy.text[98]}</td>
                      </tr>
                      <tr>
                        <td>{copy.text[99]}</td>
                        <td>{copy.text[100]}</td>
                        <td>{copy.text[101]}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
              <footer className="lesson-footer">
                <div className="lesson-footer__group">
                  <button className="back-control" type="button" onClick={() => goToSlide("spread")}>
                    <span aria-hidden="true">{copy.text[102]}</span>
                    <span>{copy.text[103]}</span>
                  </button>
                  <button className="back-control" type="button" onClick={() => goToSlide("contents")}>
                    <span>{copy.text[104]}</span>
                  </button>
                </div>
                <button
                  className="next-control"
                  type="button"
                  onClick={() => goToSlide("lot-size-continued")}
                >
                  <span>{copy.text[105]}</span>
                  <span aria-hidden="true">{copy.text[106]}</span>
                </button>
              </footer>
            </>
          )}
        </LessonSection>

        <LessonSection
          {...lessonProps("lot-size-continued")}
          className="lesson-slide bid-ask-lesson-slide lot-size-continued-slide"
          titleId="lot-size-continued-title"
        >
          {({ copy }) => (
            <>
              <div className="bid-ask-lesson-layout">
                <div className="lesson-content bid-ask-lesson-copy">
                  <h2 id="lot-size-continued-title">{copy.text[107]}</h2>
                  <p>{copy.text[108]}</p>
                </div>
                <div className="lot-size-continued-example" aria-label={copy.attributes[6]}>
                  <h3>{copy.text[109]}</h3>
                  <p className="lot-size-continued-example__supporting">{copy.text[110]}</p>
                  <div className="lot-size-continued-example__contract">
                    <span>{copy.text[111]}</span>
                    <strong>{copy.text[112]}</strong>
                  </div>
                  <table className="lot-size-outcomes">
                    <thead>
                      <tr>
                        <th>{copy.text[113]}</th>
                        <th>{copy.text[114]}</th>
                        <th>{copy.text[115]}</th>
                        <th>{copy.text[116]}</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>{copy.text[117]}</td>
                        <td>{copy.text[118]}</td>
                        <td>{copy.text[119]}</td>
                        <td>{copy.text[120]}</td>
                      </tr>
                      <tr>
                        <td>{copy.text[121]}</td>
                        <td>{copy.text[122]}</td>
                        <td>{copy.text[123]}</td>
                        <td>{copy.text[124]}</td>
                      </tr>
                      <tr>
                        <td>{copy.text[125]}</td>
                        <td>{copy.text[126]}</td>
                        <td>{copy.text[127]}</td>
                        <td>{copy.text[128]}</td>
                      </tr>
                    </tbody>
                  </table>
                  <p className="lot-size-outcomes__formula">{copy.text[129]}</p>
                </div>
              </div>
              <footer className="lesson-footer">
                <div className="lesson-footer__group">
                  <button className="back-control" type="button" onClick={() => goToSlide("lot-size")}>
                    <span aria-hidden="true">{copy.text[130]}</span>
                    <span>{copy.text[131]}</span>
                  </button>
                  <button className="back-control" type="button" onClick={() => goToSlide("contents")}>
                    <span>{copy.text[132]}</span>
                  </button>
                </div>
                <button className="next-control" type="button" onClick={() => goToSlide("stop-loss")}>
                  <span>{copy.text[133]}</span>
                  <span aria-hidden="true">{copy.text[134]}</span>
                </button>
              </footer>
            </>
          )}
        </LessonSection>

        <LessonSection
          {...lessonProps("stop-loss")}
          className="lesson-slide stop-loss-lesson-slide"
          titleId="stop-loss-title"
        >
          {({ copy }) => (
            <>
              <div className="lesson-content stop-loss-lesson-copy">
                <h2 id="stop-loss-title">{copy.text[135]}</h2>
                <p>{copy.text[136]}</p>
              </div>
              <footer className="lesson-footer">
                <div className="lesson-footer__group">
                  <button
                    className="back-control"
                    type="button"
                    onClick={() => goToSlide("lot-size-continued")}
                  >
                    <span aria-hidden="true">{copy.text[144]}</span>
                    <span>{copy.text[145]}</span>
                  </button>
                  <button className="back-control" type="button" onClick={() => goToSlide("contents")}>
                    <span>{copy.text[146]}</span>
                  </button>
                </div>
                <button className="next-control" type="button" onClick={() => goToSlide("take-profit")}>
                  <span>{copy.text[147]}</span>
                  <span aria-hidden="true">{copy.text[148]}</span>
                </button>
              </footer>
            </>
          )}
        </LessonSection>

        <LessonSection
          {...lessonProps("take-profit")}
          className="lesson-slide take-profit-lesson-slide"
          titleId="take-profit-title"
        >
          {({ copy }) => (
            <>
              <div className="lesson-content stop-loss-lesson-copy take-profit-lesson-copy">
                <h2 id="take-profit-title">{copy.text[149]}</h2>
                <p>{copy.text[150]}</p>
              </div>
              <footer className="lesson-footer">
                <div className="lesson-footer__group">
                  <button className="back-control" type="button" onClick={() => goToSlide("stop-loss")}>
                    <span aria-hidden="true">{copy.text[158]}</span>
                    <span>{copy.text[159]}</span>
                  </button>
                  <button className="back-control" type="button" onClick={() => goToSlide("contents")}>
                    <span>{copy.text[160]}</span>
                  </button>
                </div>
                <button className="next-control" type="button" onClick={() => goToSlide("leverage")}>
                  <span>{copy.text[161]}</span>
                  <span aria-hidden="true">{copy.text[162]}</span>
                </button>
              </footer>
            </>
          )}
        </LessonSection>

        <LessonSection
          {...lessonProps("leverage")}
          className="lesson-slide leverage-lesson-slide"
          titleId="leverage-title"
        >
          {({ copy }) => (
            <>
              <div className="lesson-content leverage-lesson-copy">
                <h2 id="leverage-title">{copy.text[163]}</h2>
                <p>{copy.text[164]}</p>
              </div>
              <footer className="lesson-footer">
                <div className="lesson-footer__group">
                  <button className="back-control" type="button" onClick={() => goToSlide("take-profit")}>
                    <span aria-hidden="true">{copy.text[165]}</span>
                    <span>{copy.text[166]}</span>
                  </button>
                  <button className="back-control" type="button" onClick={() => goToSlide("contents")}>
                    <span>{copy.text[167]}</span>
                  </button>
                </div>
                <button className="next-control" type="button" onClick={() => goToSlide("margin")}>
                  <span>{copy.text[168]}</span>
                  <span aria-hidden="true">{copy.text[169]}</span>
                </button>
              </footer>
            </>
          )}
        </LessonSection>

        <LessonSection
          {...lessonProps("margin")}
          className="lesson-slide margin-lesson-slide"
          titleId="margin-title"
        >
          {({ copy }) => (
            <>
              <div className="lesson-content margin-lesson-copy">
                <h2 id="margin-title">{copy.text[170]}</h2>
                <p>{copy.text[171]}</p>
              </div>
              <footer className="lesson-footer">
                <div className="lesson-footer__group">
                  <button className="back-control" type="button" onClick={() => goToSlide("leverage")}>
                    <span aria-hidden="true">{copy.text[172]}</span>
                    <span>{copy.text[173]}</span>
                  </button>
                  <button className="back-control" type="button" onClick={() => goToSlide("contents")}>
                    <span>{copy.text[174]}</span>
                  </button>
                </div>
                <button
                  className="next-control"
                  type="button"
                  onClick={() => goToSlide("retracement-reversal")}
                >
                  <span>{copy.text[175]}</span>
                  <span aria-hidden="true">{copy.text[176]}</span>
                </button>
              </footer>
            </>
          )}
        </LessonSection>

        <LessonSection
          {...lessonProps("retracement-reversal")}
          className="lesson-slide retracement-reversal-lesson-slide"
          titleId="retracement-reversal-title"
        >
          {({ copy, charts }) => (
            <>
              <div className="retracement-reversal-lesson-layout">
                <div className="lesson-content retracement-reversal-lesson-copy">
                  <h2 id="retracement-reversal-title">{copy.text[177]}</h2>
                  <p>{copy.text[178]}</p>
                  <p>{copy.text[179]}</p>
                </div>
                <RetracementReversalChart
                  active={slide === "retracement-reversal"}
                  datasets={charts.retracementReversal}
                />
              </div>
              <footer className="lesson-footer">
                <div className="lesson-footer__group">
                  <button className="back-control" type="button" onClick={() => goToSlide("margin")}>
                    <span aria-hidden="true">{copy.text[180]}</span>
                    <span>{copy.text[181]}</span>
                  </button>
                  <button className="back-control" type="button" onClick={() => goToSlide("contents")}>
                    <span>{copy.text[182]}</span>
                  </button>
                </div>
                <button
                  className="next-control"
                  type="button"
                  onClick={() => goToSlide("candlesticks")}
                >
                  <span>{copy.text[183]}</span>
                  <span aria-hidden="true">{copy.text[184]}</span>
                </button>
              </footer>
            </>
          )}
        </LessonSection>

        <LessonSection
          {...lessonProps("why-fundamentals-matter")}
          className="lesson-slide why-fundamentals-matter-slide"
          titleId="why-fundamentals-matter-title"
        >
          {({ copy }) => (
            <>
              <div className="lesson-content fundamentals-lesson-copy">
                <h2 id="why-fundamentals-matter-title">{copy.text[185]}</h2>
                <p>{copy.text[186]}</p>
                <p>{copy.text[187]}</p>
              </div>
              <footer className="lesson-footer">
                <div className="lesson-footer__group">
                  <button
                    className="back-control"
                    type="button"
                    onClick={() => goToSlide("continuation-execution")}
                  >
                    <span aria-hidden="true">{copy.text[188]}</span>
                    <span>{copy.text[189]}</span>
                  </button>
                  <button className="back-control" type="button" onClick={() => goToSlide("contents")}>
                    <span>{copy.text[190]}</span>
                  </button>
                </div>
                <button
                  className="next-control"
                  type="button"
                  onClick={() => goToSlide("gdp-gross-domestic-product")}
                >
                  <span>{copy.text[191]}</span>
                  <span aria-hidden="true">{copy.text[192]}</span>
                </button>
              </footer>
            </>
          )}
        </LessonSection>

        <LessonSection
          {...lessonProps("gdp-gross-domestic-product")}
          className="lesson-slide gdp-lesson-slide"
          titleId="gdp-gross-domestic-product-title"
        >
          {({ copy }) => (
            <>
              <div className="lesson-content fundamentals-lesson-copy">
                <h2 id="gdp-gross-domestic-product-title">{copy.text[193]}</h2>
                <p>{copy.text[194]}</p>
                <p>{copy.text[195]}</p>
              </div>
              <footer className="lesson-footer">
                <div className="lesson-footer__group">
                  <button
                    className="back-control"
                    type="button"
                    onClick={() => goToSlide("why-fundamentals-matter")}
                  >
                    <span aria-hidden="true">{copy.text[196]}</span>
                    <span>{copy.text[197]}</span>
                  </button>
                  <button className="back-control" type="button" onClick={() => goToSlide("contents")}>
                    <span>{copy.text[198]}</span>
                  </button>
                </div>
                <button className="next-control" type="button" onClick={() => goToSlide("inflation")}>
                  <span>{copy.text[199]}</span>
                  <span aria-hidden="true">{copy.text[200]}</span>
                </button>
              </footer>
            </>
          )}
        </LessonSection>

        <LessonSection
          {...lessonProps("inflation")}
          className="lesson-slide inflation-lesson-slide"
          titleId="inflation-title"
        >
          {({ copy }) => (
            <>
              <div className="lesson-content fundamentals-lesson-copy">
                <h2 id="inflation-title">{copy.text[201]}</h2>
                <p>{copy.text[202]}</p>
                <p>{copy.text[203]}</p>
              </div>
              <footer className="lesson-footer">
                <div className="lesson-footer__group">
                  <button
                    className="back-control"
                    type="button"
                    onClick={() => goToSlide("gdp-gross-domestic-product")}
                  >
                    <span aria-hidden="true">{copy.text[204]}</span>
                    <span>{copy.text[205]}</span>
                  </button>
                  <button className="back-control" type="button" onClick={() => goToSlide("contents")}>
                    <span>{copy.text[206]}</span>
                  </button>
                </div>
                <button
                  className="next-control"
                  type="button"
                  onClick={() => goToSlide("fomc-monetary-policy-interest-rates")}
                >
                  <span>{copy.text[207]}</span>
                  <span aria-hidden="true">{copy.text[208]}</span>
                </button>
              </footer>
            </>
          )}
        </LessonSection>

        <LessonSection
          {...lessonProps("fomc-monetary-policy-interest-rates")}
          className="lesson-slide fomc-lesson-slide"
          titleId="fomc-monetary-policy-interest-rates-title"
        >
          {({ copy }) => (
            <>
              <div className="lesson-content fundamentals-lesson-copy">
                <h2 id="fomc-monetary-policy-interest-rates-title">{copy.text[209]}</h2>
                <p>{copy.text[210]}</p>
                <p>{copy.text[211]}</p>
                <p>{copy.text[212]}</p>
              </div>
              <footer className="lesson-footer">
                <div className="lesson-footer__group">
                  <button className="back-control" type="button" onClick={() => goToSlide("inflation")}>
                    <span aria-hidden="true">{copy.text[213]}</span>
                    <span>{copy.text[214]}</span>
                  </button>
                  <button className="back-control" type="button" onClick={() => goToSlide("contents")}>
                    <span>{copy.text[215]}</span>
                  </button>
                </div>
                <button
                  className="next-control"
                  type="button"
                  onClick={() => goToSlide("nonfarm-payrolls-nfp")}
                >
                  <span>{copy.text[216]}</span>
                  <span aria-hidden="true">{copy.text[217]}</span>
                </button>
              </footer>
            </>
          )}
        </LessonSection>

        <LessonSection
          {...lessonProps("nonfarm-payrolls-nfp")}
          className="lesson-slide nfp-lesson-slide"
          titleId="nonfarm-payrolls-nfp-title"
        >
          {({ copy }) => (
            <>
              <div className="lesson-content fundamentals-lesson-copy">
                <h2 id="nonfarm-payrolls-nfp-title">{copy.text[218]}</h2>
                <p>{copy.text[219]}</p>
                <p>{copy.text[220]}</p>
                <p>{copy.text[221]}</p>
              </div>
              <footer className="lesson-footer">
                <div className="lesson-footer__group">
                  <button
                    className="back-control"
                    type="button"
                    onClick={() => goToSlide("fomc-monetary-policy-interest-rates")}
                  >
                    <span aria-hidden="true">{copy.text[222]}</span>
                    <span>{copy.text[223]}</span>
                  </button>
                  <button className="back-control" type="button" onClick={() => goToSlide("contents")}>
                    <span>{copy.text[224]}</span>
                  </button>
                </div>
                <button
                  className="next-control"
                  type="button"
                  onClick={() => goToSlide("consumer-price-index-cpi")}
                >
                  <span>{copy.text[225]}</span>
                  <span aria-hidden="true">{copy.text[226]}</span>
                </button>
              </footer>
            </>
          )}
        </LessonSection>

        <LessonSection
          {...lessonProps("consumer-price-index-cpi")}
          className="lesson-slide cpi-lesson-slide"
          titleId="consumer-price-index-cpi-title"
        >
          {({ copy }) => (
            <>
              <div className="lesson-content fundamentals-lesson-copy">
                <h2 id="consumer-price-index-cpi-title">{copy.text[227]}</h2>
                <p>{copy.text[228]}</p>
                <p>{copy.text[229]}</p>
                <p>{copy.text[230]}</p>
              </div>
              <footer className="lesson-footer">
                <div className="lesson-footer__group">
                  <button
                    className="back-control"
                    type="button"
                    onClick={() => goToSlide("nonfarm-payrolls-nfp")}
                  >
                    <span aria-hidden="true">{copy.text[231]}</span>
                    <span>{copy.text[232]}</span>
                  </button>
                  <button className="back-control" type="button" onClick={() => goToSlide("contents")}>
                    <span>{copy.text[233]}</span>
                  </button>
                </div>
                <button
                  className="next-control"
                  type="button"
                  onClick={() => goToSlide("where-to-find-news")}
                >
                  <span>{copy.text[234]}</span>
                  <span aria-hidden="true">{copy.text[235]}</span>
                </button>
              </footer>
            </>
          )}
        </LessonSection>

        <LessonSection
          {...lessonProps("where-to-find-news")}
          className="lesson-slide where-to-find-news-lesson-slide"
          titleId="where-to-find-news-title"
        >
          {({ copy }) => (
            <>
              <div className="lesson-content fundamentals-lesson-copy">
                <h2 id="where-to-find-news-title">{copy.text[236]}</h2>
                <p>{copy.text[237]}</p>
                <p>{copy.text[238]}</p>
                <ul className="fundamentals-news-resources">
                  <li>
                    <a
                      href="https://www.forexfactory.com/calendar"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {copy.text[239]}
                    </a>
                  </li>
                  <li>
                    <a href="https://finance.yahoo.com/" target="_blank" rel="noopener noreferrer">
                      {copy.text[240]}
                    </a>
                  </li>
                  <li>
                    <a href="https://www.bloomberg.com/" target="_blank" rel="noopener noreferrer">
                      {copy.text[241]}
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
                    <span aria-hidden="true">{copy.text[242]}</span>
                    <span>{copy.text[243]}</span>
                  </button>
                  <button className="back-control" type="button" onClick={() => goToSlide("contents")}>
                    <span>{copy.text[244]}</span>
                  </button>
                </div>
                <button className="next-control" type="button" onClick={() => goToSlide("risk-per-trade")}>
                  <span>{copy.text[245]}</span>
                  <span aria-hidden="true">{copy.text[246]}</span>
                </button>
              </footer>
            </>
          )}
        </LessonSection>

        {(() => {
          const props = lessonProps("risk-to-reward");
          return (
            <LessonSection
              {...props}
              className="lesson-slide long-short-lesson-slide risk-reward-lesson-slide"
              titleId="risk-to-reward-title"
            >
              {({ copy, charts }) => (
                <>
                  <div className="long-short-lesson-layout">
                    <div className="lesson-content long-short-lesson-copy">
                      <h2 id="risk-to-reward-title">{copy.reading.title}</h2>
                      {copy.reading.paragraphs.map((paragraph) => (
                        <p key={paragraph}>{paragraph}</p>
                      ))}
                    </div>
                    <RiskRewardExample active={slide === "risk-to-reward"} example={charts.riskToReward} />
                  </div>
                  <footer className="lesson-footer">
                    <div className="lesson-footer__group">
                      <button
                        className="back-control"
                        type="button"
                        onClick={() => goToSlide(props.previousId)}
                      >
                        <span aria-hidden="true">{copy.chartBasics.nav.back}</span>
                        <span>{copy.chartBasics.nav.previous}</span>
                      </button>
                      <button
                        className="back-control"
                        type="button"
                        onClick={() => goToSlide("contents")}
                      >
                        <span>{copy.chartBasics.nav.contents}</span>
                      </button>
                    </div>
                    <button
                      className="next-control"
                      type="button"
                      disabled={!props.nextId}
                      onClick={() => props.nextId && goToSlide(props.nextId)}
                    >
                      <span>{copy.chartBasics.nav.next}</span>
                      <span aria-hidden="true">{copy.chartBasics.nav.forward}</span>
                    </button>
                  </footer>
                </>
              )}
            </LessonSection>
          );
        })()}

        {READING_LESSON_IDS.filter((id) => id !== "risk-to-reward").map((id) => {
          const props = lessonProps(id);
          return (
            <LessonSection key={id} {...props} className="lesson-slide" titleId={`${id}-title`}>
              {({ copy }) => (
                <>
                  <div className="lesson-content leverage-lesson-copy">
                    <h2 id={`${id}-title`}>{copy.reading.title}</h2>
                    {copy.reading.paragraphs.map((paragraph) => (
                      <p key={paragraph}>{paragraph}</p>
                    ))}
                  </div>
                  <footer className="lesson-footer">
                    <div className="lesson-footer__group">
                      <button
                        className="back-control"
                        type="button"
                        onClick={() => goToSlide(props.previousId)}
                      >
                        <span aria-hidden="true">{copy.chartBasics.nav.back}</span>
                        <span>{copy.chartBasics.nav.previous}</span>
                      </button>
                      <button
                        className="back-control"
                        type="button"
                        onClick={() => goToSlide("contents")}
                      >
                        <span>{copy.chartBasics.nav.contents}</span>
                      </button>
                    </div>
                    <button
                      className="next-control"
                      type="button"
                      disabled={!props.nextId}
                      onClick={() => props.nextId && goToSlide(props.nextId)}
                    >
                      <span>{copy.chartBasics.nav.next}</span>
                      <span aria-hidden="true">{copy.chartBasics.nav.forward}</span>
                    </button>
                  </footer>
                </>
              )}
            </LessonSection>
          );
        })}

        {VIDEO_LESSONS.map((lesson) => {
          const { id, titleIndex, labelIndex } = lesson;
          const extraVideo = "extraVideo" in lesson ? lesson.extraVideo : undefined;
          const props = lessonProps(id);
          return (
            <LessonSection
              key={id}
              {...props}
              className="lesson-slide video-lesson-slide"
              titleId={`${id}-title`}
            >
              {({ copy, description }) => (
                <>
                  <div
                    className={`lesson-content video-lesson-content${description?.length ? " video-lesson-content--described" : ""}`}
                  >
                    <h2 id={`${id}-title`}>{copy.text[titleIndex]}</h2>
                    <MuxLesson lessonId={id} active={slide === id} label={copy.text[labelIndex]} />
                    {extraVideo ? (
                      <section className="video-lesson__part" aria-labelledby={`${extraVideo.videoId}-title`}>
                        <h3 className="video-lesson__part-title" id={`${extraVideo.videoId}-title`}>
                          {copy.text[extraVideo.labelIndex]}
                        </h3>
                        <MuxLesson
                          lessonId={extraVideo.videoId}
                          active={slide === id}
                          label={copy.text[extraVideo.labelIndex]}
                        />
                      </section>
                    ) : null}
                    <LessonDescription id={id} blocks={description} />
                  </div>
                  <footer className="lesson-footer">
                    <div className="lesson-footer__group">
                      <button
                        className="back-control"
                        type="button"
                        onClick={() => goToSlide(props.previousId)}
                      >
                        <span aria-hidden="true">{copy.text[242]}</span>
                        <span>{copy.text[243]}</span>
                      </button>
                      <button className="back-control" type="button" onClick={() => goToSlide("contents")}>
                        <span>{copy.text[244]}</span>
                      </button>
                    </div>
                    <button
                      className="next-control"
                      type="button"
                      disabled={!props.nextId}
                      onClick={() => props.nextId && goToSlide(props.nextId)}
                    >
                      <span>{copy.text[245]}</span>
                      <span aria-hidden="true">{copy.text[246]}</span>
                    </button>
                  </footer>
                </>
              )}
            </LessonSection>
          );
        })}
        </div>
      </div>
    </main>
  );
}
