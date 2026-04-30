import { DashboardShell, RankingPanel, formatDetailedMinutes } from "@/components/dashboard";
import { getSessionUser } from "@/lib/auth";
import { getInternDashboardData } from "@/lib/data";

export default async function InternRankingPage() {
  const user = await getSessionUser();
  const data = await getInternDashboardData(user.id);
  const currentRank = data.ranking.find((item) => item.id === user.id);

  return (
    <DashboardShell role="intern" title="Ranking" subtitle={`Vista personal de ${user.name}.`} currentSession={data.currentSession}>
      <RankingPanel
        ranking={data.ranking}
        title="Tu comparativo con el equipo"
        summaryItems={
          <>
            <div className="metric"><div className="muted">Posicion</div><h3>#{currentRank?.position ?? "-"}</h3></div>
            <div className="metric"><div className="muted">Horas globales</div><h3>{formatDetailedMinutes(currentRank?.total_minutes ?? 0)}</h3></div>
            <div className="metric"><div className="muted">Estrellas</div><h3>{(currentRank?.avg_stars ?? 0).toFixed(1)}</h3></div>
            <div className="metric"><div className="muted">Proyectos</div><h3>{data.projects.length}</h3></div>
          </>
        }
      />
    </DashboardShell>
  );
}
