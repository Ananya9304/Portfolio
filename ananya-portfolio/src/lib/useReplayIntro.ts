"use client";

import { useEffect, useRef } from "react";

const DWELL_MS = 200; // must stay in view this long — stops nav jumps firing every intro on the way

/**
 * Fires `onEnter` every time the element comes ~35% into view (scrolling up or down),
 * and `onLeave` once it has fully left the viewport, so the intro can replay next time.
 * With prefers-reduced-motion, only `onReduced` is called.
 */
export function useReplayIntro(
  ref: React.RefObject<HTMLElement | null>,
  handlers: { onEnter: () => void; onLeave: () => void; onReduced: () => void },
) {
  const h = useRef(handlers);
  useEffect(() => { h.current = handlers; });

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { h.current.onReduced(); return; }
    let dwell: ReturnType<typeof setTimeout> | undefined;
    let inView = false;
    let armed = true; // true until the intro starts; re-armed when the element leaves the viewport

    const io = new IntersectionObserver(
      ([e]) => {
        // "~35% in view": 35% of the element, or of the screen for elements taller than it.
        const need = Math.min(e.boundingClientRect.height, innerHeight) * 0.35;
        inView = e.isIntersecting && e.intersectionRect.height >= need;

        if (!e.isIntersecting) {
          clearTimeout(dwell); dwell = undefined;
          if (!armed) { armed = true; h.current.onLeave(); }
          return;
        }
        if (inView && armed && !dwell) {
          dwell = setTimeout(() => {
            dwell = undefined;
            if (inView && armed) { armed = false; h.current.onEnter(); }
          }, DWELL_MS);
        }
      },
      { threshold: Array.from({ length: 21 }, (_, i) => i / 20) },
    );
    io.observe(ref.current!);
    return () => { io.disconnect(); clearTimeout(dwell); };
  }, [ref]);
}

/** Slight screen shake on a strike (see html.shaking in globals.css). */
export function shakeScreen() {
  const html = document.documentElement;
  html.classList.remove("shaking");
  void html.offsetWidth; // restart the animation
  html.classList.add("shaking");
  setTimeout(() => html.classList.remove("shaking"), 260);
}
