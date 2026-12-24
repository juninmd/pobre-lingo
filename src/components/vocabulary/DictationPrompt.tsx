import { RotateCcw, Volume2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { DictionaryEntry } from "@/lib/dictionaryData";
import { cn } from "@/lib/utils";
import type { DictationBest } from "@/lib/wordDictation";
import { DictationFeedback } from "./DictationFeedback";

interface DictationPromptProps {
	entry: DictionaryEntry;
	index: number;
	total: number;
	hits: number;
	best: DictationBest;
	answer: string;
	checked: boolean;
	correct: boolean;
	progress: number;
	onAnswerChange: (value: string) => void;
	onCheck: () => void;
	onNext: () => void;
	onRestart: () => void;
	onListen: (rate: number) => void;
}

export function DictationPrompt({
	entry,
	index,
	total,
	hits,
	best,
	answer,
	checked,
	correct,
	progress,
	onAnswerChange,
	onCheck,
	onNext,
	onRestart,
	onListen,
}: DictationPromptProps) {
	const isLast = index >= total - 1;
	return (
		<Card className="glass-card max-w-xl mx-auto">
			<CardContent className="p-5 sm:p-6 space-y-5">
				<div className="flex flex-wrap items-center justify-between gap-2">
					<Badge variant="secondary">
						Ditado · {index + 1}/{total}
					</Badge>
					<span className="text-xs text-muted-foreground">
						{hits} {hits === 1 ? "acerto" : "acertos"}
						{best.total > 0 ? ` · recorde ${best.accuracy}%` : ""}
					</span>
				</div>
				<p className="text-sm text-muted-foreground">
					Ouça a palavra salva e escreva a grafia em inglês. Sem espiar a lista!
				</p>
				<div className="rounded-xl border border-border bg-muted/30 p-5 flex flex-col items-center gap-2">
					<Button
						type="button"
						size="lg"
						variant="secondary"
						className="gap-2"
						onClick={() => onListen(0.85)}
					>
						<Volume2 className="h-5 w-5" aria-hidden="true" />
						Ouvir palavra
					</Button>
					<button
						type="button"
						onClick={() => onListen(0.6)}
						className="rounded text-xs text-muted-foreground underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
					>
						Ouvir mais devagar
					</button>
				</div>
				<form
					onSubmit={(event) => {
						event.preventDefault();
						onCheck();
					}}
					className="flex flex-col sm:flex-row gap-2"
				>
					<label htmlFor="dictation-answer" className="sr-only">
						Escreva a palavra em inglês
					</label>
					<input
						id="dictation-answer"
						value={answer}
						onChange={(event) => onAnswerChange(event.target.value)}
						readOnly={checked}
						autoComplete="off"
						autoCapitalize="none"
						spellCheck={false}
						placeholder="Digite o que você ouviu..."
						aria-invalid={checked && !correct ? true : undefined}
						className={cn(
							"min-w-0 flex-1 rounded-xl border bg-background/60 px-3 py-2 text-base outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary/50",
							checked && !correct
								? "border-destructive"
								: checked
									? "border-primary"
									: "border-border",
						)}
					/>
					{checked ? (
						<Button type="button" onClick={onNext}>
							{isLast ? "Ver resultado" : "Próxima"}
						</Button>
					) : (
						<Button type="submit" disabled={!answer.trim()}>
							Verificar
						</Button>
					)}
				</form>
				{checked && <DictationFeedback entry={entry} correct={correct} />}
				<Progress
					value={progress}
					className="h-1.5"
					aria-label="Progresso do ditado"
				/>
				<div className="flex justify-end">
					<Button
						type="button"
						variant="ghost"
						size="sm"
						className="gap-1.5 text-muted-foreground"
						onClick={onRestart}
					>
						<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
						Reiniciar
					</Button>
				</div>
			</CardContent>
		</Card>
	);
}
