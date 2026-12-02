import { ArrowUpRight, Clock3, Flame, TrendingUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { Division } from "@/lib/league/divisions";
import type { StandingsSnapshot } from "@/lib/league/standings";

type LeagueHeroProps = {
	division: Division;
	standings: StandingsSnapshot;
	weeklyXp: number;
	countdown: string;
};

const ZONE_COPY = {
	promotion: "Você está na zona de promoção. Termine assim para subir.",
	safe: "Você está fora das zonas de sobe e desce. Dá para subir.",
	demotion: "Você está na zona de queda. Um pouco de XP muda isso.",
} as const;

export function LeagueHero({
	division,
	standings,
	weeklyXp,
	countdown,
}: LeagueHeroProps) {
	const gap = standings.nextRival
		? Math.max(0, standings.nextRival.xp - standings.user.xp)
		: 0;

	return (
		<Card className="border-primary/30 bg-gradient-to-br from-primary/10 via-primary/5 to-background">
			<CardContent className="flex flex-col gap-5 p-4 sm:flex-row sm:items-center sm:p-6">
				<div className="flex items-center gap-4">
					<div className="text-center">
						<p className="text-xs uppercase tracking-wide text-muted-foreground">
							Sua posição
						</p>
						<p className="font-display text-4xl font-extrabold leading-none tabular-nums">
							{standings.rank}
							<span className="text-lg font-bold text-muted-foreground">
								/{standings.total}
							</span>
						</p>
						<Badge tone="accent" className="mt-2">
							{division.namePt}
						</Badge>
					</div>
					<div className="h-16 w-px bg-border" aria-hidden="true" />
					<div className="min-w-0 space-y-1">
						<p className="flex items-center gap-1.5 text-sm font-semibold">
							<Flame className="h-4 w-4 text-orange-500" aria-hidden="true" />
							{weeklyXp} XP nesta semana
						</p>
						<p className="text-sm text-muted-foreground">
							{ZONE_COPY[standings.zone]}
						</p>
						{standings.nextRival && (
							<p className="flex items-center gap-1 text-xs text-muted-foreground">
								<ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
								Faltam {gap} XP para passar {standings.nextRival.name}
							</p>
						)}
					</div>
				</div>
				<div className="flex-1 space-y-2 sm:max-w-xs">
					<div className="flex items-center justify-between text-xs">
						<span className="flex items-center gap-1 text-muted-foreground">
							<Clock3 className="h-3.5 w-3.5" aria-hidden="true" />
							Fecha em {countdown}
						</span>
						<span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
							<TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
							{standings.promotionCount} sobem
						</span>
					</div>
					<Progress
						value={weeklyXp}
						max={Math.max(weeklyXp, standings.rows[0]?.xp ?? 0)}
						aria-label={`${weeklyXp} XP de ${Math.max(weeklyXp, standings.rows[0]?.xp ?? 0)} do líder`}
						className="h-2"
					/>
					<p className="text-[11px] text-muted-foreground">
						Líder do grupo: {standings.rows[0]?.xp ?? 0} XP
					</p>
				</div>
			</CardContent>
		</Card>
	);
}
