import { DashboardShell, SchedulePanel, WorkSessionHistory } from "@/components/dashboard";
import ScheduleChart from "@/components/ScheduleChart";
import { getAdminDashboardData } from "@/lib/data";

export default async function AdminHorarioPage({ searchParams }) {
  const period = searchParams?.period || "week";
  const data = await getAdminDashboardData(period);

  return (
    <DashboardShell role="admin" title="Horario" subtitle="Indicadores semanales, mensuales y globales.">
      <section className="grid12">
        <div className="span7">
          <SchedulePanel productivity={data.productivity} totals={data.totals} />
        </div>
        <div className="span5">
          <ScheduleChart basePath="/admin" period={data.period} data={data.scheduleChart} />
        </div>
        <div className="span12">
          <WorkSessionHistory rows={data.scheduleHistory} showUser />
        </div>
      </section>
    </DashboardShell>
  );
}
