"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { shakeScreen, useReplayIntro } from "@/lib/useReplayIntro";
import { CHARACTERS, type MoveName } from "@/data/portfolio";
import { useFx } from "./FxProvider";
import Silhouette from "./Silhouette";
import { FRAME_MS, SpriteFrame, useSpriteMeta } from "./Sprite";

// ============================================================
//  SECTION INTRO — plays EVERY time its section comes ~35% into view:
//  content hides → character slides in → plays all its moves (FX + screen
//  shake on each strike) → dashes out → element-styled content reveal.
//  Leaving the viewport cancels and resets it, so it replays next time.
//  The character's sprite comes from CHARACTERS in portfolio.ts; until that sheet exists, a coloured silhouette is used.
// ============================================================

type Phase = "idle" | "in" | "move" | "out" | "reveal" | "done";

/** Character colours (silhouette fallback). */
const COLORS: Record<MoveName, string> = { water: "#3aa0ff", volt: "#b45cff", wind: "#4fd99a", flame: "#ff7a1a" };
const SLIDE_MS = 300;
const SILHOUETTE_MOVES = 4;

/** Element-styled reveals: which items get a stagger index, and how long the reveal runs.
 *  Delays/durations here must match the matching block in globals.css. */
const flameContactStart = (steps: number) => (steps - 1) * 160 + 750 + 150;
/** The water section (Techniques) runs its own in-stage intro, so it isn't handled here. */
type Character = Exclude<MoveName, "water">;
const REVEALS: Record<Character, { groups: string[]; total: (n: number[]) => number }> = {
  volt: { groups: [".p"], total: ([n]) => 150 + (n - 1) * 180 + 650 },                    // flash + jitter + border crackle
  wind: { groups: [".row"], total: ([n]) => Math.max(100 + (n - 1) * 90 + 700, 2400) },  // blow-in (+ petals)
  flame: {
    groups: [".st", ".contact .mail, .contact .links > *"],
    total: ([a, b]) => flameContactStart(a) + (b - 1) * 220 + 700,                       // burn-in, then links ignite
  },
};

const PETALS = [
  { y: 12, d: 0, t: 2.1, s: 9 }, { y: 30, d: 0.25, t: 1.8, s: 7 }, { y: 48, d: 0.1, t: 2.2, s: 10 },
  { y: 64, d: 0.45, t: 1.9, s: 8 }, { y: 80, d: 0.3, t: 2, s: 6 }, { y: 22, d: 0.6, t: 1.7, s: 8 }, { y: 70, d: 0.75, t: 1.6, s: 7 },
];

export default function SectionIntro({ character, children }: { character: Character; children: React.ReactNode }) {
  const play = useFx();
  const ref = useRef<HTMLDivElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const [phase, setPhase] = useState<Phase>("idle");
  const [frame, setFrame] = useState({ row: 0, col: 0 });
  const [band, setBand] = useState({ top: 0, height: 0 });
  const [contactStart, setContactStart] = useState(0);

  const sprite = CHARACTERS[character].sprite;
  const meta = useSpriteMeta(sprite.meta);
  const metaRef = useRef(meta);
  useEffect(() => { metaRef.current = meta; });

  const clear = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  const at = (ms: number, fn: () => void) => timers.current.push(setTimeout(fn, ms));

  const skip = useCallback(() => { clear(); document.documentElement.classList.remove("shaking"); setPhase("done"); }, []);

  const start = useCallback(() => {
    clear();
    const root = ref.current!;
    // Keep the character in the on-screen part of the section, below the fixed nav.
    const r = root.getBoundingClientRect();
    const top = Math.max(0, 64 - r.top);
    const bottom = Math.min(r.height, innerHeight - r.top);
    setBand({ top, height: Math.max(220, bottom - top) });

    // Number each reveal group for its stagger.
    const counts = REVEALS[character].groups.map((sel) => {
      const els = root.querySelectorAll<HTMLElement>(sel);
      els.forEach((el, i) => el.style.setProperty("--rv-i", String(i)));
      return Math.max(1, els.length);
    });
    if (character === "flame") setContactStart(flameContactStart(counts[0]));

    // Character: slide in → every move row (wind-up, strike + FX + shake, finish) → dash out → reveal.
    const m = metaRef.current;
    const rows = m ? m.rows : SILHOUETTE_MOVES;
    setFrame({ row: 0, col: 0 });
    setPhase("in");
    let t = SLIDE_MS;
    for (let row = 0; row < rows; row++) {
      at(t, () => { setPhase("move"); setFrame({ row, col: 0 }); });
      t += FRAME_MS[0];
      at(t, () => { setFrame({ row, col: 1 }); play(character); shakeScreen(); });
      t += FRAME_MS[1];
      at(t, () => setFrame({ row, col: 2 }));
      t += FRAME_MS[2];
    }
    at(t, () => setPhase("out"));
    t += SLIDE_MS;
    at(t, () => setPhase("reveal"));
    t += REVEALS[character].total(counts);
    at(t, () => setPhase("done"));
  }, [character, play]);

  useReplayIntro(ref, {
    onEnter: start,
    onLeave: () => { clear(); setPhase("idle"); },
    onReduced: () => setPhase("done"),
  });
  useEffect(() => clear, []);

  const playing = phase === "in" || phase === "move" || phase === "out";
  const pose = ["windup", "strike", "finish"][frame.col];

  return (
    <div
      ref={ref}
      className="intro"
      data-el={character}
      data-phase={phase}
      style={contactStart ? ({ "--contact-start": `${contactStart}ms` } as React.CSSProperties) : undefined}
    >
      {children}

      {playing && (
        <div className="intro-stage" style={{ "--cc": COLORS[character] } as React.CSSProperties}>
          <div className="intro-band" style={{ top: band.top, height: band.height }}>
            <div className={`intro-char ${phase}`} aria-hidden="true">
              {meta ? (
                <SpriteFrame src={sprite.src} meta={meta} row={frame.row} col={frame.col} />
              ) : (
                <div className={`intro-sil ${phase === "move" ? pose : ""}`} key={frame.row}>
                  <Silhouette color={COLORS[character]} />
                </div>
              )}
            </div>
            <button className="intro-skip" onClick={skip}>Skip</button>
          </div>
        </div>
      )}

      {character === "wind" && phase === "reveal" && (
        <div className="petals" aria-hidden="true">
          {PETALS.map((p, i) => (
            <i key={i} style={{ "--y": `${p.y}%`, "--d": `${p.d}s`, "--t": `${p.t}s`, "--s": `${p.s}px` } as React.CSSProperties} />
          ))}
        </div>
      )}
    </div>
  );
}
