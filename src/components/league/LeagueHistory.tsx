import { ArrowDownRight, ArrowUpRight, History } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { divisionById } from "@/lib/league/divisions";
import type { LeagueWeekResult } from "@/lib/league/state";
import { parseDayKey, weekLabel, weekWindow } from "@/lib/league/week";

export function LeagueHistory({ history }: { history: LeagueWeekResult[] }) {
	if (history.length === 0) return null;
	return (
		<section className="space-y-2">
			<h2 className="flex items-center gap-2 text-base font-bold">
				<History className="h-4 w-4 text-primary" aria-hidden="true" />
				Semanas anteriores
			</h2>
			<ul className="divide-y rounded-xl border">
				{history.map((result) => {
					const division = divisionById(result.divisionId);
					const label = weekLabel(weekWindow(parseDayKey(result.weekKey)));
					return (
						<li
							key={result.weekKey}
							className="flex items-center gap-3 p-3 text-sm"
						>
							<span className="w-20 shrink-0 text-xs text-muted-foreground">
								{label}
							</span>
							<Badge tone="neutral" className="shrink-0">
								{division.namePt}
							</Badge>
							<span className="text-xs text-muted-foreground">
								#{result.rank} · {result.xp} XP
							</span>
							<span className="ms-auto">
								{result.promoted && (
									<Badge tone="success" className="gap-1">
										<ArrowUpRight className="h-3 w-3" aria-hidden="true" />
										Subiu
									</Badge>
								)}
								{result.demoted && (
									<Badge tone="danger" className="gap-1">
										<ArrowDownRight className="h-3 w-3" aria-hidden="true" />
										Desceu
									</Badge>
								)}
								{!result.promoted && !result.demoted && (
									<span className="text-xs text-muted-foreground">Manteve</span>
								)}
							</span>
						</li>
					);
				})}
			</ul>
		</section>
	);
}
