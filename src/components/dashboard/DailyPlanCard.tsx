import type { LucideIcon } from "lucide-react";
import {
	ArrowRight,
	BookOpenCheck,
	Crown,
	Gauge,
	Headphones,
	Library,
	Sparkles,
	Timer,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { useLeague } from "@/hooks/useLeague";
import { loadSessions } from "@/lib/coach/sessionStore";
import { loadCache, shelfFromCache } from "@/lib/contentPacks/store";
import { STORIES } from "@/lib/stories";
import { discoveredFor } from "@/lib/stories/discovered";
import { endingsOf } from "@/lib/stories/engine";
import { loadVocabEstimate } from "@/lib/vocabTest/store";

type PlanStep = {
	href: string;
	icon: LucideIcon;
	label: string;
	detail: string;
};

const dayOfYear = (now: Date) =>
	Math.floor(
		(now.getTime() - new Date(now.getFullYear(), 0, 0).getTime()) / 86_400_000,
	);

/** Reúne as telas novas num plano curto para a aba Hoje. */
export function DailyPlanCard() {
	const league = useLeague();
	const [lastCoach] = loadSessions();
	const vocab = loadVocabEstimate();
	const shelf = shelfFromCache(loadCache());
	const tip =
		shelf.items[dayOfYear(new Date()) % Math.max(1, shelf.items.length)];
	const endings = STORIES.reduce(
		(total, story) => total + endingsOf(story).length,
		0,
	);
	const found = STORIES.reduce(
		(total, story) => total + discoveredFor(story.id).length,
		0,
	);

	const steps: PlanStep[] = [
		{
			href: "/coach",
			icon: Headphones,
			label: "Aula de conversa",
			detail: lastCoach
				? `Última: ${lastCoach.report.overall}/100`
				: "6 min · funciona sem IA",
		},
		{
			href: "/stories",
			icon: BookOpenCheck,
			label: "História",
			detail: `${found}/${endings} finais descobertos`,
		},
		{
			href: "/content",
			icon: Library,
			label: "Prateleira",
			detail: tip ? tip.title : "dica do dia",
		},
		{
			href: "/word-test",
			icon: Gauge,
			label: "Vocabulário",
			detail: vocab
				? `~${vocab.estimate.toLocaleString("pt-BR")} palavras`
				: "4 min de teste",
		},
	];

	return (
		<Card className="glass-card border-primary/20">
			<CardContent className="space-y-3 p-4 sm:p-5">
				<div className="flex flex-wrap items-center justify-between gap-2">
					<h2 className="flex items-center gap-2 text-base font-bold">
						<Sparkles className="h-4 w-4 text-primary" aria-hidden="true" />
						Plano do dia
					</h2>
					<span className="flex items-center gap-1 text-xs text-muted-foreground">
						<Timer className="h-3.5 w-3.5" aria-hidden="true" />
						15 min que cobrem fala, leitura e vocabulário
					</span>
				</div>

				<ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
					{steps.map(({ href, icon: Icon, label, detail }) => (
						<li key={href}>
							<Link
								to={href}
								className="flex h-full items-start gap-2.5 rounded-xl border p-3 hover:border-primary/60 hover:bg-primary/5 focus-visible:outline-2 focus-visible:outline-primary"
							>
								<Icon
									className="mt-0.5 h-4 w-4 shrink-0 text-brand-aqua"
									aria-hidden="true"
								/>
								<span className="min-w-0 flex-1">
									<span className="block text-sm font-semibold">{label}</span>
									<span className="block truncate text-xs text-muted-foreground">
										{detail}
									</span>
								</span>
								<ArrowRight
									className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground"
									aria-hidden="true"
								/>
							</Link>
						</li>
					))}
				</ul>

				<Link
					to="/league"
					className="flex items-center justify-between gap-2 rounded-lg bg-amber-500/10 px-3 py-2 text-xs hover:bg-amber-500/15 focus-visible:outline-2 focus-visible:outline-primary"
				>
					<span className="flex items-center gap-1.5 font-semibold">
						<Crown className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
						Liga {league.division.namePt} · {league.standings.rank}º de{" "}
						{league.standings.total}
					</span>
					<span className="text-muted-foreground">
						{league.weeklyXp} XP nesta semana · fecha em {league.countdown}
					</span>
				</Link>
			</CardContent>
		</Card>
	);
}
