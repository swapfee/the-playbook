import { useEffect, useRef, type RefObject } from "react";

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
    if (!canHover) return;

    const pointer = { clientX: 0, clientY: 0, inside: false, overVideo: false };

    const render = () => {
      const rect = container.getBoundingClientRect();
      pointer.inside =
        pointer.clientX >= rect.left &&
        pointer.clientX <= rect.right &&
        pointer.clientY >= rect.top &&
        pointer.clientY <= rect.bottom;

      if (pointer.inside) {
        light.style.setProperty("--spotlight-x", `${pointer.clientX - rect.left}px`);
        light.style.setProperty("--spotlight-y", `${pointer.clientY - rect.top}px`);
      }
      light.style.setProperty(
        "--spotlight-presence",
        pointer.inside && !pointer.overVideo ? "1" : "0",
      );
    };

    const isOverVideo = (target: EventTarget | null) =>
      target instanceof Element && target.closest(".video-lesson__player") !== null;

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      pointer.clientX = event.clientX;
      pointer.clientY = event.clientY;
      pointer.overVideo = isOverVideo(event.target);
      render();
    };

    // The video iframe swallows pointer events, so the last event before the
    // cursor enters it is the only signal that it is now over the player.
    const onOver = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      pointer.overVideo = isOverVideo(event.target);
      render();
    };

    const onOut = (event: PointerEvent) => {
      if (event.relatedTarget) return;
      pointer.inside = false;
      light.style.setProperty("--spotlight-presence", "0");
    };

    const onScroll = () => {
      if (pointer.inside) render();
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerover", onOver);
    document.addEventListener("pointerout", onOut);
    window.addEventListener("scroll", onScroll, { capture: true, passive: true });

    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("pointerout", onOut);
      window.removeEventListener("scroll", onScroll, { capture: true });
    };
  }, [containerRef]);

  return <span ref={lightRef} className="presentation-glow" aria-hidden="true" />;
}
