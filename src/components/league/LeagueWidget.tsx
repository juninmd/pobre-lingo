import { Crown, Trophy } from "lucide-react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useLeague } from "@/hooks/useLeague";

export function LeagueWidget() {
	const league = useLeague();
	const { standings } = league;
	const leaderXp = standings.rows[0]?.xp ?? 0;

	return (
		<Card className="glass-card border-amber-500/30 bg-gradient-to-br from-amber-500/10 to-transparent">
			<CardContent className="space-y-3 p-4">
				<div className="flex items-center gap-2">
					<span className="grid h-9 w-9 place-items-center rounded-full bg-amber-500/20 text-amber-600 dark:text-amber-400">
						<Crown className="h-5 w-5" aria-hidden="true" />
					</span>
					<div className="min-w-0 flex-1">
						<p className="text-sm font-bold leading-tight">
							Liga {league.division.namePt}
						</p>
						<p className="text-xs text-muted-foreground">
							{standings.rank}º de {standings.total} · fecha em{" "}
							{league.countdown}
						</p>
					</div>
					<Badge tone="warning" className="shrink-0">
						{league.weeklyXp} XP
					</Badge>
				</div>
				<Progress
					value={league.weeklyXp}
					max={Math.max(league.weeklyXp, leaderXp, 1)}
					aria-label={`${league.weeklyXp} XP nesta semana`}
					className="h-1.5"
				/>
				<div className="flex items-center justify-between text-xs text-muted-foreground">
					<span>
						{standings.zone === "promotion"
							? "Zona de promoção"
							: standings.zone === "demotion"
								? "Zona de queda"
								: "Zona segura"}
					</span>
					<Button size="sm" variant="outline" asChild className="gap-1.5">
						<Link to="/league">
							<Trophy className="h-3.5 w-3.5" aria-hidden="true" />
							Ver liga
						</Link>
					</Button>
				</div>
			</CardContent>
		</Card>
	);
}
