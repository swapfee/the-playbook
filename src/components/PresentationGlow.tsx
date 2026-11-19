import { useEffect, useRef, type RefObject } from "react";
import { circleGradient, falloff } from "../utils/spotlightFalloff";

/** Cover slide spotlight settings (circle, white, soft follow). */
const GLOW = {
  color: "#ffffff",
  intensity: 0.15,
  spotlightSize: 240,
  softness: 0.7,
  smoothing: 0.3,
  flare: true,
} as const;

interface PresentationGlowProps {
  containerRef: RefObject<HTMLElement | null>;
}

export default function PresentationGlow({ containerRef }: PresentationGlowProps) {
  const lightRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const light = lightRef.current;
    if (!container || !light) return;

    const canHover =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduce =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!canHover) {
      light.style.opacity = "0";
      return;
    }

    const fill = falloff(GLOW.color, GLOW.softness);
    const state = { x: 0, y: 0, presence: 0, flare: 0, pressed: false };
    const pointer = { x: 0, y: 0, inside: false, overVideo: false };
    let drawn = "";
    let frame = 0;
    let last = 0;
    let alive = true;

    const paint = () => {
      const size = GLOW.spotlightSize * (1 + 0.2 * state.flare);
      const boost = 1 + 0.7 * state.flare;
      const background = circleGradient(size, state.x, state.y, fill);
      if (background !== drawn) {
        drawn = background;
        light.style.background = background;
      }
      light.style.opacity = String(Math.min(1, state.presence * GLOW.intensity * boost));
    };

    const tick = (now: number) => {
      frame = 0;
      if (!alive) return;

      const delta = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;

      const targetX = pointer.x;
      const targetY = pointer.y;
      const targetPresence = pointer.inside && !pointer.overVideo ? 1 : 0;

      if (state.presence < 0.02 && targetPresence > 0) {
        state.x = targetX;
        state.y = targetY;
      }

      const follow = reduce
        ? 1
        : 1 - Math.exp(-delta / (0.015 + GLOW.smoothing * 0.22));
      state.x += (targetX - state.x) * follow;
      state.y += (targetY - state.y) * follow;

      const fade = reduce
        ? 1
        : 1 -
          Math.exp(
            -delta / (targetPresence > state.presence ? 0.1 : pointer.overVideo ? 0.09 : 0.32),
          );
      state.presence += (targetPresence - state.presence) * fade;
      if (Math.abs(targetPresence - state.presence) < 0.002) state.presence = targetPresence;

      const pressed = state.pressed && GLOW.flare && !reduce ? 1 : 0;
      state.flare += (pressed - state.flare) * (1 - Math.exp(-delta / (pressed ? 0.05 : 0.28)));
      if (Math.abs(pressed - state.flare) < 0.002) state.flare = pressed;

      paint();

      const moving = Math.abs(targetX - state.x) > 0.1 || Math.abs(targetY - state.y) > 0.1;
      const settled = !moving && state.presence === targetPresence && state.flare === pressed;
      if (!settled) frame = requestAnimationFrame(tick);
    };

    const wake = () => {
      if (frame || !alive) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };

    const updatePointer = (clientX: number, clientY: number) => {
      const rect = container.getBoundingClientRect();
      const inside =
        clientX >= rect.left &&
        clientX <= rect.right &&
        clientY >= rect.top &&
        clientY <= rect.bottom;
      pointer.inside = inside;
      if (inside) {
        pointer.x = clientX - rect.left;
        pointer.y = clientY - rect.top;
      }
    };

    const isOverVideo = (target: EventTarget | null) =>
      target instanceof Element && target.closest(".video-lesson__player") !== null;

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      pointer.overVideo = isOverVideo(event.target);
      updatePointer(event.clientX, event.clientY);
      wake();
    };

    // The video iframe swallows pointer events, so the last event before the
    // cursor enters it is the only signal that it is now over the player.
    const onOver = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      pointer.overVideo = isOverVideo(event.target);
      wake();
    };

    const onDown = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      updatePointer(event.clientX, event.clientY);
      state.pressed = true;
      wake();
    };

    const onUp = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      state.pressed = false;
      wake();
    };

    const onOut = (event: PointerEvent) => {
      if (event.relatedTarget) return;
      pointer.inside = false;
      wake();
    };

    const onScroll = () => {
      if (pointer.inside || state.presence > 0) wake();
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerover", onOver);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    document.addEventListener("pointerout", onOut);
    window.addEventListener("scroll", onScroll, { capture: true, passive: true });
    wake();

    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      document.removeEventListener("pointerout", onOut);
      window.removeEventListener("scroll", onScroll, { capture: true });
    };
  }, [containerRef]);

  return <span ref={lightRef} className="presentation-glow" aria-hidden="true" />;
}
