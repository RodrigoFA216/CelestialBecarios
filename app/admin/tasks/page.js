import { AdminTaskBoard, DashboardShell } from "@/components/dashboard";
import { createTask } from "@/lib/actions";
import { getAdminDashboardData } from "@/lib/data";

export default async function AdminTasksPage() {
  const data = await getAdminDashboardData();
  const interns = data.users.filter((entry) => entry.role === "intern");

  return (
    <DashboardShell role="admin" title="Tasks" subtitle="Asignacion, revision y liberacion de tareas.">
      <section className="grid12">
        <div className="panel span4">
          <p className="eyebrow">Nueva Tarea</p>
          <h3>Asignar trabajo a un becario</h3>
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
              <label htmlFor="assigneeUserId">Becario</label>
              <select id="assigneeUserId" name="assigneeUserId" required>
                {interns.map((intern) => (
                  <option key={intern.id} value={intern.id}>{intern.name}</option>
                ))}
              </select>
            </div>
            <div className="field full">
              <label htmlFor="leaderId">Lider</label>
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
              <button type="submit">Asignar tarea</button>
            </div>
          </form>
        </div>
        <div className="span8">
          <AdminTaskBoard tasks={data.tasks} interns={interns} />
        </div>
      </section>
    </DashboardShell>
  );
}
