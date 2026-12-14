"use client";

import { useState } from "react";
import { PROFILE } from "@/data/portfolio";

export default function Contact() {
  const [label, setLabel] = useState("Copy email");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setLabel("Copied!");
    } catch {
      setLabel(PROFILE.email);
    }
    setTimeout(() => setLabel("Copy email"), 2000);
  };

  return (
    <>
      <section className="contact alt" id="contact">
        <div className="wrap">
          <h2>Let&apos;s cross blades.</h2>
          <p>Open to internships, full-time roles and hackathon teams.</p>
          <a className="mail" href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
          <div className="links">
            {PROFILE.links.map((l) => (
              <a key={l.label} className="btn ghost" href={l.url} target="_blank" rel="noopener">{l.label}</a>
            ))}
            <button className="btn" onClick={copy}>{label}</button>
          </div>
        </div>
      </section>
      <footer>© {new Date().getFullYear()} {PROFILE.name} · Click anywhere for a quick slash</footer>
    </>
  );
}
