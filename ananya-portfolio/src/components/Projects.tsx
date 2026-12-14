import { PROJECTS } from "@/data/portfolio";

export default function Projects() {
  return (
    <section id="work">
      <div className="wrap">
        <div className="head">
          <h2>Projects</h2>
          <p>Missions taken on — from architecture to deployment.</p>
        </div>
        <div className="proj">
          {PROJECTS.map((p, i) => (
            <article key={p.name} className="p" style={{ "--c": p.color } as React.CSSProperties}>
              <div className="art" aria-hidden="true">
                <svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice">
                  <rect width="400" height="260" fill="#0f0e22" />
                  <circle cx={290 - i * 120} cy="90" r="60" fill={p.color} opacity=".9" />
                  <path d="M0 210 L90 140 L160 190 L250 120 L330 180 L400 140 V260 H0Z" fill="#221f4d" />
                  <path d={`M-20 ${250 - i * 20} L420 ${40 + i * 30}`} stroke="#fff" strokeWidth="4" />
                  <path d={`M-20 ${257 - i * 20} L420 ${47 + i * 30}`} stroke={p.color} strokeWidth="3" />
                </svg>
              </div>
              <div className="tx">
                <div className="rank">{p.rank} · {p.date}</div>
                <h3>{p.name}</h3>
                <ul className="pts">{p.points.map((x) => <li key={x}>{x}</li>)}</ul>
                <ul className="stack">{p.stack.map((x) => <li key={x}>{x}</li>)}</ul>
                <a href={p.link} target="_blank" rel="noopener">View on GitHub →</a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
