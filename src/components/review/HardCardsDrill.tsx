import { Check, Eye, RotateCcw, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { drillMessage } from "@/lib/hardCards";
import type { ReviewCard } from "@/lib/srsTypes";

/** Uma rodada rápida pelas cartas difíceis: virar, dizer se lembrou, seguir. */
export function HardCardsDrill({
	cards,
	onClose,
}: {
	cards: ReviewCard[];
	onClose: () => void;
}) {
	const [index, setIndex] = useState(0);
	const [revealed, setRevealed] = useState(false);
	const [remembered, setRemembered] = useState(0);
	const current = cards[index];

	const answer = (gotIt: boolean) => {
		if (gotIt) setRemembered((n) => n + 1);
		setRevealed(false);
		setIndex((i) => i + 1);
	};

	if (!current) {
		return (
			<div className="space-y-3 text-center" role="status">
				<p className="font-bold">
					{drillMessage({ remembered, total: cards.length })}
				</p>
				<Button variant="outline" size="sm" className="gap-2" onClick={onClose}>
					<RotateCcw className="h-4 w-4" aria-hidden="true" />
					Voltar à lista
				</Button>
			</div>
		);
	}

	return (
		<div className="space-y-4">
			<Progress
				value={(index / cards.length) * 100}
				className="h-1.5"
				aria-label="Progresso do treino"
			/>
			<p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
				{index + 1} de {cards.length}
			</p>
			<p className="text-center text-xl font-bold text-balance">
				{current.front}
			</p>
			{revealed ? (
				<>
					<p className="rounded-xl bg-emerald-500/10 p-3 text-center font-semibold text-emerald-800 dark:text-emerald-300">
						{current.back}
					</p>
					<div className="grid grid-cols-2 gap-2">
						<Button
							variant="outline"
							className="gap-2"
							onClick={() => answer(false)}
						>
							<X className="h-4 w-4" aria-hidden="true" />
							Ainda não
						</Button>
						<Button
							variant="gamified"
							className="gap-2"
							onClick={() => answer(true)}
						>
							<Check className="h-4 w-4" aria-hidden="true" />
							Lembrei
						</Button>
					</div>
				</>
			) : (
				<Button
					variant="gamified"
					className="w-full gap-2"
					onClick={() => setRevealed(true)}
				>
					<Eye className="h-4 w-4" aria-hidden="true" />
					Mostrar resposta
				</Button>
			)}
		</div>
	);
}
