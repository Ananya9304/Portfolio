import { JOURNEY } from "@/data/portfolio";

export default function Journey() {
  return (
    <section id="path">
      <div className="wrap">
        <div className="head">
          <h2>Journey</h2>
          <p>Every swordsman trains before the first real fight.</p>
        </div>
        <div className="steps">
          {JOURNEY.map((x) => (
            <div className="st" key={x.title}>
              <div className="st-in">
                <b>{x.year}</b>
                <h3>{x.title}</h3>
                <p>{x.text}</p>
              </div>
              {/* burning edge + embers for the flame reveal */}
              <span className="burn" aria-hidden="true"><i /><i /><i /><i /></span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
