export function getTierClass(tier) {
  if (tier === "Challenger") return "challenger";
  if (tier === "Diamante") return "diamante";
  if (tier === "Esmeralda") return "esmeralda";
  return "oro";
}

export default function RankBadge({ tier }) {
  return <span className={`rankBadge ${getTierClass(tier)}`}>{tier}</span>;
}
