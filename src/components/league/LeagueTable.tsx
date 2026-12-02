import { Crown, ShieldCheck, TrendingDown, TrendingUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { Division } from "@/lib/league/divisions";
import type { StandingsSnapshot } from "@/lib/league/standings";

type LeagueTableProps = {
	division: Division;
	standings: StandingsSnapshot;
	weekLabel: string;
	countdown: string;
};

const RANK_STYLES: Record<string, string> = {
	promotion: "bg-emerald-500/5",
	demotion: "bg-rose-500/5",
	safe: "",
};

export function LeagueTable({
	division,
	standings,
	weekLabel,
	countdown,
}: LeagueTableProps) {
	const topXp = Math.max(1, standings.rows[0]?.xp ?? 0);

	return (
		<Card className="glass-card overflow-hidden">
			<div className="flex flex-wrap items-center justify-between gap-3 border-b p-4">
				<div className="flex items-center gap-2">
					<span
						className={`grid h-10 w-10 place-items-center rounded-full ${division.badgeClass}`}
					>
						<Crown className="h-5 w-5" aria-hidden="true" />
					</span>
					<div>
						<p className="font-bold leading-tight">Liga {division.namePt}</p>
						<p className="text-xs text-muted-foreground">
							{weekLabel} · termina em {countdown}
						</p>
					</div>
				</div>
				<div className="flex flex-wrap gap-2 text-[11px]">
					<span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
						<TrendingUp className="h-3 w-3" aria-hidden="true" />
						Sobem {standings.promotionCount}
					</span>
					<span className="flex items-center gap-1 text-muted-foreground">
						<ShieldCheck className="h-3 w-3" aria-hidden="true" />
						Ficam{" "}
						{standings.total -
							standings.promotionCount -
							standings.demotionCount}
					</span>
					<span className="flex items-center gap-1 text-rose-600 dark:text-rose-400">
						<TrendingDown className="h-3 w-3" aria-hidden="true" />
						Caem {standings.demotionCount}
					</span>
				</div>
			</div>

			<table className="w-full text-sm">
				<caption className="sr-only">
					Classificação da liga {division.namePt}, semana de {weekLabel}. Você
					está na posição {standings.rank} de {standings.total}.
				</caption>
				<thead>
					<tr className="text-left text-xs text-muted-foreground">
						<th scope="col" className="w-10 py-2 ps-4 font-medium">
							#
						</th>
						<th scope="col" className="py-2 font-medium">
							Participante
						</th>
						<th scope="col" className="py-2 pe-4 text-right font-medium">
							XP
						</th>
					</tr>
				</thead>
				<tbody>
					{standings.rows.map((row, index) => {
						const rank = index + 1;
						const inPromotion = rank <= standings.promotionCount;
						const inDemotion =
							standings.demotionCount > 0 &&
							rank > standings.total - standings.demotionCount;
						const zone = inPromotion
							? "promotion"
							: inDemotion
								? "demotion"
								: "safe";
						return (
							<tr
								key={row.id}
								aria-current={row.isUser ? "true" : undefined}
								className={`border-t ${
									row.isUser ? "bg-primary/10 font-semibold" : RANK_STYLES[zone]
								}`}
							>
								<td className="py-2 ps-4 tabular-nums text-muted-foreground">
									{rank}
								</td>
								<td className="py-2">
									<div className="flex min-w-0 items-center gap-2">
										<span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-muted text-xs font-bold">
											{row.initial}
										</span>
										<span className="truncate">{row.name}</span>
										{row.isUser && (
											<Badge tone="accent" className="text-[10px]">
												você
											</Badge>
										)}
									</div>
								</td>
								<td className="py-2 pe-4 text-right">
									<span className="tabular-nums">{row.xp}</span>
									<span className="ms-1 text-[10px] text-muted-foreground">
										XP
									</span>
									<div className="mt-1 h-1 w-20 rounded-full bg-muted">
										<div
											className="h-1 rounded-full bg-primary"
											style={{
												width: `${Math.round((row.xp / topXp) * 100)}%`,
											}}
										/>
									</div>
								</td>
							</tr>
						);
					})}
				</tbody>
			</table>
			<CardContent className="border-t p-3 text-xs text-muted-foreground">
				Os rivais são simulados: a liga roda sozinha e o seu XP vem do que você
				estuda de verdade. A zona verde sobe, a vermelha desce.
			</CardContent>
		</Card>
	);
}
