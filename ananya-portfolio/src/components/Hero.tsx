import { PROFILE } from "@/data/portfolio";

export default function Hero() {
  return (
    <header className="hero" id="top">
      <div className="wrap">
        <div className="kana" aria-hidden="true">刃の道</div>
        <p className="tag">{PROFILE.role} · {PROFILE.place}</p>
        <h1 className="nm" aria-label={PROFILE.name}>
          <span className="ink">
            <span className="cut">
              <span className="a">{PROFILE.name}</span>
              <span className="b" aria-hidden="true">{PROFILE.name}</span>
            </span>
          </span>
          <span className="hanko" aria-hidden="true">A</span>
        </h1>
        <p className="lead">{PROFILE.tagline}</p>
        <div className="cta">
          <a className="btn" href="#work">See my work</a>
          <a className="btn ghost" href="#contact">Get in touch</a>
          {PROFILE.resume && (
            <a className="btn ghost" href={PROFILE.resume} target="_blank" rel="noopener">Resume</a>
          )}
        </div>
      </div>
    </header>
  );
}
