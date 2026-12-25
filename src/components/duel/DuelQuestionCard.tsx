import { Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { DUEL_LENGTH, type DuelQuestion } from "@/lib/duel/duelQuiz";
import { cn } from "@/lib/utils";

interface Props {
	index: number;
	question: DuelQuestion;
	picked: string | null;
	onPick: (option: string) => void;
}

/** Uma pergunta: a palavra em inglês e quatro traduções. Depois do toque, mostra a certa. */
export function DuelQuestionCard({ index, question, picked, onPick }: Props) {
	return (
		<Card>
			<CardContent className="space-y-5 p-6">
				<p className="text-sm text-muted-foreground" aria-live="polite">
					Pergunta {index + 1} de {DUEL_LENGTH}
				</p>
				<h2 className="text-3xl font-bold" lang="en">
					{question.word}
				</h2>
				<p className="text-muted-foreground">O que significa?</p>
				<div className="grid gap-3 sm:grid-cols-2">
					{question.options.map((option) => {
						const isAnswer = picked !== null && option === question.answer;
						const isWrongPick = picked === option && option !== question.answer;
						return (
							<Button
								key={option}
								variant="outline"
								size="lg"
								aria-disabled={picked !== null}
								onClick={() => onPick(option)}
								className={cn(
									"justify-between",
									isAnswer &&
										"border-green-600! bg-green-50! text-green-800! opacity-100!",
									isWrongPick &&
										"border-red-600! bg-red-50! text-red-800! opacity-100!",
								)}
							>
								<span>{option}</span>
								{isAnswer && <Check aria-label="certa" className="h-4 w-4" />}
								{isWrongPick && <X aria-label="errada" className="h-4 w-4" />}
							</Button>
						);
					})}
				</div>
			</CardContent>
		</Card>
	);
}
