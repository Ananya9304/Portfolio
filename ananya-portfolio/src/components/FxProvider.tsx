"use client";

import { createContext, useCallback, useContext, useEffect, useRef } from "react";
import { createFx, type FxEngine } from "@/lib/effects";
import type { MoveName } from "@/data/portfolio";

type Play = (name: MoveName | "slash", ...args: number[]) => void;
const FxContext = createContext<Play>(() => {});

/** Use inside any client component: const play = useFx(); play("water"); */
export const useFx = () => useContext(FxContext);

export default function FxProvider({ children }: { children: React.ReactNode }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engine = useRef<FxEngine | null>(null);

  useEffect(() => {
    const fx = createFx(canvasRef.current!);
    engine.current = fx;

    // Opening slash across the hero — right after the ink reveal (globals.css .nm timings)
    const intro = setTimeout(() => {
      const { W, H } = fx.size();
      fx.play("slash", -40, H * 0.62, W + 40, H * 0.34);
    }, 1250);

    // Quick slash wherever the visitor clicks (not on links/buttons)
    const onClick = (e: MouseEvent) => {
      if ((e.target as HTMLElement).closest("a,button")) return;
      fx.play("slash", e.clientX - 110, e.clientY + 70, e.clientX + 110, e.clientY - 70);
    };
    document.addEventListener("click", onClick);

    return () => {
      clearTimeout(intro);
      document.removeEventListener("click", onClick);
      fx.destroy();
    };
  }, []);

  const play = useCallback<Play>((name, ...args) => engine.current?.play(name, ...args), []);

  return (
    <FxContext.Provider value={play}>
      <canvas ref={canvasRef} className="fx" aria-hidden="true" />
      {children}
    </FxContext.Provider>
  );
}
