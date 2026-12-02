import { RadarChart } from "@juninmd/sonido";
import { BarChart3 } from "lucide-react";
import { ScoreRing } from "@/components/coach/ScoreRing";
import { CefrBadge } from "@/components/common/CefrBadge";
import { Progress } from "@/components/ui/progress";
import type { CoachReport } from "@/lib/coach/types";

const AXES = [
	{ key: "fluency", label: "Fluência" },
	{ key: "range", label: "Vocabulário" },
	{ key: "accuracy", label: "Precisão" },
	{ key: "interaction", label: "Interação" },
] as const;

const CONFIDENCE_NOTE = {
	low: "Poucas palavras: encare como um retrato rápido, não como nota final.",
	medium: "Amostra razoável de fala para estimar o nível desta situação.",
	high: "Boa amostra de fala: a estimativa abaixo é mais confiável.",
};

export function ReportHeader({ report }: { report: CoachReport }) {
	return (
		<section className="rounded-2xl border bg-gradient-to-br from-primary/10 via-primary/5 to-background p-4 sm:p-6">
			<div className="flex flex-col gap-5 sm:flex-row sm:items-center">
				<div className="flex items-center gap-4">
					<ScoreRing value={report.overall} label="Nota da aula" />
					<div className="space-y-1">
						<p className="text-xs uppercase tracking-wide text-muted-foreground">
							Estimativa da sessão
						</p>
						<div className="flex items-center gap-2">
							<CefrBadge level={report.cefr} />
							<span className="text-sm text-muted-foreground">
								{report.words} palavras
							</span>
						</div>
						<p className="max-w-xs text-xs text-muted-foreground">
							{CONFIDENCE_NOTE[report.confidence]}
						</p>
					</div>
				</div>
				<RadarChart
					size={240}
					max={100}
					showValues
					className="[&>svg]:overflow-visible [&_.sn-radar__label]:fill-foreground"
					label={`Notas da aula em quatro eixos: ${AXES.map(
						(axis) => `${axis.label} ${report.scores[axis.key]}`,
					).join(", ")}`}
					data={AXES.map((axis) => ({
						label: axis.label,
						value: report.scores[axis.key],
					}))}
				/>
			</div>

			<div className="mt-5 grid gap-3 sm:grid-cols-2">
				{AXES.map((axis) => (
					<div key={axis.key}>
						<div className="mb-1 flex items-center justify-between text-xs">
							<span className="flex items-center gap-1.5 font-semibold">
								<BarChart3 className="h-3 w-3" aria-hidden="true" />
								{axis.label}
							</span>
							<span className="tabular-nums text-muted-foreground">
								{report.scores[axis.key]}/100
							</span>
						</div>
						<Progress
							value={report.scores[axis.key]}
							aria-label={`${axis.label}: ${report.scores[axis.key]} de 100`}
							className="h-1.5"
						/>
					</div>
				))}
			</div>
		</section>
	);
}
