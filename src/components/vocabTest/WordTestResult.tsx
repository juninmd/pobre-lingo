import { BookmarkPlus, Check, RefreshCw, Sparkles } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { CefrBadge } from "@/components/common/CefrBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useKnownWords } from "@/hooks/useKnownWords";
import { useSrs } from "@/hooks/useSrs";
import type { VocabEstimate } from "@/lib/vocabTest/estimate";
import type { WordQuestion } from "@/lib/vocabTest/sampler";

export type TestAnswer = { question: WordQuestion; correct: boolean };

type WordTestResultProps = {
	estimate: VocabEstimate;
	/** Vazio quando o resultado vem do histórico, sem as respostas da sessão. */
	answers?: TestAnswer[];
	/** XP ganho nesta sessão (não aparece no histórico). */
	xp?: number;
	onRetry: () => void;
};

const number = (value: number) => value.toLocaleString("pt-BR");

export function WordTestResult({
	estimate,
	answers = [],
	xp,
	onRetry,
}: WordTestResultProps) {
	const { markKnown } = useKnownWords();
	const { addCard } = useSrs();
	const [marked, setMarked] = useState(false);
	const [saved, setSaved] = useState(false);
	const wrong = answers.filter((answer) => !answer.correct);

	const markAll = () => {
		for (const answer of answers) {
			if (answer.correct) markKnown(answer.question.word.id);
		}
		setMarked(true);
	};

	const saveWrong = () => {
		for (const answer of wrong) {
			addCard({
				id: `vocab-test-${answer.question.word.id}`,
				source: "vocabulary",
				front: answer.question.word.word,
				back: answer.question.word.translation,
				hint: `faixa ${answer.question.word.band}k`,
			});
		}
		setSaved(true);
	};

	return (
		<div className="space-y-4">
			<Card className="border-primary/30 bg-gradient-to-br from-primary/10 via-primary/5 to-background">
				<CardContent className="space-y-2 p-4 text-center sm:p-6">
					<p className="text-xs uppercase tracking-widest text-muted-foreground">
						Vocabulário receptivo estimado
					</p>
					<p className="font-display text-5xl font-extrabold tabular-nums">
						{number(estimate.estimate)}
					</p>
					<p className="text-sm text-muted-foreground">
						entre {number(estimate.low)} e {number(estimate.high)} palavras
					</p>
					<div className="flex items-center justify-center gap-2 pt-1">
						<CefrBadge level={estimate.level} />
						{xp !== undefined && (
							<Badge tone="success">+{xp} XP</Badge>
						)}
						{answers.length > 0 && (
							<span className="text-xs text-muted-foreground">
								{answers.filter((answer) => answer.correct).length} de{" "}
								{answers.length} acertos
							</span>
						)}
					</div>
				</CardContent>
			</Card>

			<Card>
				<CardContent className="space-y-3 p-4">
					<h2 className="text-sm font-bold">Por faixa de frequência</h2>
					{estimate.perBand.map((band) => (
						<div key={band.band}>
							<div className="mb-1 flex justify-between text-xs">
								<span>
									{band.band}k · {band.known}/{band.sample} acertos
								</span>
								<span className="tabular-nums text-muted-foreground">
									~{number(band.estimate)} palavras
								</span>
							</div>
							<Progress
								value={band.rate * 100}
								aria-label={`Faixa ${band.band}k: ${Math.round(band.rate * 100)}% de acertos`}
								className="h-1.5"
							/>
						</div>
					))}
					<p className="pt-1 text-xs text-muted-foreground">
						Cada faixa representa cerca de 1.000 palavras de frequência. A
						estimativa usa 10 palavras por faixa — trate como uma fotografia,
						não como um exame.
					</p>
				</CardContent>
			</Card>

			<div className="flex flex-wrap gap-2">
				{answers.length > 0 && (
					<>
						<Button
							variant={marked ? "secondary" : "default"}
							disabled={marked}
							onClick={markAll}
							className="gap-1.5"
						>
							{marked ? (
								<Check className="h-4 w-4" aria-hidden="true" />
							) : (
								<Sparkles className="h-4 w-4" aria-hidden="true" />
							)}
							{marked ? "Acertos marcados" : "Marcar acertos como conhecidas"}
						</Button>
						{wrong.length > 0 && (
							<Button
								variant={saved ? "secondary" : "outline"}
								disabled={saved}
								onClick={saveWrong}
								className="gap-1.5"
							>
								<BookmarkPlus className="h-4 w-4" aria-hidden="true" />
								{saved
									? "Erros no caderno"
									: `Salvar ${wrong.length} erros no caderno`}
							</Button>
						)}
					</>
				)}
				<Button variant="outline" onClick={onRetry} className="gap-1.5">
					<RefreshCw className="h-4 w-4" aria-hidden="true" />
					Refazer
				</Button>
				<Button asChild variant="ghost">
					<Link to="/vocabulary">Ver vocabulário</Link>
				</Button>
			</div>
		</div>
	);
}
