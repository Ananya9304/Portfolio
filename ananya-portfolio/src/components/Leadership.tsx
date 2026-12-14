import { ACHIEVEMENTS, LEADERSHIP } from "@/data/portfolio";

export default function Leadership() {
  return (
    <section className="alt" id="leadership">
      <div className="wrap two">
        <div>
          <h2>Leadership</h2>
          {LEADERSHIP.map((x) => (
            <div className="row" key={x.org}>
              <h3>{x.title}</h3>
              <b>{x.org}</b>
              <p>{x.text}</p>
            </div>
          ))}
        </div>
        <div>
          <h2>Achievements</h2>
          {ACHIEVEMENTS.map((x) => (
            <div className="row ach" key={x.title}>
              <h3>{x.title}</h3>
              <p>{x.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
