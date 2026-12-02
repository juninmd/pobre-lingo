import {
	ArrowRight,
	CircleAlert,
	Repeat2,
	Sparkles,
	ThumbsUp,
} from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { CoachActions } from "@/components/coach/CoachActions";
import { FindingsList } from "@/components/coach/FindingsList";
import { ReportHeader } from "@/components/coach/ReportHeader";
import { ReportTranscript } from "@/components/coach/ReportTranscript";
import { UpgradesList } from "@/components/coach/UpgradesList";
import { CefrBadge } from "@/components/common/CefrBadge";
import { Button } from "@/components/ui/button";
import { getCoachScenario } from "@/lib/coach/scenarios";
import { markCardsSaved } from "@/lib/coach/sessionStore";
import type { CoachSession } from "@/lib/coach/types";

const Section = ({
	title,
	icon: Icon,
	children,
}: {
	title: string;
	icon: typeof ThumbsUp;
	children: ReactNode;
}) => (
	<section className="space-y-2">
		<h2 className="flex items-center gap-2 text-base font-bold">
			<Icon className="h-4 w-4 text-primary" aria-hidden="true" />
			{title}
		</h2>
		{children}
	</section>
);

export function CoachReportView({ session }: { session: CoachSession }) {
	const scenario = getCoachScenario(session.scenarioId);
	const { report } = session;

	return (
		<div className="space-y-5">
			<ReportHeader report={report} />

			<div className="grid gap-5 lg:grid-cols-2">
				<Section title="O que você fez bem" icon={ThumbsUp}>
					<ul className="space-y-1.5">
						{report.strengthsPt.map((item) => (
							<li key={item} className="flex gap-2 text-sm">
								<Sparkles
									className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500"
									aria-hidden="true"
								/>
								{item}
							</li>
						))}
					</ul>
				</Section>
				<Section title="O que treinar" icon={CircleAlert}>
					<ul className="space-y-1.5">
						{report.gapsPt.map((item) => (
							<li key={item} className="flex gap-2 text-sm">
								<ArrowRight
									className="mt-0.5 h-4 w-4 shrink-0 text-amber-500"
									aria-hidden="true"
								/>
								{item}
							</li>
						))}
					</ul>
				</Section>
			</div>

			<Section title="Correções da sua fala" icon={CircleAlert}>
				<FindingsList
					findings={report.findings}
					onSaved={(ids) => markCardsSaved(session.id, ids)}
				/>
			</Section>

			<div className="grid gap-5 lg:grid-cols-2">
				<Section title="Upgrades de vocabulário" icon={Sparkles}>
					<UpgradesList upgrades={report.upgrades} />
				</Section>
				<Section title="Próximos passos" icon={ArrowRight}>
					<CoachActions actions={report.actions} />
				</Section>
			</div>

			<ReportTranscript session={session} />

			<div className="flex flex-wrap items-center gap-2">
				<Button asChild className="gap-2">
					<Link to={`/coach?cenario=${scenario.id}`}>
						<Repeat2 className="h-4 w-4" aria-hidden="true" />
						Repetir esta aula
					</Link>
				</Button>
				<Button variant="outline" asChild>
					<Link to="/coach">Escolher outra situação</Link>
				</Button>
				<span className="ms-auto text-xs text-muted-foreground">
					Situação: {scenario.titlePt} · <CefrBadge level={scenario.level} />
				</span>
			</div>

			<details className="text-xs text-muted-foreground">
				<summary className="cursor-pointer font-semibold">
					Como calculamos estas notas
				</summary>
				<p className="mt-2">
					As notas vêm do seu texto: tamanho e variedade das frases, conectores,
					perguntas feitas e erros conhecidos de quem fala português. O nível
					CEFR é uma estimativa desta sessão — nunca substitui uma avaliação
					oral completa.
				</p>
			</details>
		</div>
	);
}
