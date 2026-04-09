import Link from "next/link";
import { notFound } from "next/navigation";
import RankBadge from "@/components/RankBadge";
import { addTaskUpdate, saveHours } from "@/lib/actions";
import { getInternDashboard } from "@/lib/data";

export default async function InternPage({ params }) {
  const data = await getInternDashboard(Number(params.id));

  if (!data.user || data.user.role !== "intern") {
    notFound();
  }

  const today = new Date().toISOString().slice(0, 10);
  const todayEntry = data.entries.find((entry) => String(entry.entry_date).slice(0, 10) === today);
  const currentRank = data.ranking.find((item) => item.id === data.user.id);

  return (
    <main className="shell">
      <section className="hero">
        <div>
          <p className="eyebrow">Celestial Becarios</p>
          <h1>{data.user.name}</h1>
          <p className="muted">Registra tu trabajo del dia, captura horas y revisa tu posicion en el ranking.</p>
        </div>
        <div className="card">
          <p className="eyebrow">Navegacion</p>
          <div className="stack">
            <Link className="button" href="/">
              Volver al admin
            </Link>
            <RankBadge tier={currentRank?.tier || "Oro"} />
          </div>
        </div>
      </section>

      <div className="grid12">
        <div className="panel span12">
          <div className="statsGrid">
            <div className="metric">
              <div className="muted">Proyectos asignados</div>
              <h3>{data.assignments.length}</h3>
            </div>
            <div className="metric">
              <div className="muted">Horas acumuladas</div>
              <h3>{data.ranking.find((item) => item.id === data.user.id)?.total_hours || 0}</h3>
            </div>
            <div className="metric">
              <div className="muted">Posicion global</div>
              <h3>#{currentRank?.position || "-"}</h3>
            </div>
            <div className="metric">
              <div className="muted">Horas hoy</div>
              <h3>{todayEntry?.hours || 0}</h3>
            </div>
          </div>
        </div>

        <div className="panel span7">
          <p className="eyebrow">Mis Proyectos</p>
          <h3>Puedes trabajar en mas de un proyecto</h3>
          <div className="stack">
            {data.assignments.length > 0 ? (
              data.assignments.map((assignment) => (
                <div className="projectCard" key={assignment.id}>
                  <h4>{assignment.project_name}</h4>
                  <p className="muted">{assignment.description}</p>
                  <div className="tagRow">
                    <span className="tag">{assignment.branch_name}</span>
                    <span className="pill">Asignado {String(assignment.assigned_at).slice(0, 10)}</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="emptyState">Aun no tienes proyectos asignados.</div>
            )}
          </div>
        </div>

        <div className="panel span5">
          <p className="eyebrow">Registrar Horas</p>
          <h3>Solo disponible para el dia actual</h3>
          <form action={saveHours} className="formGrid">
            <input type="hidden" name="userId" value={data.user.id} />
            <div className="field full">
              <label htmlFor="entryDate">Fecha</label>
              <input id="entryDate" name="entryDate" type="date" defaultValue={today} min={today} max={today} required />
            </div>
            <div className="field full">
              <label htmlFor="hours">Horas del dia</label>
              <input id="hours" name="hours" type="number" min="1" max="24" step="0.5" defaultValue={todayEntry?.hours || ""} required />
            </div>
            <div className="field full">
              <button type="submit">Guardar horas</button>
            </div>
          </form>
        </div>

        <div className="panel span7">
          <p className="eyebrow">Actualizar Trabajo</p>
          <h3>Describe que estas realizando en un proyecto</h3>
          <form action={addTaskUpdate} className="formGrid">
            <input type="hidden" name="userId" value={data.user.id} />
            <div className="field full">
              <label htmlFor="projectId">Proyecto</label>
              <select id="projectId" name="projectId" required disabled={data.assignments.length === 0}>
                {data.assignments.map((assignment) => (
                  <option key={assignment.project_id} value={assignment.project_id}>
                    {assignment.project_name}
                  </option>
                ))}
              </select>
            </div>
            <div className="field full">
              <label htmlFor="detail">Actividad</label>
              <textarea id="detail" name="detail" required />
            </div>
            <div className="field full">
              <button type="submit" disabled={data.assignments.length === 0}>
                Agregar avance
              </button>
            </div>
          </form>
        </div>

        <div className="panel span5">
          <p className="eyebrow">Ranking</p>
          <h3>Motivacion del equipo</h3>
          <div className="rankList">
            {data.ranking.map((item) => (
              <div className="rankItem" key={item.id}>
                <div className="rankMain">
                  <div className="rankPosition">{item.position}</div>
                  <div>
                    <strong>{item.name}</strong>
                    <div className="muted">{item.total_hours} horas</div>
                  </div>
                </div>
                <RankBadge tier={item.tier} />
              </div>
            ))}
          </div>
        </div>

        <div className="panel span6">
          <p className="eyebrow">Ultimos Avances</p>
          <h3>Tu bitacora</h3>
          <div className="stack">
            {data.updates.length > 0 ? (
              data.updates.map((update) => (
                <div className="timelineItem" key={update.id}>
                  <strong>{update.project_name}</strong>
                  <p>{update.detail}</p>
                  <div className="muted">{new Date(update.created_at).toLocaleString("es-MX")}</div>
                </div>
              ))
            ) : (
              <div className="emptyState">Aun no has registrado avances.</div>
            )}
          </div>
        </div>

        <div className="panel span6">
          <p className="eyebrow">Historial de Horas</p>
          <h3>Ultimos 7 registros</h3>
          <div className="stack">
            {data.entries.length > 0 ? (
              data.entries.map((entry) => (
                <div className="timelineItem" key={entry.id}>
                  <strong>{String(entry.entry_date).slice(0, 10)}</strong>
                  <div className="muted">{entry.hours} horas registradas</div>
                </div>
              ))
            ) : (
              <div className="emptyState">Todavia no hay horas registradas.</div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
