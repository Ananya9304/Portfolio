"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";

// ============================================================
//  BACKGROUND SCENE — fixed image + parallax + slow zoom (CSS),
//  gradient overlay, light shafts (CSS) and an ember canvas.
//  All motion is skipped under prefers-reduced-motion.
// ============================================================

const PARALLAX = 0.3; // image moves at 0.3x scroll speed…
const TRAVEL = 0.5; // …for at most 50% of the viewport height (matches .scene-pan in CSS)
const MAX_EMBERS = 48; // keep under 60

type Ember = { x: number; y: number; r: number; vy: number; sway: number; ph: number; a: number; hue: number };

export default function BackgroundScene() {
  const panRef = useRef<HTMLDivElement>(null);
  const cvRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const pan = panRef.current!;
    const cv = cvRef.current!;
    const c = cv.getContext("2d")!;
    const mq = matchMedia("(prefers-reduced-motion: reduce)");

    let W = 0, H = 0, raf = 0, scrollRaf = 0, last = 0, on = false;
    let embers: Ember[] = [];
    const R = (a: number, b: number) => a + Math.random() * (b - a);

    const spawn = (anywhere: boolean): Ember => ({
      x: R(0, W),
      y: anywhere ? R(0, H) : H + R(5, 40),
      r: R(0.7, 2.2),
      vy: R(14, 42), // px per second, upward
      sway: R(8, 26),
      ph: R(0, Math.PI * 2),
      a: R(0.35, 0.9),
      hue: R(18, 42), // crimson-orange → amber
    });

    function resize() {
      const d = Math.min(devicePixelRatio || 1, 2);
      W = innerWidth; H = innerHeight;
      cv.width = W * d; cv.height = H * d;
      c.setTransform(d, 0, 0, d, 0, 0);
      const n = Math.min(MAX_EMBERS, W < 640 ? 26 : MAX_EMBERS);
      embers = embers.slice(0, n);
      while (embers.length < n) embers.push(spawn(true));
    }

    function frame(now: number) {
      const dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      c.clearRect(0, 0, W, H);
      c.globalCompositeOperation = "lighter";
      const t = now / 1000;
      for (let i = 0; i < embers.length; i++) {
        const e = embers[i];
        e.y -= e.vy * dt;
        if (e.y < -20) { embers[i] = spawn(false); continue; }
        const x = e.x + Math.sin(t * 0.6 + e.ph) * e.sway;
        // fade in near the bottom, out near the top, with a gentle flicker
        const fade = Math.min(1, (H - e.y) / (H * 0.25), e.y / (H * 0.35));
        const a = Math.max(0, e.a * fade * (0.75 + 0.25 * Math.sin(t * 3 + e.ph)));
        c.fillStyle = `hsla(${e.hue},100%,60%,${a * 0.18})`;
        c.beginPath(); c.arc(x, e.y, e.r * 4, 0, 7); c.fill();
        c.fillStyle = `hsla(${e.hue + 10},100%,75%,${a})`;
        c.beginPath(); c.arc(x, e.y, e.r, 0, 7); c.fill();
      }
      raf = requestAnimationFrame(frame);
    }

    function parallax() {
      scrollRaf = 0;
      const y = Math.min(scrollY * PARALLAX, innerHeight * TRAVEL);
      pan.style.transform = `translate3d(0, ${-y}px, 0)`;
    }
    const onScroll = () => { if (!scrollRaf) scrollRaf = requestAnimationFrame(parallax); };

    const startEmbers = () => {
      if (on || document.hidden) return;
      on = true; last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const stopEmbers = () => { on = false; cancelAnimationFrame(raf); };
    const onVisibility = () => (document.hidden ? stopEmbers() : startEmbers());

    function enable() {
      resize();
      addEventListener("resize", resize);
      addEventListener("scroll", onScroll, { passive: true });
      document.addEventListener("visibilitychange", onVisibility);
      parallax();
      startEmbers();
    }
    function disable() {
      stopEmbers();
      cancelAnimationFrame(scrollRaf); scrollRaf = 0;
      removeEventListener("resize", resize);
      removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
      pan.style.transform = "";
      c.clearRect(0, 0, W, H);
    }
    const onMotionPref = () => (mq.matches ? disable() : enable());

    if (!mq.matches) enable();
    mq.addEventListener("change", onMotionPref);
    return () => { mq.removeEventListener("change", onMotionPref); disable(); };
  }, []);

  return (
    <div className="scene" aria-hidden="true">
      <div className="scene-pan" ref={panRef}>
        <div className="scene-zoom">
          <Image
            src="/bg/castle.jpg"
            alt=""
            fill
            preload
            fetchPriority="high"
            quality={90}
            sizes="100vw"
            className="scene-img"
            style={{ objectFit: "cover" }}
          />
        </div>
      </div>
      <div className="scene-shade" />
      <div className="shafts"><i /><i /><i /></div>
      <canvas className="embers" ref={cvRef} />
    </div>
  );
}
