import { redirect } from "next/navigation";
import RankBadge, { getTierClass } from "@/components/RankBadge";
import {
  assignProject,
  closeTaskAsAdmin,
  createProject,
  createTask,
  loginAction,
  logoutAction,
  reassignTaskAsAdmin,
  requestTaskClosure,
  requestTaskReassignment,
  saveHours
} from "@/lib/actions";
import { getSessionUser } from "@/lib/auth";
import { getAdminDashboardData, getInternDashboardData, getLoginUsers } from "@/lib/data";

function renderStars(value) {
  const rounded = Math.max(0, Math.min(5, Math.round(Number(value || 0))));
  return `${"★".repeat(rounded)}${"☆".repeat(5 - rounded)}`;
}

function formatDuration(duration) {
  if (!duration) return "En curso";
  const raw = String(duration);
  const [daysPart, timePart] = raw.includes("day") ? raw.split(",") : ["", raw];
  const days = daysPart.match(/\d+/)?.[0];
  const time = timePart.trim().split(".")[0];
  if (days) {
    return `${days}d ${time}`;
  }
  return time;
}

function LoginView({ users, error }) {
  return (
    <main className="shell">
      <section className="hero">
        <div>
          <p className="eyebrow">Celestial Becarios</p>
          <h1>Dashboard de operaciones para becarios y administrador.</h1>
          <p className="muted">
            Acceso por usuario y contrasena para gestionar tareas, cierres, reasignaciones, horas y reportes.
          </p>
        </div>
        <div className="card">
          <p className="eyebrow">Credenciales Demo</p>
          <div className="stack">
            <div className="timelineItem">
              <strong>Contrasena generica</strong>
              <div className="muted">Celestial123</div>
            </div>
            <div className="timelineItem">
              <strong>Admin</strong>
              <div className="muted">Usuario: admin</div>
            </div>
          </div>
        </div>
      </section>

      <section className="grid12">
        <div className="panel span5">
          <p className="eyebrow">Iniciar Sesion</p>
          <h2>Acceso al dashboard</h2>
          <form action={loginAction} className="formGrid">
            <div className="field full">
              <label htmlFor="username">Usuario</label>
              <input id="username" name="username" placeholder="tania.becerra" required />
            </div>
            <div className="field full">
              <label htmlFor="password">Contrasena</label>
              <input id="password" name="password" type="password" placeholder="Celestial123" required />
            </div>
            {error ? (
              <div className="emptyState full">Usuario o contrasena incorrectos.</div>
            ) : null}
            <div className="field full">
              <button type="submit">Entrar</button>
            </div>
          </form>
        </div>

        <div className="panel span7">
          <p className="eyebrow">Usuarios Creados</p>
          <h2>Becarios y accesos</h2>
          <div className="loginList">
            {users.map((user) => (
              <div className="loginItem" key={user.id}>
                <div>
                  <strong>{user.name}</strong>
                  <div className="muted">
                    {user.role === "admin" ? "Administrador" : `Usuario: ${user.username}`}
                  </div>
                </div>
                <span className="pill">{user.role === "admin" ? "Admin" : "Becario"}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

function AdminDashboard({ user, data }) {
  const interns = data.users.filter((entry) => entry.role === "intern");
  const pendingClosures = data.tasks.filter((task) => task.status === "pending_closure");
  const pendingReassignments = data.tasks.filter((task) => task.status === "pending_reassignment");
  const activeTasks = data.tasks.filter((task) => task.status === "active");

  return (
    <main className="shell">
      <div className="topBar">
        <div>
          <p className="eyebrow">Dashboard Admin</p>
          <h2>{user.name}</h2>
        </div>
        <form action={logoutAction}>
          <button className="secondaryButton" type="submit">Cerrar sesion</button>
        </form>
      </div>

      <section className="hero">
        <div>
          <p className="eyebrow">Resumen General</p>
          <h1>Control de tareas, cierres, reasignaciones y reportes automáticos.</h1>
          <p className="muted">
            El administrador libera cierres, reasigna tareas, califica en estrellas y ve el historico completo.
          </p>
        </div>
        <div className="card">
          <p className="eyebrow">Alertas</p>
          <div className="stack">
            <div className="timelineItem">
              <strong>{pendingClosures.length}</strong>
              <div className="muted">Solicitudes de cierre pendientes</div>
            </div>
            <div className="timelineItem">
              <strong>{pendingReassignments.length}</strong>
              <div className="muted">Solicitudes de reasignacion pendientes</div>
            </div>
            <div className="timelineItem">
              <strong>{activeTasks.length}</strong>
              <div className="muted">Tareas activas</div>
            </div>
          </div>
        </div>
      </section>

      <section className="grid12">
        <div className="panel span12">
          <div className="sectionHeader">
            <div>
              <p className="eyebrow">Ranking</p>
              <h3>Horas y desempeno por becario</h3>
            </div>
          </div>
          <div className="statsGrid">
            <div className="metric">
              <div className="muted">Becarios</div>
              <h3>{interns.length}</h3>
            </div>
            <div className="metric">
              <div className="muted">Promedio de estrellas</div>
              <h3>{(data.ranking.reduce((sum, item) => sum + item.avg_stars, 0) / Math.max(data.ranking.length, 1)).toFixed(1)}</h3>
            </div>
            <div className="metric">
              <div className="muted">Top actual</div>
              <h3>{data.ranking[0]?.name ?? "Sin datos"}</h3>
            </div>
            <div className="metric">
              <div className="muted">Horas globales</div>
              <h3>{data.totals.global_hours}</h3>
            </div>
          </div>
          <div className="rankList">
            {data.ranking.map((item) => (
              <div className="rankItem" key={item.id}>
                <div className="rankMain">
                  <div className="rankPosition">{item.position}</div>
                  <div>
                    <strong>{item.name}</strong>
                    <div className="muted">{item.total_hours} horas</div>
                    <div className="muted">Estrellas: {renderStars(item.avg_stars)}</div>
                  </div>
                </div>
                <RankBadge tier={item.tier} />
              </div>
            ))}
          </div>
        </div>

        <div className="panel span4">
          <p className="eyebrow">Horario</p>
          <h3>Productividad del equipo</h3>
          <div className="stack">
            <div className="metric">
              <div className="muted">Dia mas productivo</div>
              <h3>{data.productivity.weekday_name}</h3>
              <div className="muted">{Number(data.productivity.total_hours || 0)} horas acumuladas</div>
            </div>
            <div className="metric">
              <div className="muted">Conteo semanal</div>
              <h3>{data.totals.weekly_hours}</h3>
            </div>
            <div className="metric">
              <div className="muted">Conteo mensual</div>
              <h3>{data.totals.monthly_hours}</h3>
            </div>
            <div className="metric">
              <div className="muted">Conteo global</div>
              <h3>{data.totals.global_hours}</h3>
            </div>
          </div>
        </div>

        <div className="panel span4">
          <p className="eyebrow">Proyectos</p>
          <h3>Alta de proyectos y asignacion</h3>
          <form action={createProject} className="formGrid">
            <div className="field full">
              <label htmlFor="projectName">Nombre</label>
              <input id="projectName" name="name" required />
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
              <label htmlFor="projectDescription">Descripcion</label>
              <textarea id="projectDescription" name="description" required />
            </div>
            <div className="field full">
              <button type="submit">Crear proyecto</button>
            </div>
          </form>

          <form action={assignProject} className="formGrid">
            <div className="field full">
              <label htmlFor="assignProjectId">Proyecto</label>
              <select id="assignProjectId" name="projectId" required>
                {data.projects.map((project) => (
                  <option key={project.id} value={project.id}>{project.name}</option>
                ))}
              </select>
            </div>
            <div className="field full">
              <label htmlFor="assignUserId">Becario</label>
              <select id="assignUserId" name="userId" required>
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
          <p className="eyebrow">Tasks</p>
          <h3>Nueva tarea administrativa</h3>
          <form action={createTask} className="formGrid">
            <div className="field full">
              <label htmlFor="taskProjectId">Proyecto</label>
              <select id="taskProjectId" name="projectId" required>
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
              <label htmlFor="leaderUserId">Lider</label>
              <select id="leaderUserId" name="leaderUserId" required>
                {data.admins.map((admin) => (
                  <option key={admin.id} value={admin.id}>{admin.name}</option>
                ))}
              </select>
            </div>
            <div className="field full">
              <label htmlFor="taskTitle">Tarea</label>
              <input id="taskTitle" name="title" required />
            </div>
            <div className="field full">
              <label htmlFor="taskDetails">Detalle</label>
              <textarea id="taskDetails" name="details" />
            </div>
            <div className="field full">
              <button type="submit">Asignar tarea</button>
            </div>
          </form>
        </div>

        <div className="panel span12">
          <div className="sectionHeader">
            <div>
              <p className="eyebrow">Tasks</p>
              <h3>Operaciones sobre tareas</h3>
            </div>
          </div>
          <div className="taskBoard">
            {data.tasks.map((task) => (
              <div className="taskCard" key={task.id}>
                <div className="taskCardHeader">
                  <div>
                    <strong>{task.title}</strong>
                    <div className="muted">{task.project_name} · {task.assignee_name}</div>
                  </div>
                  <span className={`statusBadge ${task.status}`}>{task.status}</span>
                </div>
                <p>{task.details}</p>
                <div className="tagRow">
                  <span className="pill">Lider: {task.leader_name}</span>
                  <span className="pill">Creada por: {task.creator_name}</span>
                  <span className="pill">Abierta: {new Date(task.opened_at).toLocaleString("es-MX")}</span>
                </div>
                {task.completion_summary ? (
                  <div className="infoBox">
                    <strong>Resumen del becario</strong>
                    <div className="muted">{task.completion_summary}</div>
                  </div>
                ) : null}
                {task.reassignment_reason ? (
                  <div className="infoBox">
                    <strong>Motivo de reasignacion</strong>
                    <div className="muted">{task.reassignment_reason}</div>
                  </div>
                ) : null}

                {task.status === "pending_closure" ? (
                  <form action={closeTaskAsAdmin} className="formGrid compactForm">
                    <input type="hidden" name="taskId" value={task.id} />
                    <div className="field">
                      <label htmlFor={`stars-${task.id}`}>Estrellas</label>
                      <select id={`stars-${task.id}`} name="stars" defaultValue="5">
                        <option value="5">5</option>
                        <option value="4">4</option>
                        <option value="3">3</option>
                        <option value="2">2</option>
                        <option value="1">1</option>
                      </select>
                    </div>
                    <div className="field">
                      <label htmlFor={`close-notes-${task.id}`}>Notas de cierre</label>
                      <input id={`close-notes-${task.id}`} name="adminCloseNotes" placeholder="Validado y liberado" />
                    </div>
                    <div className="field full">
                      <button type="submit">Liberar y cerrar tarea</button>
                    </div>
                  </form>
                ) : null}

                {task.status === "pending_reassignment" ? (
                  <form action={reassignTaskAsAdmin} className="formGrid compactForm">
                    <input type="hidden" name="taskId" value={task.id} />
                    <div className="field">
                      <label htmlFor={`reassign-${task.id}`}>Nuevo becario</label>
                      <select id={`reassign-${task.id}`} name="assigneeUserId" defaultValue={task.assignee_user_id}>
                        {interns.map((intern) => (
                          <option key={intern.id} value={intern.id}>{intern.name}</option>
                        ))}
                      </select>
                    </div>
                    <div className="field full">
                      <button type="submit">Aplicar reasignacion</button>
                    </div>
                  </form>
                ) : null}
              </div>
            ))}
          </div>
        </div>

        <div className="panel span12">
          <div className="sectionHeader">
            <div>
              <p className="eyebrow">Historico</p>
              <h3>Todas las tareas del equipo</h3>
            </div>
          </div>
          <div className="tableWrap">
            <table>
              <thead>
                <tr>
                  <th>Proyecto</th>
                  <th>Becario</th>
                  <th>Tarea</th>
                  <th>Lider</th>
                  <th>Estado</th>
                  <th>Duracion</th>
                  <th>Estrellas</th>
                </tr>
              </thead>
              <tbody>
                {data.history.map((task) => (
                  <tr key={task.id}>
                    <td>{task.project_name}</td>
                    <td>{task.assignee_name}</td>
                    <td>{task.title}</td>
                    <td>{task.leader_name}</td>
                    <td>{task.status}</td>
                    <td>{formatDuration(task.task_duration)}</td>
                    <td>{task.stars ? renderStars(task.stars) : "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </main>
  );
}

function InternDashboard({ user, data }) {
  const currentRank = data.ranking.find((item) => item.id === user.id);
  const today = new Date().toISOString().slice(0, 10);
  const activeTasks = data.tasks.filter((task) => task.status === "active");

  return (
    <main className="shell">
      <div className="topBar">
        <div>
          <p className="eyebrow">Dashboard Becario</p>
          <h2>{user.name}</h2>
          <div className="muted">Usuario: {user.username}</div>
        </div>
        <form action={logoutAction}>
          <button className="secondaryButton" type="submit">Cerrar sesion</button>
        </form>
      </div>

      <section className="hero">
        <div>
          <p className="eyebrow">Resumen Personal</p>
          <h1>Tu carga activa, tus metricas y tus solicitudes al administrador.</h1>
          <p className="muted">
            Puedes registrar horas del dia actual, autoasignarte nuevas tareas, pedir cierre o solicitar cambio de asignacion.
          </p>
        </div>
        <div className="card">
          <p className="eyebrow">Posicion</p>
          <div className="stack">
            <RankBadge tier={currentRank?.tier ?? "Oro"} />
            <div className="timelineItem">
              <strong>Estrellas promedio</strong>
              <div className="muted">{renderStars(currentRank?.avg_stars ?? 0)}</div>
            </div>
          </div>
        </div>
      </section>

      <section className="grid12">
        <div className="panel span12">
          <div className="sectionHeader">
            <div>
              <p className="eyebrow">Ranking</p>
              <h3>Tu comparativo con el equipo</h3>
            </div>
          </div>
          <div className="statsGrid">
            <div className="metric">
              <div className="muted">Posicion</div>
              <h3>#{currentRank?.position ?? "-"}</h3>
            </div>
            <div className="metric">
              <div className="muted">Horas globales</div>
              <h3>{currentRank?.total_hours ?? 0}</h3>
            </div>
            <div className="metric">
              <div className="muted">Tareas activas</div>
              <h3>{activeTasks.length}</h3>
            </div>
            <div className="metric">
              <div className="muted">Estrellas</div>
              <h3>{(currentRank?.avg_stars ?? 0).toFixed(1)}</h3>
            </div>
          </div>
          <div className="rankList">
            {data.ranking.map((item) => (
              <div className="rankItem" key={item.id}>
                <div className="rankMain">
                  <div className="rankPosition">{item.position}</div>
                  <div>
                    <strong>{item.name}</strong>
                    <div className="muted">{item.total_hours} horas</div>
                    <div className="muted">Estrellas: {renderStars(item.avg_stars)}</div>
                  </div>
                </div>
                <RankBadge tier={item.tier} />
              </div>
            ))}
          </div>
        </div>

        <div className="panel span4">
          <p className="eyebrow">Horario</p>
          <h3>Productividad personal</h3>
          <div className="stack">
            <div className="metric">
              <div className="muted">Dia mas productivo</div>
              <h3>{data.productivity.weekday_name}</h3>
              <div className="muted">{Number(data.productivity.total_hours || 0)} horas</div>
            </div>
            <div className="metric">
              <div className="muted">Conteo semanal</div>
              <h3>{data.totals.weekly_hours}</h3>
            </div>
            <div className="metric">
              <div className="muted">Conteo mensual</div>
              <h3>{data.totals.monthly_hours}</h3>
            </div>
            <div className="metric">
              <div className="muted">Conteo global</div>
              <h3>{data.totals.global_hours}</h3>
            </div>
          </div>
        </div>

        <div className="panel span4">
          <p className="eyebrow">Horario</p>
          <h3>Registro de horas</h3>
          <form action={saveHours} className="formGrid">
            <div className="field full">
              <label htmlFor="entryDate">Fecha</label>
              <input id="entryDate" name="entryDate" type="date" defaultValue={today} min={today} max={today} required />
            </div>
            <div className="field full">
              <label htmlFor="hours">Horas del dia</label>
              <input id="hours" name="hours" type="number" min="1" max="24" step="0.5" required />
            </div>
            <div className="field full">
              <button type="submit">Guardar horas</button>
            </div>
          </form>
        </div>

        <div className="panel span4">
          <p className="eyebrow">Tasks</p>
          <h3>Nueva tarea propia</h3>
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
              <label htmlFor="leaderUserId">Lider a cargo</label>
              <select id="leaderUserId" name="leaderUserId" required>
                <option value="1">Administrador</option>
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

        <div className="panel span12">
          <div className="sectionHeader">
            <div>
              <p className="eyebrow">Tasks</p>
              <h3>Tareas propias y solicitudes</h3>
            </div>
          </div>
          <div className="taskBoard">
            {data.tasks.map((task) => (
              <div className="taskCard" key={task.id}>
                <div className="taskCardHeader">
                  <div>
                    <strong>{task.title}</strong>
                    <div className="muted">{task.project_name} · Lider: {task.leader_name}</div>
                  </div>
                  <span className={`statusBadge ${task.status}`}>{task.status}</span>
                </div>
                <p>{task.details}</p>
                <div className="tagRow">
                  <span className="pill">Abierta: {new Date(task.opened_at).toLocaleString("es-MX")}</span>
                  {task.stars ? <span className="pill">Estrellas: {renderStars(task.stars)}</span> : null}
                </div>
                {task.admin_close_notes ? (
                  <div className="infoBox">
                    <strong>Nota del admin</strong>
                    <div className="muted">{task.admin_close_notes}</div>
                  </div>
                ) : null}
                {task.status === "active" ? (
                  <div className="dualForms">
                    <form action={requestTaskClosure} className="formGrid compactForm">
                      <input type="hidden" name="taskId" value={task.id} />
                      <div className="field full">
                        <label htmlFor={`closure-${task.id}`}>Resumen de tareas realizadas</label>
                        <textarea id={`closure-${task.id}`} name="completionSummary" required />
                      </div>
                      <div className="field full">
                        <button type="submit">Solicitar cierre</button>
                      </div>
                    </form>
                    <form action={requestTaskReassignment} className="formGrid compactForm">
                      <input type="hidden" name="taskId" value={task.id} />
                      <div className="field full">
                        <label htmlFor={`reassign-reason-${task.id}`}>Motivo de cambio de asignacion</label>
                        <textarea id={`reassign-reason-${task.id}`} name="reassignmentReason" required />
                      </div>
                      <div className="field full">
                        <button className="secondaryButton" type="submit">Solicitar cambio</button>
                      </div>
                    </form>
                  </div>
                ) : null}
                {task.status !== "active" ? (
                  <div className="infoBox">
                    <strong>Seguimiento</strong>
                    <div className="muted">
                      {task.status === "pending_closure" && "Pendiente de liberacion por el administrador."}
                      {task.status === "pending_reassignment" && `Reasignacion solicitada: ${task.reassignment_reason}`}
                      {task.status === "closed" && `Tarea cerrada. Duracion: ${formatDuration(task.closed_at ? `${new Date(task.closed_at) - new Date(task.opened_at)}` : "")}`}
                    </div>
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        </div>

        <div className="panel span12">
          <div className="sectionHeader">
            <div>
              <p className="eyebrow">Historico</p>
              <h3>Tus tareas registradas</h3>
            </div>
          </div>
          <div className="tableWrap">
            <table>
              <thead>
                <tr>
                  <th>Proyecto</th>
                  <th>Tarea</th>
                  <th>Lider</th>
                  <th>Estado</th>
                  <th>Duracion</th>
                  <th>Estrellas</th>
                </tr>
              </thead>
              <tbody>
                {data.history.map((task) => (
                  <tr key={task.id}>
                    <td>{task.project_name}</td>
                    <td>{task.title}</td>
                    <td>{task.leader_name}</td>
                    <td>{task.status}</td>
                    <td>{formatDuration(task.task_duration)}</td>
                    <td>{task.stars ? renderStars(task.stars) : "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </main>
  );
}

export default async function HomePage({ searchParams }) {
  const sessionUser = await getSessionUser();

  if (!sessionUser) {
    const users = await getLoginUsers();
    return <LoginView users={users} error={searchParams?.error} />;
  }

  if (sessionUser.role === "admin") {
    const data = await getAdminDashboardData();
    return <AdminDashboard user={sessionUser} data={data} />;
  }

  const data = await getInternDashboardData(sessionUser.id);
  if (!data.user) {
    redirect("/");
  }

  return <InternDashboard user={sessionUser} data={data} />;
}
