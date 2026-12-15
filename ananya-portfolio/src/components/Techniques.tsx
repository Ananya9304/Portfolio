"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CHARACTERS, TECHNIQUES } from "@/data/portfolio";
import { shakeScreen, useReplayIntro } from "@/lib/useReplayIntro";
import { useFx } from "./FxProvider";
import Silhouette from "./Silhouette";
import { SpriteFrame, useSpriteMeta } from "./Sprite";

// ============================================================
//  TECHNIQUES — hanging scrolls (kakejiku), one per skill group.
//  Every time the section comes into view: the water swordsman steps forward,
//  plays one move per scroll, and each strike unrolls the next scroll.
//  Then he bows and leaves; the scrolls stay, gently swaying.
//  Desktop: he stands on the left of the row. Below 1024px: above it.
//  Styles + timings: globals.css (.kk). Keep STEP_MS / UNROLL in step with it.
// ============================================================

type Phase = "idle" | "seq" | "bow" | "out" | "done";

/** Timeline (ms). The CSS transitions/animations in globals.css (.kk) use the same values. */
const T = {
  in: 300,      // slide in
  step: 600,    // step forward to the next scroll (ready frame)
  settle: 200,  // pause before the move
  windup: 260,
  strike: 160,  // water FX here
  finish: 500,
  unroll: 900,  // scroll unrolls; its text fades in over the last 300ms
  rest: 800,    // ready frame, breathing
  last: 600,    // pause after the 4th scroll
  bow: 400,
  out: 500,     // fade out to the left
};
/** Ready stance: Tide Cut's wind-up frame. */
const READY = { row: 0, col: 0 };
const SILHOUETTE = "#3aa0ff";
/** Character extents around the body anchor, in sprite px of a 360px-tall frame (measured from the water sheet). */
const BODY_L = 268;
const BODY_R = 280;
const FRONT = 200; // how far his front reaches toward the next scroll

const sprite = CHARACTERS.water.sprite;

export default function Techniques() {
  const play = useFx();
  const ref = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLLIElement | null)[]>([]);
  const run = useRef<AbortController | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [open, setOpen] = useState(0); // scrolls unrolled so far
  const [frame, setFrame] = useState(READY);
  const [ready, setReady] = useState(false); // breathing in the ready stance
  const [geo, setGeo] = useState({ pre: 0, xs: [0, 0, 0, 0], top: 0, shift: 0 });
  const [step, setStep] = useState(-1); // -1 = entry position, i = before scroll i

  const meta = useSpriteMeta(sprite.meta);

  /** Cancels the running timeline, if any. */
  const cancel = () => { run.current?.abort(); run.current = null; };

  /** Where he stands before each scroll (stage px), and how far the row slides right to make room on desktop. */
  const measure = () => {
    const stage = ref.current!;
    const S = stage.getBoundingClientRect();
    const sh = parseFloat(getComputedStyle(stage).getPropertyValue("--sh")) || 380;
    const k = sh / 360;
    const [bl, br, front] = [BODY_L * k, BODY_R * k, FRONT * k];
    // Scroll boxes in stage px (measured while idle, when the row isn't shifted).
    const boxes = (items.current.filter(Boolean) as HTMLLIElement[]).map((el) => {
      const r = el.getBoundingClientRect();
      return { left: r.left - S.left, right: r.right - S.left, bottom: r.bottom - S.top };
    });
    const n = boxes.length;

    if (matchMedia("(min-width: 1024px)").matches) {
      // Side by side: he stands just left of scroll i, so slide the row right as far as the stage allows.
      const first = boxes[0], last = boxes[n - 1];
      const pitch = n > 1 ? boxes[1].left - first.left : 0;
      const minX = bl * 0.9 - S.left + 8; // keep him (nearly) on screen
      const room = S.width - last.right;
      const shift = Math.round(Math.max(0, Math.min(room, minX - (first.left - front))));
      const x0 = Math.max(minX, first.left + shift - front);
      const p = Math.max(0, Math.min(pitch, (S.width + 40 - br - x0) / (n - 1)));
      return { pre: Math.round(x0 - Math.max(60, p * 0.4)), xs: boxes.map((_, i) => Math.round(x0 + i * p)), top: Math.round(first.bottom - sh), shift };
    }
    // Stacked: he stands in the strip above the scrolls and walks a little across it.
    const x0 = bl + 4, x3 = S.width - br - 4;
    const p = x3 > x0 ? (x3 - x0) / (n - 1) : 0;
    const start = x3 > x0 ? x0 : S.width / 2;
    // Normally just above the scrolls; if that's off screen (tall phone grid, entered from below), keep him in view.
    const top = Math.round(Math.min(Math.max(-sh, 64 - S.top), innerHeight - S.top - sh));
    return { pre: Math.round(start - 60), xs: boxes.map((_, i) => Math.round(start + i * Math.min(p, S.width / 4))), top, shift: 0 };
  };

  const finish = useCallback(() => { cancel(); document.documentElement.classList.remove("shaking"); setOpen(TECHNIQUES.length); setPhase("done"); }, []);

  const start = useCallback(async () => {
    cancel();
    const ctl = new AbortController();
    run.current = ctl;
    // One timeline, one clock: every wait ends at a fixed offset from t0 (rAF-driven), so steps never drift or overlap.
    const t0 = performance.now();
    let end = 0;
    const wait = (ms: number) => new Promise<boolean>((resolve) => {
      end += ms;
      let raf = 0;
      const onAbort = () => { cancelAnimationFrame(raf); resolve(false); };
      const tick = (now: number) => {
        if (now - t0 >= end) { ctl.signal.removeEventListener("abort", onAbort); resolve(!ctl.signal.aborted); }
        else raf = requestAnimationFrame(tick);
      };
      if (ctl.signal.aborted) return resolve(false);
      ctl.signal.addEventListener("abort", onAbort, { once: true });
      raf = requestAnimationFrame(tick);
    });

    setGeo(measure());
    setStep(-1);
    setOpen(0);
    setFrame(READY);
    setReady(true);
    setPhase("seq");
    if (!(await wait(T.in))) return;

    for (let i = 0; i < TECHNIQUES.length; i++) {
      const row = TECHNIQUES[i].row;
      setFrame(READY); setReady(false); setStep(i);                 // a) step forward
      if (!(await wait(T.step))) return;
      if (!(await wait(T.settle))) return;                          // b) pause
      setFrame({ row, col: 0 });                                    // c) wind-up → strike → finish
      if (!(await wait(T.windup))) return;
      setFrame({ row, col: 1 }); play("water"); shakeScreen();
      if (!(await wait(T.strike))) return;
      setFrame({ row, col: 2 });
      if (!(await wait(T.finish))) return;
      setOpen(i + 1);                                               // d) scroll i unrolls
      if (!(await wait(T.unroll))) return;
      setFrame(READY); setReady(true);                              // e) rest, breathing
      if (!(await wait(i < TECHNIQUES.length - 1 ? T.rest : T.last))) return;
    }
    setReady(false);
    setPhase("bow");
    if (!(await wait(T.bow))) return;
    setPhase("out");
    if (!(await wait(T.out))) return;
    setPhase("done");
    run.current = null;
  }, [play]);

  useReplayIntro(ref, {
    onEnter: start,
    onLeave: () => { cancel(); setOpen(0); setPhase("idle"); },
    onReduced: () => { setOpen(TECHNIQUES.length); setPhase("done"); },
  });
  useEffect(() => cancel, []);

  const playing = phase === "seq" || phase === "bow" || phase === "out";
  const pose = ["windup", "strike", "finish"][frame.col];

  return (
    <section id="skills" className="kk-sec" data-phase={phase}>
      <div className="wrap">
        <div className="head">
          <h2>Techniques</h2>
          <p>Each skill set is a scroll, opened with a single cut.</p>
        </div>

        <div ref={ref} className="kk" data-phase={phase}>
          <ol className="kk-row" style={{ "--shift": `${playing ? geo.shift : 0}px` } as React.CSSProperties}>
            {TECHNIQUES.map((t, i) => {
              let k = 0;
              return (
                <li
                  key={t.title}
                  ref={(el) => { items.current[i] = el; }}
                  className={`kk-scroll${phase === "done" || i < open ? " is-on" : ""}`}
                  style={{ "--i": i } as React.CSSProperties}
                >
                  <div className="kk-hang">
                    <span className="kk-cord" aria-hidden="true" />
                    <span className="kk-rod" aria-hidden="true" />
                    <div className="kk-mount">
                      <div className="kk-paper">
                        <span className="kk-kanji" aria-hidden="true" style={{ "--k": k++ } as React.CSSProperties}>{t.kanji}</span>
                        <h3 style={{ "--k": k++ } as React.CSSProperties}>{t.title}</h3>
                        <ul>
                          {t.skills.map((s) => <li key={s} style={{ "--k": k++ } as React.CSSProperties}>{s}</li>)}
                        </ul>
                        <span className="kk-seal" aria-hidden="true" style={{ "--k": k++ } as React.CSSProperties}>技</span>
                      </div>
                    </div>
                    <span className="kk-roller" aria-hidden="true" />
                  </div>
                </li>
              );
            })}
          </ol>

          {playing && (
            <div
              className="kk-char"
              aria-hidden="true"
              style={{ top: geo.top, transform: `translateX(${step < 0 ? geo.pre : geo.xs[step]}px)` }}
            >
              <div className={`kk-pose is-${phase}${ready && phase === "seq" ? " is-ready" : ""}`}>
                {meta ? (
                  <SpriteFrame src={sprite.src} meta={meta} row={frame.row} col={frame.col} />
                ) : (
                  <div className={`intro-sil ${pose}`} key={frame.row} style={{ "--cc": SILHOUETTE } as React.CSSProperties}>
                    <Silhouette color={SILHOUETTE} />
                  </div>
                )}
              </div>
            </div>
          )}

          {playing && <button className="intro-skip kk-skip" onClick={finish}>Skip</button>}
        </div>
      </div>
    </section>
  );
}
