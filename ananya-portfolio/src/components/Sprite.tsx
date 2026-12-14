"use client";

import { useEffect, useState } from "react";

// ============================================================
//  Sprite-sheet helpers used by SectionIntro.
//  Sheet layout: rows = moves, cols = wind-up / strike / finish.
//  Size comes from CSS: set --sh (frame height) on a parent.
// ============================================================

export type SpriteMeta = {
  frameWidth: number;
  frameHeight: number;
  rows: number;
  cols: number;
  anchorX: number; // character's feet / body centre inside a frame, in sheet px
  moves: string[];
};

/** Frame durations: wind-up, strike, finish (ms). */
export const FRAME_MS = [180, 120, 350] as const;

const cache = new Map<string, Promise<SpriteMeta | null>>();

/** Loads a sheet.json; null while loading or if the file doesn't exist (caller falls back to a silhouette). */
export function useSpriteMeta(url?: string) {
  const [meta, setMeta] = useState<SpriteMeta | null>(null);
  useEffect(() => {
    if (!url) return;
    let alive = true;
    if (!cache.has(url)) cache.set(url, fetch(url).then((r) => (r.ok ? r.json() : null)).catch(() => null));
    cache.get(url)!.then((m) => alive && setMeta(m));
    return () => { alive = false; };
  }, [url]);
  return meta;
}

/** One frame of the sheet. Width/position are derived in CSS from --sh, --ar (aspect) and --ax (anchor). */
export function SpriteFrame({ src, meta, row, col, className = "" }: {
  src: string;
  meta: SpriteMeta;
  row: number;
  col: number;
  className?: string;
}) {
  const pos = (n: number, i: number) => (n > 1 ? (i / (n - 1)) * 100 : 0);
  return (
    <div
      className={`sprite ${className}`}
      aria-hidden="true"
      style={{
        "--ar": meta.frameWidth / meta.frameHeight,
        "--ax": meta.anchorX / meta.frameWidth,
        backgroundImage: `url(${src})`,
        backgroundSize: `${meta.cols * 100}% ${meta.rows * 100}%`,
        backgroundPosition: `${pos(meta.cols, col)}% ${pos(meta.rows, row)}%`,
      } as React.CSSProperties}
    />
  );
}
