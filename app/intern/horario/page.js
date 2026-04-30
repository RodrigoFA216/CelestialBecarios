import { DashboardShell, SchedulePanel, WorkSessionHistory, formatDetailedMinutes } from "@/components/dashboard";
import { checkInAction, checkOutAction, submitWorkSessionAction } from "@/lib/actions";
import { getSessionUser } from "@/lib/auth";
import { getInternDashboardData } from "@/lib/data";

function formatCurrentTime() {
  return new Intl.DateTimeFormat("es-MX", {
    timeZone: "America/Mexico_City",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false
  }).format(new Date());
}

export default async function InternHorarioPage({ searchParams }) {
  const user = await getSessionUser();
  const data = await getInternDashboardData(user.id);
  const modalSessionId = Number(searchParams?.session);
  const pendingSession = data.pendingSession && data.pendingSession.id === modalSessionId ? data.pendingSession : null;

  return (
    <DashboardShell role="intern" title="Horario" subtitle="Registro diario y lectura de productividad personal." currentSession={data.currentSession}>
      <section className="grid12">
        <div className="span7">
          <SchedulePanel productivity={data.productivity} totals={data.totals} />
        </div>
        <div className="panel span5">
          <p className="eyebrow">Horario</p>
          <h3>Entrada y salida del dia</h3>
          <div className="stack">
            <form action={checkInAction}>
              <button type="submit" disabled={Boolean(data.currentSession)}>Registrar hora de llegada · {formatCurrentTime()}</button>
            </form>
            <form action={checkOutAction}>
              <button className="secondaryButton" type="submit" disabled={!data.currentSession}>Registrar hora de salida · {formatCurrentTime()}</button>
            </form>
            <div className="infoBox">
              <strong>Estado actual</strong>
              <div className="muted">
                {data.currentSession ? "Jornada activa en curso." : "Sin jornada activa registrada."}
              </div>
            </div>
          </div>
        </div>
        <div className="span12">
          <WorkSessionHistory rows={data.scheduleHistory} showUser={false} />
        </div>
      </section>
      {pendingSession ? (
        <div className="modalOverlay">
          <div className="modalCard">
            <p className="eyebrow">Salida registrada</p>
            <h3>Conteo de horas del dia</h3>
            <p className="muted">{formatDetailedMinutes(pendingSession.total_minutes)}</p>
            <form action={submitWorkSessionAction} className="formGrid">
              <input type="hidden" name="sessionId" value={pendingSession.id} />
              <div className="field full">
                <button type="submit">Enviar al historico global</button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </DashboardShell>
  );
}
