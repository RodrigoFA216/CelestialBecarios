import { DashboardShell, InternTaskBoard } from "@/components/dashboard";
import { createTask } from "@/lib/actions";
import { getSessionUser } from "@/lib/auth";
import { getInternDashboardData } from "@/lib/data";

export default async function InternTasksPage() {
  const user = await getSessionUser();
  const data = await getInternDashboardData(user.id);

  return (
    <DashboardShell role="intern" title="Tasks" subtitle="Creacion de tareas propias y solicitudes al admin." currentSession={data.currentSession}>
      <section className="grid12">
        <div className="panel span4">
          <p className="eyebrow">Nueva Tarea</p>
          <h3>Agregar trabajo nuevo</h3>
          <form action={createTask} className="formGrid">
            <div className="field full">
              <label htmlFor="projectId">Proyecto</label>
              <select id="projectId" name="projectId" required>
                {data.projects.map((project) => (
                  <option key={project.id} value={project.id}>{project.name}</option>
                ))}
              </select>
            </div>
            <div className="field full">
              <label htmlFor="leaderId">Lider a cargo</label>
              <select id="leaderId" name="leaderId" required>
                {data.leaders.map((leader) => (
                  <option key={leader.id} value={leader.id}>{leader.priority}. {leader.name}</option>
                ))}
              </select>
            </div>
            <div className="field full">
              <label htmlFor="title">Tarea</label>
              <input id="title" name="title" required />
            </div>
            <div className="field full">
              <label htmlFor="details">Detalle</label>
              <textarea id="details" name="details" />
            </div>
            <div className="field full">
              <button type="submit">Agregar tarea</button>
            </div>
          </form>
        </div>
        <div className="panel span4">
          <p className="eyebrow">Proyectos</p>
          <h3>Asignaciones actuales</h3>
          <div className="stack">
            {data.projects.map((project) => (
              <div className="projectCard" key={project.id}>
                <strong>{project.name}</strong>
                <div className="muted">{project.branch_name}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="span4">
          <div className="panel">
            <p className="eyebrow">Resumen</p>
            <div className="statsGrid">
              <div className="metric"><div className="muted">Activas</div><h3>{data.tasks.filter((task) => task.status === "active").length}</h3></div>
              <div className="metric"><div className="muted">Pendientes de cierre</div><h3>{data.tasks.filter((task) => task.status === "pending_closure").length}</h3></div>
              <div className="metric"><div className="muted">Pendientes de cambio</div><h3>{data.tasks.filter((task) => task.status === "pending_reassignment").length}</h3></div>
            </div>
          </div>
        </div>
        <div className="span12">
          <InternTaskBoard tasks={data.tasks} />
        </div>
      </section>
    </DashboardShell>
  );
}
