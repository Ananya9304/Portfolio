"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { CHARACTERS, PROJECTS } from "@/data/portfolio";
import { shakeScreen, useReplayIntro } from "@/lib/useReplayIntro";
import { timeline } from "@/lib/timeline";
import UMBRELLAS from "../../public/umbrellas/umbrellas.json";
import { useFx } from "./FxProvider";
import Silhouette from "./Silhouette";
import { SpriteFrame, useSpriteMeta } from "./Sprite";

// ============================================================
//  PROJECTS — one project under each Japanese umbrella (wagasa).
//  Every time the section comes into view: both umbrellas are closed, the volt girl
//  runs in from the right, plays two moves, and the purple umbrella springs open;
//  she dashes left, plays two more, and the red one opens. Then she leaps away and
//  the umbrellas sway while petals drift by.
//  Desktop/tablet: side by side, text in the shade beside the pole. Below 640px: stacked.
//  The text always sits under the canopy and above the ground: fitPoles() measures it and
//  stretches each pole (its own image layer) just enough; side by side, both share one ground line.
//  Styles + timings: globals.css (.um). Keep T in step with it.
// ============================================================

type Phase = "idle" | "seq" | "done";
type Key = keyof typeof UMBRELLAS;
type Motion = "run" | "still" | "dash" | "leap";

/** Timeline (ms). The CSS transitions/animations in globals.css (.um) use the same values. */
const T = {
  run: 600,     // run in from the right edge
  windup: 260,
  strike: 160,  // volt FX + screen shake here
  finish: 450,
  between: 300, // pause between two moves
  open: 700,    // canopy springs open (the text then appears line by line, 120ms apart)
  rest: 800,    // pause after the first umbrella
  dash: 600,    // dash left to the next umbrella
  last: 600,    // pause after the second umbrella
  leap: 600,    // leap out to the left edge, fading
};

/** Umbrella art: image size, and the pole's foot (x as a fraction of the width; the pole leans a little). */
const ART: Record<Key, { w: number; h: number; foot: number; accent: string }> = {
  red: { w: 842, h: 748, foot: 0.553, accent: "#ff7a7a" },
  purple: { w: 656, h: 589, foot: 0.514, accent: "#d9a2ff" },
};
/** Left → right on desktop. The sequence opens them in ORDER (on phones the first one is stacked on top). */
const KEYS: Key[] = ["red", "purple"];
const ORDER: [Key, Key] = ["purple", "red"];
const MOVES: Record<Key, number[]> = { purple: [0, 1], red: [2, 3] };

/** Sprite frames (row, col). She faces left. */
const READY = { row: 0, col: 0 };   // Volt Step wind-up: standing guard
const RUN = { row: 2, col: 0 };     // Static Pierce wind-up: low forward lean
const LEAP = { row: 0, col: 1 };    // Volt Step strike: lunge
/** Her extents around the body anchor, in sprite px of a 360px-tall frame (measured from the volt sheet). */
const BODY_L = 270; // anchor → left edge of the frame
const BODY_R = 230; // anchor → back of her body
const FRONT = 165;  // anchor → blade tip, toward the umbrella's pole
const SILHOUETTE = "#b45cff";
const GHOSTS = 3;   // afterimages on the dash
/** Space between the canopy's bottom edge and the text (must match .um-text top in globals.css), and text → ground. */
const TEXT_GAP = 14;
const GROUND_GAP = 22;

const sprite = CHARACTERS.volt.sprite;

/** Pink petals: a burst around each canopy as it opens, then a slow ambient drift across the section. */
const BURST = [
  { x: 12, d: 0, t: 1.7, s: 9 }, { x: 30, d: 0.15, t: 2, s: 7 }, { x: 52, d: 0.05, t: 1.8, s: 10 },
  { x: 70, d: 0.25, t: 2.1, s: 8 }, { x: 88, d: 0.1, t: 1.6, s: 7 }, { x: 40, d: 0.35, t: 1.9, s: 6 },
];
const DRIFT = [
  { y: 6, d: 0, t: 19, s: 9 }, { y: 18, d: 6, t: 24, s: 7 }, { y: 30, d: 12, t: 21, s: 10 },
  { y: 42, d: 3, t: 26, s: 8 }, { y: 55, d: 9, t: 22, s: 7 }, { y: 66, d: 15, t: 25, s: 9 },
  { y: 76, d: 1.5, t: 20, s: 6 }, { y: 86, d: 7.5, t: 23, s: 8 }, { y: 24, d: 17, t: 27, s: 6 },
  { y: 48, d: 20, t: 21, s: 9 }, { y: 70, d: 4.5, t: 28, s: 7 }, { y: 92, d: 13, t: 24, s: 6 },
];

const projectFor = (key: Key, i: number) => PROJECTS.find((p) => p.name === UMBRELLAS[key].project) ?? PROJECTS[i];

type Geo = { entry: [number, number]; spots: [[number, number], [number, number]]; exit: [number, number] };
const NO_GEO: Geo = { entry: [0, 0], spots: [[0, 0], [0, 0]], exit: [0, 0] };

export default function Projects() {
  const play = useFx();
  const ref = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const items = useRef<Partial<Record<Key, HTMLElement | null>>>({});
  const arts = useRef<Partial<Record<Key, HTMLDivElement | null>>>({});
  const texts = useRef<Partial<Record<Key, HTMLDivElement | null>>>({});
  const run = useRef<AbortController | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [opened, setOpened] = useState<Record<Key, boolean>>({ red: false, purple: false });
  const [frame, setFrame] = useState(READY);
  const [motion, setMotion] = useState<Motion>("run");
  const [step, setStep] = useState(-1); // -1 = entry (off the right edge), 0/1 = beside ORDER[i], 2 = exit (off the left edge)
  const [geo, setGeo] = useState<Geo>(NO_GEO);

  const meta = useSpriteMeta(sprite.meta);

  const cancel = () => { run.current?.abort(); run.current = null; };

  /** Where she stands (container px, top-left of her box at her body anchor) for each step. */
  const measure = (): Geo => {
    const box = ref.current!;
    const C = box.getBoundingClientRect();
    const sh = parseFloat(getComputedStyle(box).getPropertyValue("--sh")) || 300;
    const k = sh / 360;
    const phone = !matchMedia("(min-width: 640px)").matches;
    const spots = ORDER.map((key) => {
      const r = arts.current[key]!.getBoundingClientRect();
      const left = r.left - C.left, top = r.top - C.top;
      if (phone) {
        // Stacked: she runs over the top of each umbrella, beside its closed canopy.
        const pole = left + UMBRELLAS[key].poleX * r.width;
        const x = Math.min(pole + FRONT * k + 4, C.width - BODY_R * k * 0.8);
        const imgH = r.width * ART[key].h / ART[key].w;
        return [Math.round(x), Math.round(top + imgH * 0.3 - sh)] as [number, number];
      }
      // Side by side: on the ground, just right of the pole, blade reaching for it.
      const foot = left + ART[key].foot * r.width;
      return [Math.round(foot + FRONT * k + 8), Math.round(top + r.height - sh)] as [number, number];
    }) as Geo["spots"];
    return {
      entry: [Math.round(innerWidth - C.left + BODY_L * k + 10), spots[0][1]],
      spots,
      exit: [Math.round(-C.left - BODY_R * k - 10), spots[1][1] - Math.round(sh * 0.15)],
    };
  };

  /** Stretch each pole so its text fits between the canopy and the ground (CSS vars, no re-render). */
  const fitPoles = useCallback(() => {
    const phone = !matchMedia("(min-width: 640px)").matches;
    const need = KEYS.map((key) => {
      const imgH = arts.current[key]!.offsetWidth * ART[key].h / ART[key].w;
      const cb = UMBRELLAS[key].canopyBottomY * imgH;
      return { imgH, cb, h: Math.max(imgH, cb + TEXT_GAP + texts.current[key]!.offsetHeight + GROUND_GAP) };
    });
    const shared = Math.ceil(Math.max(...need.map((n) => n.h)));
    KEYS.forEach((key, i) => {
      const n = need[i], h = phone ? Math.ceil(n.h) : shared;
      items.current[key]!.style.setProperty("--ah", `${h}px`);
      items.current[key]!.style.setProperty("--stretch", ((h - n.cb) / (n.imgH - n.cb)).toFixed(4));
    });
    stage.current!.style.setProperty("--gh", `${shared}px`);
  }, []);

  useLayoutEffect(() => {
    fitPoles();
    const ro = new ResizeObserver(fitPoles); // text reflow (fonts loading, resizes) and stage width
    KEYS.forEach((key) => ro.observe(texts.current[key]!));
    ro.observe(stage.current!);
    return () => ro.disconnect();
  }, [fitPoles]);

  const openAll = () => setOpened({ red: true, purple: true });

  const finish = useCallback(() => { cancel(); document.documentElement.classList.remove("shaking"); openAll(); setPhase("done"); }, []);

  const start = useCallback(async () => {
    cancel();
    const ctl = new AbortController();
    run.current = ctl;
    const wait = timeline(ctl.signal);

    const moves = async (rows: number[]) => {
      for (let i = 0; i < rows.length; i++) {
        const row = rows[i];
        setFrame({ row, col: 0 });                                   // wind-up → strike → finish
        if (!(await wait(T.windup))) return false;
        setFrame({ row, col: 1 }); play("volt"); shakeScreen();
        if (!(await wait(T.strike))) return false;
        setFrame({ row, col: 2 });
        if (!(await wait(T.finish))) return false;
        if (i < rows.length - 1) {
          setFrame(READY);
          if (!(await wait(T.between))) return false;
        }
      }
      return true;
    };

    setGeo(measure());
    setOpened({ red: false, purple: false });
    setStep(-1);
    setFrame(RUN);
    setMotion("run");
    setPhase("seq");
    if (!(await wait(40))) return;                                   // mount off-screen right first

    for (let i = 0; i < ORDER.length; i++) {
      const key = ORDER[i];
      setStep(i);                                                    // run in / dash left (+ afterimages)
      if (i > 0) { setFrame(RUN); setMotion("dash"); }
      if (!(await wait(i === 0 ? T.run : T.dash))) return;
      setMotion("still");
      setFrame(READY);
      if (!(await moves(MOVES[key]))) return;
      setOpened((o) => ({ ...o, [key]: true }));                     // canopy springs open, text follows
      if (!(await wait(T.open))) return;
      setFrame(READY);
      if (!(await wait(i < ORDER.length - 1 ? T.rest : T.last))) return;
    }
    setFrame(LEAP);
    setMotion("leap");
    setStep(2);
    if (!(await wait(T.leap))) return;
    setPhase("done");
    run.current = null;
  }, [play]);

  useReplayIntro(ref, {
    onEnter: start,
    onLeave: () => { cancel(); setOpened({ red: false, purple: false }); setPhase("idle"); },
    onReduced: () => { openAll(); setPhase("done"); },
  });
  useEffect(() => cancel, []);

  const playing = phase === "seq";
  const pos = step < 0 ? geo.entry : step > 1 ? geo.exit : geo.spots[step];
  const look = (f: { row: number; col: number }) => meta
    ? <SpriteFrame src={sprite.src} meta={meta} row={f.row} col={f.col} />
    : <div className="intro-sil um-sil"><Silhouette color={SILHOUETTE} /></div>;

  return (
    <section id="work" className="um-sec" data-phase={phase}>
      {phase === "done" && (
        <div className="um-drift" aria-hidden="true">
          {DRIFT.map((p, i) => (
            <i key={i} style={{ "--y": `${p.y}%`, "--d": `${-p.d}s`, "--t": `${p.t}s`, "--s": `${p.s}px` } as React.CSSProperties} />
          ))}
        </div>
      )}

      <div className="wrap">
        <div className="head">
          <h2>Projects</h2>
          <p>Missions taken on — from architecture to deployment.</p>
        </div>

        <div ref={ref} className="um" data-phase={phase} data-dash={motion === "dash" ? "" : undefined}>
          <div className="um-stage" ref={stage}>
            {KEYS.map((key, i) => {
              const u = UMBRELLAS[key];
              const a = ART[key];
              const p = projectFor(key, i);
              const isOpen = phase === "done" || opened[key];
              let n = 0;
              const line = () => ({ "--k": n++ } as React.CSSProperties);
              return (
                <article
                  key={key}
                  ref={(el) => { items.current[key] = el; }}
                  className={`um-item um-${key}${isOpen ? " is-open" : ""}`}
                  style={{
                    "--px": u.poleX, "--cb": u.canopyBottomY, "--fx": a.foot, "--ar": a.w / a.h, "--ac": a.accent, "--i": i,
                  } as React.CSSProperties}
                >
                  <div className="um-tilt">
                    <div className="um-sway">
                      <div className="um-art" ref={(el) => { arts.current[key] = el; }} aria-hidden="true">
                        <span className="um-ground" />
                        <img className="um-pole" src={`/umbrellas/${key}.webp`} width={a.w} height={a.h} alt="" />
                        <img className="um-canopy" src={`/umbrellas/${key}.webp`} width={a.w} height={a.h} alt="" />
                        <span className="um-burst">
                          {BURST.map((b, j) => (
                            <i key={j} style={{ "--x": `${b.x}%`, "--d": `${b.d}s`, "--t": `${b.t}s`, "--s": `${b.s}px` } as React.CSSProperties} />
                          ))}
                        </span>
                      </div>
                      <div className="um-text" ref={(el) => { texts.current[key] = el; }}>
                        <h3 style={line()}>{p.name}</h3>
                        <p className="um-tagline" style={line()}>{p.tagline}</p>
                        <ul className="um-hl">{p.highlights.map((h) => <li key={h} style={line()}>{h}</li>)}</ul>
                        <ul className="um-tags" style={line()} aria-label="Tech stack">{p.stack.map((s) => <li key={s}>{s}</li>)}</ul>
                        <div className="um-links" style={line()}>
                          <a href={p.link} target="_blank" rel="noopener noreferrer" aria-label={`${p.name} on GitHub (opens in a new tab)`}>GitHub ↗</a>
                          {p.live && <a href={p.live} target="_blank" rel="noopener noreferrer" aria-label={`${p.name} live site (opens in a new tab)`}>Live ↗</a>}
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {playing && (
            <>
              {/* violet afterimages: same path, lagging behind; only visible while dashing */}
              {Array.from({ length: GHOSTS }, (_, g) => (
                <div key={g} className="um-char um-ghost" aria-hidden="true"
                  style={{ "--g": g + 1, transform: `translate(${pos[0]}px, ${pos[1]}px)` } as React.CSSProperties}>
                  <div className="um-pose">{look(RUN)}</div>
                </div>
              ))}
              <div className={`um-char is-${motion}`} aria-hidden="true" style={{ transform: `translate(${pos[0]}px, ${pos[1]}px)` }}>
                <div className={`um-pose is-${motion}`}>{look(frame)}</div>
              </div>
              <button className="intro-skip um-skip" onClick={finish}>Skip</button>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
