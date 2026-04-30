import Link from "next/link";
import RankBadge from "@/components/RankBadge";
import { logoutAction, requestTaskClosure, requestTaskReassignment, closeTaskAsAdmin, reassignTaskAsAdmin } from "@/lib/actions";
import WorkdayCounter from "@/components/WorkdayCounter";

export function renderStars(value) {
  const rounded = Math.max(0, Math.min(5, Math.round(Number(value || 0))));
  return `${"*".repeat(rounded)}${".".repeat(5 - rounded)}`;
}

export function formatDuration(duration) {
  if (!duration) return "En curso";
  const raw = String(duration);
  const [daysPart, timePart] = raw.includes("day") ? raw.split(",") : ["", raw];
  const days = daysPart.match(/\d+/)?.[0];
  const time = timePart.trim().split(".")[0];
  return days ? `${days}d ${time}` : time;
}

export function formatMinutes(totalMinutes) {
  const rounded = Math.round(Number(totalMinutes || 0));
  const hours = Math.floor(rounded / 60);
  const minutes = rounded % 60;
  return `${hours}:${String(minutes).padStart(2, "0")}`;
}

export function formatDetailedMinutes(totalMinutes) {
  const rounded = Math.round(Number(totalMinutes || 0));
  const hours = Math.floor(rounded / 60);
  const minutes = rounded % 60;
  return `${hours}h ${String(minutes).padStart(2, "0")}m`;
}

export function DashboardShell({ role, title, subtitle, children, currentSession }) {
  const basePath = role === "admin" ? "/admin" : "/intern";
  const items = role === "admin"
    ? [
        { href: `${basePath}/ranking`, label: "Ranking" },
        { href: `${basePath}/horario`, label: "Horario" },
        { href: `${basePath}/tasks`, label: "Tasks" },
        { href: `${basePath}/historico`, label: "Historico" },
        { href: `${basePath}/proyectos`, label: "Proyectos" }
      ]
    : [
        { href: `${basePath}/ranking`, label: "Ranking" },
        { href: `${basePath}/horario`, label: "Horario" },
        { href: `${basePath}/tasks`, label: "Tasks" },
        { href: `${basePath}/historico`, label: "Historico" }
      ];

  return (
    <main className="dashboardShell">
      <aside className="sidebar">
        <div className="sidebarBrand">
          <p className="eyebrow">Celestial Becarios</p>
          <h2>{role === "admin" ? "Panel Admin" : "Panel Becario"}</h2>
          <p className="muted">{subtitle}</p>
          {role === "intern" && currentSession ? <WorkdayCounter checkInAt={currentSession.check_in_at} /> : null}
        </div>
        <nav className="sidebarNav">
          {items.map((item) => (
            <Link key={item.href} href={item.href} className="navLink">
              {item.label}
            </Link>
          ))}
        </nav>
        <form action={logoutAction}>
          <button className="secondaryButton sidebarButton" type="submit">Cerrar sesion</button>
        </form>
      </aside>
      <section className="dashboardContent">
        <header className="contentHeader">
          <div>
            <p className="eyebrow">Celestial Becarios</p>
            <h1>{title}</h1>
          </div>
        </header>
        {children}
      </section>
    </main>
  );
}

export function RankingPanel({ ranking, title, summaryItems }) {
  return (
    <section className="panel">
      <div className="sectionHeader">
        <div>
          <p className="eyebrow">Ranking</p>
          <h3>{title}</h3>
        </div>
      </div>
      {summaryItems ? <div className="statsGrid">{summaryItems}</div> : null}
      <div className="rankList">
        {ranking.map((item) => (
          <div className="rankItem" key={item.id}>
            <div className="rankMain">
              <div className="rankPosition">{item.position}</div>
              <div>
                <strong>{item.name}</strong>
                <div className="muted">{formatDetailedMinutes(item.total_minutes)}</div>
                <div className="muted">Estrellas: {renderStars(item.avg_stars)}</div>
              </div>
            </div>
            <RankBadge tier={item.tier} />
          </div>
        ))}
      </div>
    </section>
  );
}

export function SchedulePanel({ productivity, totals }) {
  return (
    <section className="panel">
      <div className="sectionHeader">
        <div>
          <p className="eyebrow">Horario</p>
          <h3>Metricas de productividad</h3>
        </div>
      </div>
      <div className="statsGrid">
        <div className="metric">
          <div className="muted">Dia mas productivo</div>
          <h3>{productivity.weekday_name}</h3>
          <div className="muted">{formatDetailedMinutes(productivity.total_minutes || 0)}</div>
        </div>
        <div className="metric">
          <div className="muted">Conteo semanal</div>
          <h3>{formatDetailedMinutes(totals.weekly_minutes)}</h3>
        </div>
        <div className="metric">
          <div className="muted">Conteo mensual</div>
          <h3>{formatDetailedMinutes(totals.monthly_minutes)}</h3>
        </div>
        <div className="metric">
          <div className="muted">Conteo global</div>
          <h3>{formatDetailedMinutes(totals.global_minutes)}</h3>
        </div>
      </div>
    </section>
  );
}

export function AdminTaskBoard({ tasks, interns }) {
  return (
    <section className="panel">
      <div className="sectionHeader">
        <div>
          <p className="eyebrow">Tasks</p>
          <h3>Revision y operacion de tareas</h3>
        </div>
      </div>
      <div className="taskBoard">
        {tasks.map((task) => (
          <div className="taskCard" key={task.id}>
            <div className="taskCardHeader">
              <div>
                <strong>{task.title}</strong>
                <div className="muted">{task.project_name} - {task.assignee_name}</div>
              </div>
              <span className={`statusBadge ${task.status}`}>{task.status}</span>
            </div>
            <p>{task.details}</p>
            <div className="tagRow">
              <span className="pill">Lider: {task.leader_name}</span>
              <span className="pill">Creada por: {task.creator_name}</span>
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
                  <label htmlFor={`notes-${task.id}`}>Notas</label>
                  <input id={`notes-${task.id}`} name="adminCloseNotes" placeholder="Cierre validado" />
                </div>
                <div className="field full">
                  <button type="submit">Liberar y cerrar</button>
                </div>
              </form>
            ) : null}
            {task.status === "pending_reassignment" ? (
              <form action={reassignTaskAsAdmin} className="formGrid compactForm">
                <input type="hidden" name="taskId" value={task.id} />
                <div className="field full">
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
    </section>
  );
}

export function InternTaskBoard({ tasks }) {
  return (
    <section className="panel">
      <div className="sectionHeader">
        <div>
          <p className="eyebrow">Tasks</p>
          <h3>Tareas propias y solicitudes</h3>
        </div>
      </div>
      <div className="taskBoard">
        {tasks.map((task) => (
          <div className="taskCard" key={task.id}>
            <div className="taskCardHeader">
              <div>
                <strong>{task.title}</strong>
                <div className="muted">{task.project_name} - Lider: {task.leader_name}</div>
              </div>
              <span className={`statusBadge ${task.status}`}>{task.status}</span>
            </div>
            <p>{task.details}</p>
            <div className="tagRow">
              {task.stars ? <span className="pill">Estrellas: {renderStars(task.stars)}</span> : null}
              <span className="pill">Abierta: {new Date(task.opened_at).toLocaleString("es-MX")}</span>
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
                    <label htmlFor={`reason-${task.id}`}>Motivo de cambio</label>
                    <textarea id={`reason-${task.id}`} name="reassignmentReason" required />
                  </div>
                  <div className="field full">
                    <button className="secondaryButton" type="submit">Solicitar cambio</button>
                  </div>
                </form>
              </div>
            ) : null}
          </div>
        ))}
      </div>
    </section>
  );
}

export function HistoryTable({ history, showAssignee }) {
  return (
    <section className="panel">
      <div className="sectionHeader">
        <div>
          <p className="eyebrow">Historico</p>
          <h3>{showAssignee ? "Tareas del equipo" : "Tus tareas registradas"}</h3>
        </div>
      </div>
      <div className="tableWrap">
        <table>
          <thead>
            <tr>
              <th>Proyecto</th>
              {showAssignee ? <th>Becario</th> : null}
              <th>Tarea</th>
              <th>Lider</th>
              <th>Estado</th>
              <th>Duracion</th>
              <th>Estrellas</th>
            </tr>
          </thead>
          <tbody>
            {history.map((task) => (
              <tr key={task.id}>
                <td>{task.project_name}</td>
                {showAssignee ? <td>{task.assignee_name}</td> : null}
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
    </section>
  );
}

export function WorkSessionHistory({ rows, showUser }) {
  return (
    <section className="panel">
      <div className="sectionHeader">
        <div>
          <p className="eyebrow">Historico Global</p>
          <h3>{showUser ? "Jornadas registradas del equipo" : "Tus jornadas registradas"}</h3>
        </div>
      </div>
      <div className="tableWrap">
        <table>
          <thead>
            <tr>
              {showUser ? <th>Becario</th> : null}
              <th>Entrada</th>
              <th>Salida</th>
              <th>Tiempo</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
              {showUser ? <td>{row.user_name}</td> : null}
                <td>{new Date(row.check_in_local).toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit", hour12: false })}</td>
                <td>{new Date(row.check_out_local).toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit", hour12: false })}</td>
                <td>{formatMinutes(row.total_minutes)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
