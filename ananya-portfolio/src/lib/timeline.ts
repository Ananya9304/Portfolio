/**
 * One timeline, one clock (used by the Techniques and Projects sequences).
 * Every `wait(ms)` ends at a fixed offset from the moment the timeline was created (rAF-driven),
 * so steps never drift or overlap. Each wait resolves `false` once `signal` is aborted:
 *   if (!(await wait(300))) return;
 */
export function timeline(signal: AbortSignal) {
  const t0 = performance.now();
  let end = 0;
  return (ms: number) => new Promise<boolean>((resolve) => {
    end += ms;
    let raf = 0;
    const onAbort = () => { cancelAnimationFrame(raf); resolve(false); };
    const tick = (now: number) => {
      if (now - t0 >= end) { signal.removeEventListener("abort", onAbort); resolve(!signal.aborted); }
      else raf = requestAnimationFrame(tick);
    };
    if (signal.aborted) return resolve(false);
    signal.addEventListener("abort", onAbort, { once: true });
    raf = requestAnimationFrame(tick);
  });
}
