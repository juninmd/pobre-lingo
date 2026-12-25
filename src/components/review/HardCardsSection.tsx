import { Target } from "lucide-react";
import { useState } from "react";
import { HardCardsDrill } from "@/components/review/HardCardsDrill";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { ReviewCard } from "@/lib/srsTypes";

/**
 * "Palavras que mais escapam": as cartas com mais "Errei", visíveis mesmo sem
 * revisão vencida, com um treino extra que não muda a agenda de cada uma.
 */
export function HardCardsSection({ cards }: { cards: ReviewCard[] }) {
	const [drilling, setDrilling] = useState(false);
	if (cards.length === 0) return null;

	return (
		<Card className="glass-card" id="dificeis">
			<CardContent className="space-y-4 p-5">
				<div className="flex items-start gap-3">
					<span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-coral/15 text-coral">
						<Target className="h-5 w-5" aria-hidden="true" />
					</span>
					<div className="min-w-0">
						<h2 className="font-display text-lg font-bold">
							Palavras que mais escapam
						</h2>
						<p className="text-sm text-muted-foreground">
							As que você mais marcou "Errei". Treinar aqui não muda a data da
							revisão de cada uma.
						</p>
					</div>
				</div>
				{drilling ? (
					<HardCardsDrill cards={cards} onClose={() => setDrilling(false)} />
				) : (
					<>
						<ul className="divide-y divide-border rounded-xl border border-border">
							{cards.map((card) => (
								<li
									key={card.id}
									className="flex items-center justify-between gap-3 px-3 py-2"
								>
									<span className="min-w-0 truncate text-sm">
										<span className="font-semibold">{card.front}</span>
										<span className="text-muted-foreground">
											{" "}
											· {card.back}
										</span>
									</span>
									<span className="shrink-0 text-xs font-semibold tabular-nums text-coral">
										errou {card.lapses}×
									</span>
								</li>
							))}
						</ul>
						<Button
							variant="gamified"
							className="w-full gap-2 font-bold"
							onClick={() => setDrilling(true)}
						>
							<Target className="h-4 w-4" aria-hidden="true" />
							Treinar {cards.length === 1 ? "esta" : `estas ${cards.length}`}{" "}
							agora
						</Button>
					</>
				)}
			</CardContent>
		</Card>
	);
}
