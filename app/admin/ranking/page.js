import { DashboardShell, RankingPanel } from "@/components/dashboard";
import { getAdminDashboardData } from "@/lib/data";
import { formatDetailedMinutes } from "@/components/dashboard";

export default async function AdminRankingPage() {
  const data = await getAdminDashboardData();
  const interns = data.users.filter((entry) => entry.role === "intern");

  return (
    <DashboardShell role="admin" title="Ranking" subtitle="Vista general de desempeno del equipo.">
      <RankingPanel
        ranking={data.ranking}
        title="Horas y desempeno por becario"
        summaryItems={
          <>
            <div className="metric"><div className="muted">Becarios</div><h3>{interns.length}</h3></div>
            <div className="metric"><div className="muted">Top actual</div><h3>{data.ranking[0]?.name ?? "Sin datos"}</h3></div>
            <div className="metric"><div className="muted">Promedio estrellas</div><h3>{(data.ranking.reduce((sum, item) => sum + item.avg_stars, 0) / Math.max(data.ranking.length, 1)).toFixed(1)}</h3></div>
            <div className="metric"><div className="muted">Horas globales</div><h3>{formatDetailedMinutes(data.totals.global_minutes)}</h3></div>
          </>
        }
      />
    </DashboardShell>
  );
}
