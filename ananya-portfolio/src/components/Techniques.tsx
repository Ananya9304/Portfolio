import { TECHNIQUES } from "@/data/portfolio";

/** Techniques as an unrolling ninja scroll. Reveal choreography lives in globals.css (.intro[data-el="water"]). */
export default function Techniques() {
  return (
    <section id="skills">
      <div className="wrap">
        <div className="head">
          <h2>Techniques</h2>
          <p>Each skill set is a blade style, written into the scroll.</p>
        </div>
        <div className="scroll">
          <span className="rod l" aria-hidden="true" />
          <div className="paper">
            <div className="cols">
              {TECHNIQUES.map((t, col) => (
                <div className="col" key={t.move} style={{ "--c": t.color, "--col": col } as React.CSSProperties}>
                  <span className="kanji" aria-hidden="true">{t.kanji}</span>
                  <h3>
                    {t.role}
                    <span className="seal" aria-hidden="true">技</span>
                  </h3>
                  <p className="style">{t.name}</p>
                  <ul>
                    {t.skills.map((s, i) => (
                      <li key={s} style={{ "--i": i } as React.CSSProperties}>{s}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
          <span className="rod r" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
