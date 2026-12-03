import { Check, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { Article } from "@/lib/articles/types";

type ArticleQuizProps = {
	article: Article;
	onFinish: (score: number, total: number) => void;
};

export function ArticleQuiz({ article, onFinish }: ArticleQuizProps) {
	const [index, setIndex] = useState(0);
	const [selected, setSelected] = useState<string | null>(null);
	const [checked, setChecked] = useState(false);
	const [score, setScore] = useState(0);
	const question = article.questions[index];
	const total = article.questions.length;
	const correct = selected === question.answer;

	const check = () => {
		if (!selected || checked) return;
		setChecked(true);
		if (correct) setScore((value) => value + 1);
	};

	const next = () => {
		if (index + 1 < total) {
			setIndex(index + 1);
			setSelected(null);
			setChecked(false);
			return;
		}
		onFinish(score, total);
	};

	return (
		<Card className="glass-card">
			<CardContent className="space-y-4 p-4 sm:p-5">
				<div className="flex items-center justify-between text-xs text-muted-foreground">
					<span>
						Pergunta {index + 1} de {total}
					</span>
					<span>{score} acertos</span>
				</div>
				<Progress
					value={index + (checked ? 1 : 0)}
					max={total}
					aria-label="Progresso do quiz"
					className="h-1.5"
				/>

				<p className="text-base font-semibold">{question.prompt}</p>

				<fieldset className="grid gap-2">
					<legend className="sr-only">Alternativas</legend>
					{question.options.map((option) => {
						const isAnswer = option === question.answer;
						const isPicked = option === selected;
						return (
							<Button
								key={option}
								variant="outline"
								disabled={checked}
								aria-pressed={isPicked}
								className={`h-auto justify-start whitespace-normal py-2 text-left ${
									checked && isAnswer
										? "border-emerald-500 text-emerald-700 dark:text-emerald-400"
										: checked && isPicked
											? "border-destructive text-destructive"
											: ""
								}`}
								onClick={() => setSelected(option)}
							>
								{checked && isAnswer && (
									<Check
										className="mr-1.5 h-4 w-4 shrink-0"
										aria-hidden="true"
									/>
								)}
								{checked && isPicked && !isAnswer && (
									<X className="mr-1.5 h-4 w-4 shrink-0" aria-hidden="true" />
								)}
								{option}
							</Button>
						);
					})}
				</fieldset>

				{checked && (
					<p
						role="status"
						className={`text-sm ${
							correct
								? "text-emerald-600 dark:text-emerald-400"
								: "text-muted-foreground"
						}`}
					>
						{correct ? "Correto. " : "Quase. "}
						{question.explanation}
					</p>
				)}

				<div className="flex justify-end">
					{checked ? (
						<Button onClick={next}>
							{index + 1 < total ? "Próxima" : "Ver resultado"}
						</Button>
					) : (
						<Button onClick={check} disabled={!selected}>
							Conferir
						</Button>
					)}
				</div>
			</CardContent>
		</Card>
	);
}
