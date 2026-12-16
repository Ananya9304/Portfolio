"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CHARACTERS, JOURNEY } from "@/data/portfolio";
import { shakeScreen, useReplayIntro } from "@/lib/useReplayIntro";
import { timeline } from "@/lib/timeline";
import { useFx } from "./FxProvider";
import Silhouette from "./Silhouette";
import { SpriteFrame, useSpriteMeta } from "./Sprite";

// ============================================================
//  JOURNEY — a single-colour timeline in a dark panel.
//  Every time the section comes into view: the fire warrior rises in the centre, above the
//  timeline line, and never moves sideways. Each of his three moves burns in part of the
//  timeline (a golden edge wipes upward, with embers): the middle item, then the two beside it,
//  then the outer two as he vanishes into embers. On phones the items burn in top to bottom.
//  Desktop: one row. Tablet: one row that scrolls (with snap) if it doesn't fit. Phone: vertical.
//  Styles + timings: globals.css (.jr). Keep T in step with it.
// ============================================================

type Phase = "idle" | "seq" | "out" | "done";

/** Timeline (ms). The CSS animations in globals.css (.jr) use the same values. */
const T = {
  rise: [220, 260, 500], // Rising Flame: fire burst → fire pillar → standing
  pause: 400,
  windup: 260,
  strike: 160,           // flame FX + small shake here
  finish: 500,
  burn: 750,             // items burn in
};
/** Which items (indexes into JOURNEY) each attack move reveals: centre → outward; on phones, top → bottom. */
const GROUPS = [[2], [1, 3], [0, 4]];
const GROUPS_PHONE = [[0], [1, 2], [3, 4]];
/** Standing frame (end of Rising Flame), used between moves. */
const READY = { row: 0, col: 2 };
const SILHOUETTE = "#f5a524";

const sprite = CHARACTERS.flame.sprite;

export default function Journey() {
  const play = useFx();
  const ref = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const run = useRef<AbortController | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [lit, setLit] = useState<number[]>([]); // items burned in so far
  const [frame, setFrame] = useState({ row: 0, col: 0 });
  const [ready, setReady] = useState(false);
  const [top, setTop] = useState(0);

  const meta = useSpriteMeta(sprite.meta);

  const cancel = () => { run.current?.abort(); run.current = null; };

  /** His top (stage px): feet on the timeline line, kept on screen below the nav. */
  const measure = () => {
    const stage = ref.current!;
    const S = stage.getBoundingClientRect();
    const L = list.current!.getBoundingClientRect();
    const sh = parseFloat(getComputedStyle(stage).getPropertyValue("--sh")) || 320;
    const onLine = L.top - S.top + parseFloat(getComputedStyle(list.current!).paddingTop) - sh; // the line runs along the items' top edge
    return Math.round(Math.min(Math.max(onLine, 64 - S.top), innerHeight - S.top - sh));
  };

  const finish = useCallback(() => { cancel(); document.documentElement.classList.remove("shaking"); setPhase("done"); }, []);

  const start = useCallback(async () => {
    cancel();
    const ctl = new AbortController();
    run.current = ctl;
    const wait = timeline(ctl.signal);
    const phone = !matchMedia("(min-width: 640px)").matches;
    const groups = phone ? GROUPS_PHONE : GROUPS;

    // A scrolling row (tablet): centre it, so the middle item burns in under him.
    const ol = list.current!;
    if (!phone) ol.scrollLeft = (ol.scrollWidth - ol.clientWidth) / 2;

    setTop(measure());
    setLit([]);
    setReady(false);
    setFrame({ row: 0, col: 0 });
    setPhase("seq");

    for (let col = 0; col < 3; col++) {                              // Rising Flame
      setFrame({ row: 0, col });
      if (!(await wait(T.rise[col]))) return;
    }
    setFrame(READY); setReady(true);
    if (!(await wait(T.pause))) return;

    for (let g = 0; g < groups.length; g++) {
      const row = g + 1;
      setReady(false);
      setFrame({ row, col: 0 });                                     // wind-up → strike → finish
      if (!(await wait(T.windup))) return;
      setFrame({ row, col: 1 }); play("flame"); shakeScreen();
      if (!(await wait(T.strike))) return;
      setFrame({ row, col: 2 });
      if (!(await wait(T.finish))) return;
      const last = g === groups.length - 1;
      if (last) setPhase("out");                                     // Solar Burst: he vanishes into embers
      else { setFrame(READY); setReady(true); }
      setLit((l) => [...l, ...groups[g]]);                           // the group burns in
      if (!(await wait(T.burn))) return;
    }
    setPhase("done");
    run.current = null;
  }, [play]);

  useReplayIntro(ref, {
    onEnter: start,
    onLeave: () => { cancel(); setLit([]); setPhase("idle"); },
    onReduced: () => setPhase("done"),
  });
  useEffect(() => cancel, []);

  const playing = phase === "seq" || phase === "out";
  const pose = ["windup", "strike", "finish"][frame.col];

  return (
    <section id="path" className="jr-sec" data-phase={phase}>
      <div className="wrap">
        <div className="head">
          <h2>Journey</h2>
          <p>Every swordsman trains before the first real fight.</p>
        </div>

        <div ref={ref} className="jr" data-phase={phase}>
          <div className="steps">
            <ol className="jr-list" ref={list}>
              {JOURNEY.map((x, i) => (
                <li key={x.title} className={`st${phase === "done" || lit.includes(i) ? " is-on" : ""}`}>
                  <div className="st-body">
                    <div className="st-in">
                      <b>{x.label}</b>
                      <h3>{x.title}</h3>
                      <p>{x.text}</p>
                    </div>
                    {/* glowing edge + embers for the burn-in */}
                    <span className="burn" aria-hidden="true"><i /><i /><i /><i /></span>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {playing && (
            <div className="jr-char" aria-hidden="true" style={{ top }}>
              <div className={`jr-pose is-${phase}${ready && phase === "seq" ? " is-ready" : ""}`}>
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

          {playing && <button className="intro-skip jr-skip" onClick={finish}>Skip</button>}
        </div>
      </div>
    </section>
  );
}
