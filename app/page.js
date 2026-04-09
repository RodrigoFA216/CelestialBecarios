import Link from "next/link";
import RankBadge from "@/components/RankBadge";
import { assignProject, createProject } from "@/lib/actions";
import { getDashboardData } from "@/lib/data";

export default async function HomePage() {
  const data = await getDashboardData();
  const interns = data.users.filter((user) => user.role === "intern");

  return (
    <main className="shell">
      <section className="hero">
        <div>
          <p className="eyebrow">Celestial Becarios</p>
          <h1>Seguimiento simple para proyectos, horas y asignaciones.</h1>
          <p className="muted">
            Panel de administrador con altas de proyectos, asignaciones por becario, ranking y mapa completo.
          </p>
        </div>
        <div className="card">
          <p className="eyebrow">Accesos</p>
          <div className="loginList">
            <div className="loginItem">
              <div>
                <strong>Administrador</strong>
                <div className="muted">Panel principal</div>
              </div>
              <span className="pill">Vista actual</span>
            </div>
            {interns.map((intern) => (
              <div className="loginItem" key={intern.id}>
                <div>
                  <strong>{intern.name}</strong>
                  <div className="muted">{intern.email}</div>
                </div>
                <Link className="button" href={`/intern/${intern.id}`}>
                  Entrar
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="grid12">
        <div className="panel span12">
          <div className="panelHeader">
            <div>
              <p className="eyebrow">Panel Admin</p>
              <h2>Administrador</h2>
              <p className="muted">Gestiona ramas, proyectos y el avance general del equipo.</p>
            </div>
          </div>
          <div className="statsGrid">
            <div className="metric">
              <div className="muted">Proyectos activos</div>
              <h3>{data.projects.length}</h3>
            </div>
            <div className="metric">
              <div className="muted">Asignaciones</div>
              <h3>{data.assignments.length}</h3>
            </div>
            <div className="metric">
              <div className="muted">Horas registradas</div>
              <h3>{data.entries.reduce((sum, entry) => sum + Number(entry.hours), 0)}</h3>
            </div>
            <div className="metric">
              <div className="muted">Becarios</div>
              <h3>{interns.length}</h3>
            </div>
          </div>
        </div>

        <div className="panel span7">
          <p className="eyebrow">Crear Proyecto</p>
          <h3>Agregar nuevo proyecto a una rama</h3>
          <form action={createProject} className="formGrid">
            <div className="field">
              <label htmlFor="project-name">Nombre</label>
              <input id="project-name" name="name" placeholder="Ej. Orion Vision" required />
            </div>
            <div className="field">
              <label htmlFor="project-branch">Rama</label>
              <select id="project-branch" name="branchId" required>
                {data.branches.map((branch) => (
                  <option key={branch.id} value={branch.id}>
                    {branch.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="project-parent">Proyecto padre</label>
              <select id="project-parent" name="parentProjectId">
                <option value="">Sin proyecto padre</option>
                {data.projects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="field full">
              <label htmlFor="project-description">Descripcion</label>
              <textarea id="project-description" name="description" required />
            </div>
            <div className="field full">
              <button type="submit">Guardar proyecto</button>
            </div>
          </form>
        </div>

        <div className="panel span5">
          <p className="eyebrow">Asignar Proyecto</p>
          <h3>Relacionar becarios con proyectos</h3>
          <form action={assignProject} className="formGrid">
            <div className="field full">
              <label htmlFor="assignment-project">Proyecto</label>
              <select id="assignment-project" name="projectId" required>
                {data.projects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.name} - {project.branch_name}
                  </option>
                ))}
              </select>
            </div>
            <div className="field full">
              <label htmlFor="assignment-user">Becario</label>
              <select id="assignment-user" name="userId" required>
                {interns.map((intern) => (
                  <option key={intern.id} value={intern.id}>
                    {intern.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="field full">
              <button type="submit">Asignar</button>
            </div>
          </form>
        </div>

        <div className="panel span12">
          <p className="eyebrow">Ramas</p>
          <div className="cardsGrid">
            {data.branches.map((branch) => {
              const projects = data.projects.filter((project) => project.branch_id === branch.id);
              return (
                <div className="projectCard" key={branch.id}>
                  <p className="eyebrow">{branch.name}</p>
                  <h4>{projects.length} proyectos</h4>
                  <div className="tagRow">
                    {projects.map((project) => (
                      <span className="tag" key={project.id}>
                        {project.name}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="panel span5">
          <p className="eyebrow">Ranking</p>
          <h3>Horas acumuladas por becario</h3>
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

        <div className="panel span7">
          <p className="eyebrow">Asignaciones</p>
          <h3>Vista general</h3>
          <div className="tableWrap">
            <table>
              <thead>
                <tr>
                  <th>Proyecto</th>
                  <th>Rama</th>
                  <th>Becario</th>
                  <th>Fecha</th>
                </tr>
              </thead>
              <tbody>
                {data.assignments.map((assignment) => (
                  <tr key={assignment.id}>
                    <td>{assignment.project_name}</td>
                    <td>{assignment.branch_name}</td>
                    <td>{assignment.user_name}</td>
                    <td>{String(assignment.assigned_at).slice(0, 10)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="panel span12">
          <p className="eyebrow">Mapa de Proyecto y Asignacion</p>
          <h3>Relacion entre ramas, proyectos y becarios</h3>
          <div className="mapGrid">
            {data.projects.map((project) => {
              const children = data.projects.filter((entry) => entry.parent_project_id === project.id);
              const assignments = data.assignments.filter((entry) => entry.project_id === project.id);
              const parent = data.projects.find((entry) => entry.id === project.parent_project_id);

              return (
                <div className="mapCard" key={project.id}>
                  <p className="eyebrow">{project.branch_name}</p>
                  <h4>{project.name}</h4>
                  <p className="muted">{project.description}</p>
                  <div className="tagRow">
                    <span className="pill">{parent ? `Depende de ${parent.name}` : "Proyecto raiz"}</span>
                    {children.length > 0 ? (
                      <span className="tag">Subproyectos: {children.map((child) => child.name).join(", ")}</span>
                    ) : null}
                  </div>
                  <div className="stack">
                    {assignments.length > 0 ? (
                      assignments.map((assignment) => (
                        <div key={assignment.id} className="timelineItem">
                          <strong>{assignment.user_name}</strong>
                          <div className="muted">Asignado desde {String(assignment.assigned_at).slice(0, 10)}</div>
                        </div>
                      ))
                    ) : (
                      <div className="emptyState">Sin becarios asignados.</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}
