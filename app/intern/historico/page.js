import { DashboardShell, HistoryTable } from "@/components/dashboard";
import { getSessionUser } from "@/lib/auth";
import { getInternDashboardData } from "@/lib/data";

export default async function InternHistoricoPage() {
  const user = await getSessionUser();
  const data = await getInternDashboardData(user.id);

  return (
    <DashboardShell role="intern" title="Historico" subtitle="Registro historico de tus tareas." currentSession={data.currentSession}>
      <HistoryTable history={data.history} showAssignee={false} />
    </DashboardShell>
  );
}
