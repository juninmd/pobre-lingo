import { ArrowRight, MessageCircleHeart } from "lucide-react";
import { Link } from "react-router-dom";
import { CefrBadge } from "@/components/common/CefrBadge";
import { getCoachScenario } from "@/lib/coach/scenarios";
import { loadSessions } from "@/lib/coach/sessionStore";

export function CoachHistoryList({ limit = 4 }: { limit?: number }) {
	const sessions = loadSessions().slice(0, limit);
	if (sessions.length === 0) return null;

	return (
		<section className="space-y-2">
			<h2 className="flex items-center gap-2 text-base font-bold">
				<MessageCircleHeart
					className="h-4 w-4 text-primary"
					aria-hidden="true"
				/>
				Suas últimas aulas
			</h2>
			<ul className="divide-y rounded-xl border">
				{sessions.map((session) => {
					const scenario = getCoachScenario(session.scenarioId);
					const date = new Date(session.endedAt).toLocaleDateString("pt-BR", {
						day: "2-digit",
						month: "short",
					});
					return (
						<li key={session.id}>
							<Link
								to={`/coach/report/${session.id}`}
								className="flex items-center gap-3 p-3 hover:bg-muted/50 focus-visible:outline-2 focus-visible:outline-primary"
							>
								<span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary/10 font-bold tabular-nums text-primary">
									{session.report.overall}
								</span>
								<span className="min-w-0 flex-1">
									<span className="block truncate text-sm font-semibold">
										{scenario.titlePt}
									</span>
									<span className="block text-xs text-muted-foreground">
										{date} · {session.report.words} palavras
									</span>
								</span>
								<CefrBadge level={session.report.cefr} />
								<ArrowRight
									className="h-4 w-4 shrink-0 text-muted-foreground"
									aria-hidden="true"
								/>
							</Link>
						</li>
					);
				})}
			</ul>
		</section>
	);
}
