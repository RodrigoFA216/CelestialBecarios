import { DashboardShell, HistoryTable } from "@/components/dashboard";
import { getAdminDashboardData } from "@/lib/data";

export default async function AdminHistoricoPage() {
  const data = await getAdminDashboardData();

  return (
    <DashboardShell role="admin" title="Historico" subtitle="Registro completo de tareas del equipo.">
      <HistoryTable history={data.history} showAssignee />
    </DashboardShell>
  );
}
