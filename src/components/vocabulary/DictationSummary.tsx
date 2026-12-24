import { RotateCcw, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { DictationBest } from "@/lib/wordDictation";

interface DictationSummaryProps {
	hits: number;
	total: number;
	accuracy: number;
	xpEarned: number;
	best: DictationBest | null;
	isNewBest: boolean;
	onRestart: () => void;
}

export function DictationSummary({
	hits,
	total,
	accuracy,
	xpEarned,
	best,
	isNewBest,
	onRestart,
}: DictationSummaryProps) {
	return (
		<Card className="glass-card max-w-xl mx-auto">
			<CardContent
				className="p-6 flex flex-col items-center gap-4 text-center"
				role="status"
				aria-live="polite"
			>
				<span className="grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-primary">
					<Trophy className="h-7 w-7" aria-hidden="true" />
				</span>
				<div className="space-y-1">
					<h2 className="font-display text-2xl font-bold">Ditado concluído!</h2>
					<p className="text-muted-foreground text-sm">
						Você acertou {hits} de {total} ({accuracy}%).
					</p>
				</div>
				{isNewBest && hits > 0 ? (
					<p className="text-sm font-semibold text-primary">
						Novo recorde pessoal!
					</p>
				) : (
					best &&
					best.total > 0 && (
						<p className="text-sm text-muted-foreground">
							Recorde: {best.accuracy}% ({best.total} palavras)
						</p>
					)
				)}
				<p className="text-xs font-semibold text-primary">+{xpEarned} XP</p>
				<Button type="button" onClick={onRestart} className="gap-2">
					<RotateCcw className="h-4 w-4" aria-hidden="true" />
					Treinar de novo
				</Button>
			</CardContent>
		</Card>
	);
}
