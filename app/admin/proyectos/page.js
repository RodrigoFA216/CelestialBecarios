import { DashboardShell } from "@/components/dashboard";
import { assignProject, createIntern, createProject } from "@/lib/actions";
import { getAdminDashboardData } from "@/lib/data";

export default async function AdminProyectosPage() {
  const data = await getAdminDashboardData();
  const interns = data.users.filter((entry) => entry.role === "intern");

  return (
    <DashboardShell role="admin" title="Proyectos" subtitle="Ramas, proyectos y asignaciones por becario.">
      <section className="grid12">
        <div className="panel span4">
          <p className="eyebrow">Nuevo Proyecto</p>
          <h3>Alta de proyectos</h3>
          <form action={createProject} className="formGrid">
            <div className="field full">
              <label htmlFor="name">Nombre</label>
              <input id="name" name="name" required />
            </div>
            <div className="field">
              <label htmlFor="branchId">Rama</label>
              <select id="branchId" name="branchId" required>
                {data.branches.map((branch) => (
                  <option key={branch.id} value={branch.id}>{branch.name}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="parentProjectId">Padre</label>
              <select id="parentProjectId" name="parentProjectId">
                <option value="">Sin proyecto padre</option>
                {data.projects.map((project) => (
                  <option key={project.id} value={project.id}>{project.name}</option>
                ))}
              </select>
            </div>
            <div className="field full">
              <label htmlFor="description">Descripcion</label>
              <textarea id="description" name="description" required />
            </div>
            <div className="field full">
              <button type="submit">Crear proyecto</button>
            </div>
          </form>
        </div>
        <div className="panel span4">
          <p className="eyebrow">Asignacion</p>
          <h3>Vincular becarios a proyectos</h3>
          <form action={assignProject} className="formGrid">
            <div className="field full">
              <label htmlFor="projectId">Proyecto</label>
              <select id="projectId" name="projectId" required>
                {data.projects.map((project) => (
                  <option key={project.id} value={project.id}>{project.name}</option>
                ))}
              </select>
            </div>
            <div className="field full">
              <label htmlFor="userId">Becario</label>
              <select id="userId" name="userId" required>
                {interns.map((intern) => (
                  <option key={intern.id} value={intern.id}>{intern.name}</option>
                ))}
              </select>
            </div>
            <div className="field full">
              <button type="submit">Asignar proyecto</button>
            </div>
          </form>
        </div>
        <div className="panel span4">
          <p className="eyebrow">Ramas</p>
          <h3>Mapa de proyectos</h3>
          <div className="stack">
            {data.branches.map((branch) => (
              <div className="projectCard" key={branch.id}>
                <strong>{branch.name}</strong>
                <div className="tagRow">
                  {data.projects.filter((project) => project.branch_id === branch.id).map((project) => (
                    <span key={project.id} className="tag">{project.name}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="panel span12">
          <p className="eyebrow">Nuevo Becario</p>
          <h3>Alta de usuario de becario</h3>
          <form action={createIntern} className="formGrid">
            <div className="field">
              <label htmlFor="internName">Nombre</label>
              <input id="internName" name="name" required />
            </div>
            <div className="field">
              <label htmlFor="internEmail">Correo</label>
              <input id="internEmail" name="email" type="email" required />
            </div>
            <div className="field">
              <label htmlFor="internUsername">Usuario</label>
              <input id="internUsername" name="username" placeholder="Opcional, se genera si lo dejas vacio" />
            </div>
            <div className="field">
              <label htmlFor="internPassword">Contrasena</label>
              <input id="internPassword" name="password" placeholder="Celestial123 por default" />
            </div>
            <div className="field full">
              <button type="submit">Crear becario</button>
            </div>
          </form>
        </div>
        <div className="panel span12">
          <div className="tableWrap">
            <table>
              <thead>
                <tr>
                  <th>Proyecto</th>
                  <th>Becario</th>
                  <th>Asignado por</th>
                  <th>Fecha</th>
                </tr>
              </thead>
              <tbody>
                {data.assignments.map((assignment) => (
                  <tr key={assignment.id}>
                    <td>{assignment.project_name}</td>
                    <td>{assignment.user_name}</td>
                    <td>{assignment.assigned_by_name || "Autoasignado"}</td>
                    <td>{new Date(assignment.assigned_at).toLocaleString("es-MX")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </DashboardShell>
  );
}
