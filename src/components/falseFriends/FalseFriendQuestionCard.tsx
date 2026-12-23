import { Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { FalseFriendQuestion } from "@/lib/falseFriends/quiz";
import { cn } from "@/lib/utils";

interface Props {
	question: FalseFriendQuestion;
	index: number;
	total: number;
	picked: string | null;
	onPick: (option: string) => void;
	onNext: () => void;
}

/** Uma frase em português e duas traduções: qual não cai no falso amigo? */
export function FalseFriendQuestionCard({
	question,
	index,
	total,
	picked,
	onPick,
	onNext,
}: Props) {
	const { item, options } = question;
	const answered = picked !== null;
	const hit = picked === item.right;

	return (
		<Card className="glass-card">
			<CardContent className="p-5 sm:p-6 space-y-5">
				<p className="text-xs font-semibold text-muted-foreground">
					Pergunta {index + 1} de {total}
				</p>
				<div className="space-y-1">
					<p className="text-sm text-muted-foreground">Como se diz:</p>
					<p className="font-display text-xl font-bold">“{item.pt}”</p>
				</div>
				<div className="grid gap-3">
					{options.map((option) => {
						const isRight = option === item.right;
						return (
							<button
								key={option}
								type="button"
								disabled={answered}
								onClick={() => onPick(option)}
								className={cn(
									"flex items-center justify-between gap-3 rounded-xl border p-4 text-left text-base font-medium transition-colors",
									!answered && "hover:border-primary/60 hover:bg-primary/5",
									answered && isRight && "border-emerald-500 bg-emerald-500/10",
									answered &&
										option === picked &&
										!isRight &&
										"border-rose-500 bg-rose-500/10",
								)}
							>
								<span lang="en">{option}</span>
								{answered && isRight && (
									<Check className="h-5 w-5 text-emerald-600" aria-hidden />
								)}
								{answered && option === picked && !isRight && (
									<X className="h-5 w-5 text-rose-600" aria-hidden />
								)}
							</button>
						);
					})}
				</div>
				{answered && (
					<div
						role="status"
						className={cn(
							"rounded-xl p-4 text-sm",
							hit ? "bg-emerald-500/10" : "bg-amber-500/10",
						)}
					>
						<p className="font-bold">
							{hit
								? "Isso! Você escapou do falso amigo."
								: "Caiu na armadilha!"}
						</p>
						<p className="mt-1">{item.tip}</p>
					</div>
				)}
				{answered && (
					<Button className="w-full" onClick={onNext}>
						{index + 1 < total ? "Próxima" : "Ver resultado"}
					</Button>
				)}
			</CardContent>
		</Card>
	);
}
