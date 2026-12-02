import { Check, Target, Volume2 } from "lucide-react";
import { useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { CoachScenario } from "@/lib/coach/types";
import { tts } from "@/lib/tts";

type CoachSidePanelProps = {
	scenario: CoachScenario;
	mode: "ai" | "scripted";
};

export function CoachSidePanel({ scenario, mode }: CoachSidePanelProps) {
	useEffect(() => () => tts.cancel(), []);

	return (
		<aside className="space-y-3" aria-label="Material de apoio da aula">
			<Card>
				<CardHeader className="p-4 pb-2">
					<CardTitle className="flex items-center gap-2 text-sm">
						<Target className="h-4 w-4 text-brand-aqua" aria-hidden="true" />
						Meta da aula
					</CardTitle>
				</CardHeader>
				<CardContent className="p-4 pt-0 space-y-2">
					<p className="text-sm text-muted-foreground">{scenario.goalPt}</p>
					<p className="text-xs text-muted-foreground border-t pt-2">
						{mode === "ai"
							? "As suas falas passam pela API do app para gerar a resposta. Sem conta e sem histórico público."
							: "Modo roteiro: a aula roda sem IA e nada sai do aparelho."}
					</p>
				</CardContent>
			</Card>

			<Card>
				<CardHeader className="p-4 pb-2">
					<CardTitle className="text-sm">Frases-chave</CardTitle>
				</CardHeader>
				<CardContent className="p-4 pt-0 space-y-2">
					{scenario.phrases.map((phrase) => (
						<div
							key={phrase.en}
							className="flex items-start justify-between gap-2 text-sm"
						>
							<div className="min-w-0">
								<p lang="en" className="font-medium">
									{phrase.en}
								</p>
								<p className="text-xs text-muted-foreground">{phrase.pt}</p>
							</div>
							<button
								type="button"
								onClick={() => tts.speak(phrase.en)}
								className="mt-0.5 shrink-0 rounded-md p-1 text-muted-foreground hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"
								aria-label={`Ouvir: ${phrase.en}`}
							>
								<Volume2 className="h-4 w-4" aria-hidden="true" />
							</button>
						</div>
					))}
				</CardContent>
			</Card>

			<Card>
				<CardHeader className="p-4 pb-2">
					<CardTitle className="text-sm">Vocabulário útil</CardTitle>
				</CardHeader>
				<CardContent className="p-4 pt-0 flex flex-wrap gap-1.5">
					{scenario.words.map((word) => (
						<span
							key={word.word}
							lang="en"
							className="rounded-full bg-muted px-2 py-1 text-xs"
							title={word.pt}
						>
							{word.word}
						</span>
					))}
				</CardContent>
			</Card>

			<Card>
				<CardHeader className="p-4 pb-2">
					<CardTitle className="text-sm">
						No fim da aula, você consegue
					</CardTitle>
				</CardHeader>
				<CardContent className="p-4 pt-0">
					<ul className="space-y-1.5 text-xs text-muted-foreground">
						{scenario.canDoPt.map((item) => (
							<li key={item} className="flex gap-1.5">
								<Check
									className="h-3.5 w-3.5 mt-0.5 shrink-0 text-emerald-500"
									aria-hidden="true"
								/>
								{item}
							</li>
						))}
					</ul>
				</CardContent>
			</Card>
		</aside>
	);
}
