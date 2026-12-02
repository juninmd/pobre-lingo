import { Crown } from "lucide-react";
import { PageContainer } from "@/components/common/PageContainer";
import { PageHeader } from "@/components/common/PageHeader";
import { SEO } from "@/components/common/SEO";
import { LeagueHero } from "@/components/league/LeagueHero";
import { LeagueHistory } from "@/components/league/LeagueHistory";
import { LeagueTable } from "@/components/league/LeagueTable";
import { useLeague } from "@/hooks/useLeague";
import { parseDayKey, weekLabel, weekWindow } from "@/lib/league/week";

export default function LeaguePage() {
	const league = useLeague();
	const label = weekLabel(weekWindow(parseDayKey(league.state.weekKey)));

	return (
		<PageContainer className="max-w-3xl mx-auto space-y-5">
			<SEO
				title="Liga semanal"
				description="Compita com rivais simulados pelo seu XP da semana, suba de divisão e volte para a próxima temporada."
			/>
			<PageHeader
				title="Liga semanal"
				description="Dez participantes, uma semana e o seu XP real. Os rivais são simulados: a liga funciona sozinha."
				icon={Crown}
				iconClassName="text-gold"
			/>

			<LeagueHero
				division={league.division}
				standings={league.standings}
				weeklyXp={league.weeklyXp}
				countdown={league.countdown}
			/>

			<LeagueTable
				division={league.division}
				standings={league.standings}
				weekLabel={label}
				countdown={league.countdown}
			/>

			<LeagueHistory history={league.state.history} />

			<details className="rounded-xl border p-4 text-sm text-muted-foreground">
				<summary className="cursor-pointer font-semibold text-foreground">
					Como a liga funciona
				</summary>
				<ul className="mt-3 list-disc space-y-1 ps-5">
					<li>Todo XP que você ganha no app entra na semana atual.</li>
					<li>
						A semana começa na segunda-feira e fecha no domingo à meia-noite. O
						ranking final define quem sobe, quem fica e quem desce.
					</li>
					<li>
						Os nove rivais são gerados a partir da semana e da divisão: o grupo
						fica mais forte conforme você sobe.
					</li>
					<li>Semana sem XP não rebaixa ninguém — mas também não promove.</li>
				</ul>
			</details>
		</PageContainer>
	);
}
