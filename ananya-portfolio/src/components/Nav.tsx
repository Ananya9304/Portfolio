"use client";

import { useEffect, useRef, useState } from "react";
import { PROFILE } from "@/data/portfolio";

const LINKS = [
  ["skills", "Techniques"],
  ["work", "Projects"],
  ["leadership", "Leadership"],
  ["path", "Journey"],
  ["contact", "Contact"],
] as const;

export default function Nav() {
  const [active, setActive] = useState(-1); // index into LINKS, -1 = hero
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // Scroll-spy: a thin band across the middle of the viewport decides the current section.
  useEffect(() => {
    const seen = new Set<string>();
    const pick = () => {
      const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
      setActive(atEnd ? LINKS.length - 1 : LINKS.findIndex(([id]) => seen.has(id)));
    };
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => (e.isIntersecting ? seen.add(e.target.id) : seen.delete(e.target.id)));
        pick();
      },
      { rootMargin: "-45% 0px -54% 0px" },
    );
    LINKS.forEach(([id]) => { const el = document.getElementById(id); if (el) io.observe(el); });

    // Progress bar + "scrolled" state + end-of-page fallback for the spy
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - innerHeight;
      if (barRef.current) barRef.current.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
      setScrolled(scrollY > 40);
      pick();
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
    };
  }, []);

  // Mobile menu: Escape closes, focus moves in on open and back to ☰ on close, closes if resized to desktop.
  useEffect(() => {
    if (!open) return;
    panelRef.current?.querySelector("a")?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); btnRef.current?.focus(); } };
    const mq = matchMedia("(min-width: 768px)");
    const onMq = () => mq.matches && setOpen(false);
    document.addEventListener("keydown", onKey);
    mq.addEventListener("change", onMq);
    return () => { document.removeEventListener("keydown", onKey); mq.removeEventListener("change", onMq); };
  }, [open]);

  const link = ([id, label]: (typeof LINKS)[number], i: number, onClick?: () => void) => (
    <a
      key={id}
      href={`#${id}`}
      className={i === active ? "on" : i < active ? "done" : undefined}
      aria-current={i === active ? "location" : undefined}
      onClick={onClick}
      style={{ "--i": i } as React.CSSProperties}
    >
      <span className="seal" aria-hidden="true" />
      {label}
    </a>
  );

  return (
    <>
      <div className="progress" ref={barRef} aria-hidden="true" />
      <nav className={scrolled ? "scrolled" : undefined} aria-label="Main">
        <div className="wrap">
          <a className="brand" href="#top">刃<i>.</i> {PROFILE.name.split(" ")[0]}</a>
          <div className="menu">{LINKS.map((l, i) => link(l, i))}</div>
          <button
            ref={btnRef}
            className="burger"
            aria-expanded={open}
            aria-controls="mnav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((o) => !o)}
          >
            <span aria-hidden="true">{open ? "✕" : "☰"}</span>
          </button>
        </div>
      </nav>
      <div id="mnav" className={`mnav${open ? " open" : ""}`} ref={panelRef} inert={!open}>
        <div className="mnav-links">{LINKS.map((l, i) => link(l, i, () => setOpen(false)))}</div>
        <span className="rod" aria-hidden="true" />
      </div>
    </>
  );
}
