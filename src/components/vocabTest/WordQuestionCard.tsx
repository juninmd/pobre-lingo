import { Check, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { WordQuestion } from "@/lib/vocabTest/sampler";

type WordQuestionCardProps = {
	question: WordQuestion;
	index: number;
	total: number;
	onAnswer: (correct: boolean) => void;
};

export function WordQuestionCard({
	question,
	index,
	total,
	onAnswer,
}: WordQuestionCardProps) {
	const [picked, setPicked] = useState<string | null>(null);
	const answered = picked !== null;
	const correct = picked === question.word.translation;

	const choose = (option: string) => {
		if (answered) return;
		setPicked(option);
	};

	return (
		<Card className="glass-card">
			<CardContent className="space-y-4 p-4 sm:p-6">
				<div className="flex items-center justify-between text-xs text-muted-foreground">
					<span>
						Palavra {index + 1} de {total}
					</span>
					<span>faixa {question.word.band}k</span>
				</div>
				<Progress
					value={index + (answered ? 1 : 0)}
					max={total}
					aria-label="Progresso do teste"
					className="h-1.5"
				/>

				<div className="py-2 text-center">
					<p className="text-xs uppercase tracking-widest text-muted-foreground">
						Qual é o significado?
					</p>
					<p lang="en" className="font-display text-4xl font-extrabold">
						{question.word.word}
					</p>
					<p className="text-sm text-muted-foreground">{question.word.pos}</p>
				</div>

				<div className="grid gap-2 sm:grid-cols-2">
					{question.options.map((option) => {
						const isCorrect = option === question.word.translation;
						const isPicked = option === picked;
						return (
							<Button
								key={option}
								variant="outline"
								className={`h-auto justify-start whitespace-normal py-2 text-left ${
									answered && isCorrect
										? "border-emerald-500 text-emerald-700 dark:text-emerald-400"
										: answered && isPicked
											? "border-destructive text-destructive"
											: ""
								}`}
								aria-pressed={isPicked}
								disabled={answered}
								onClick={() => choose(option)}
							>
								{answered && isCorrect && (
									<Check
										className="mr-1.5 h-4 w-4 shrink-0"
										aria-hidden="true"
									/>
								)}
								{answered && isPicked && !isCorrect && (
									<X className="mr-1.5 h-4 w-4 shrink-0" aria-hidden="true" />
								)}
								{option}
							</Button>
						);
					})}
				</div>

				{!answered && (
					<Button
						variant="ghost"
						size="sm"
						className="self-center"
						onClick={() => choose("__nao_sei__")}
					>
						Não sei
					</Button>
				)}

				{answered && (
					<div className="flex flex-wrap items-center justify-between gap-2">
						<p
							role="status"
							className={`text-sm font-semibold ${
								correct
									? "text-emerald-600 dark:text-emerald-400"
									: "text-destructive"
							}`}
						>
							{correct
								? "Isso mesmo."
								: `A resposta era: ${question.word.translation}`}
						</p>
						<Button onClick={() => onAnswer(correct)}>Próxima</Button>
					</div>
				)}
			</CardContent>
		</Card>
	);
}
