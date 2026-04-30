import Link from "next/link";

function formatMinutes(totalMinutes) {
  const rounded = Math.round(Number(totalMinutes || 0));
  const hours = Math.floor(rounded / 60);
  const minutes = rounded % 60;
  return `${hours}h ${String(minutes).padStart(2, "0")}m`;
}

export default function ScheduleChart({ basePath, period, data }) {
  const maxMinutes = Math.max(...data.map((item) => item.total_minutes), 1);

  return (
    <section className="panel">
      <div className="sectionHeader">
        <div>
          <p className="eyebrow">Horario</p>
          <h3>Tiempo de trabajo por becario</h3>
        </div>
        <div className="periodTabs">
          {["day", "week", "month"].map((item) => (
            <Link
              key={item}
              href={`${basePath}/horario?period=${item}`}
              className={`periodTab ${period === item ? "active" : ""}`}
            >
              {item === "day" ? "Dia" : item === "week" ? "Semana" : "Mes"}
            </Link>
          ))}
        </div>
      </div>
      <div className="chartGrid">
        {data.map((item) => (
          <div className="chartRow" key={item.id}>
            <div className="chartMeta">
              <strong>{item.name}</strong>
              <span className="muted">{formatMinutes(item.total_minutes)}</span>
            </div>
            <div className="chartBarTrack">
              <div
                className="chartBar"
                style={{ width: `${Math.max((item.total_minutes / maxMinutes) * 100, item.total_minutes > 0 ? 8 : 0)}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
