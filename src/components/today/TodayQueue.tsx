import { ChevronRight, Shuffle } from "lucide-react";
import { type CSSProperties, useMemo } from "react";
import { Link } from "react-router-dom";
import { reviewItem, todayCatalog } from "@/components/today/todayCatalog";
import { useSrs } from "@/hooks/useSrs";
import { hardCards } from "@/lib/hardCards";
import { localDayNumber } from "@/lib/localDay";
import { pickToday } from "@/lib/today/dailyPicks";
import { cn } from "@/lib/utils";

/**
 * Uma lista só para o dia: a revisão vencida primeiro e três ou quatro
 * atividades que mudam a cada dia, no lugar do "Plano do dia" e da "Fila do
 * dia" que repetiam os mesmos convites.
 */
export function TodayQueue() {
	const { cards, dueCards } = useSrs();
	const due = dueCards.length;
	const hard = hardCards(cards).length;
	const items = useMemo(() => {
		const day = localDayNumber();
		return pickToday(reviewItem(due, hard), todayCatalog(day), day);
	}, [due, hard]);

	return (
		<section aria-labelledby="today-queue" className="space-y-3">
			<div className="flex items-baseline justify-between gap-3">
				<h2 id="today-queue" className="font-display text-lg font-bold">
					Para hoje
				</h2>
				<span className="flex items-center gap-1 text-[13px] text-muted-foreground">
					<Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
					Muda todo dia
				</span>
			</div>
			<ol className="space-y-2">
				{items.map((item, i) => (
					<li
						key={item.href}
						className="reveal"
						style={{ "--i": i } as CSSProperties}
					>
						<Link
							to={item.href}
							className="group flex items-center gap-3 rounded-2xl border border-border bg-card p-3 transition-colors hover:border-primary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
						>
							<span
								className={cn(
									"grid h-11 w-11 shrink-0 place-items-center rounded-xl",
									item.tone,
								)}
								aria-hidden="true"
							>
								<item.icon className="h-5 w-5" />
							</span>
							<span className="min-w-0 flex-1">
								<span className="block font-semibold">{item.title}</span>
								<span className="block truncate text-sm text-muted-foreground">
									{item.detail}
								</span>
							</span>
							<ChevronRight
								className="h-5 w-5 text-muted-foreground transition-transform group-hover:translate-x-1"
								aria-hidden="true"
							/>
						</Link>
					</li>
				))}
			</ol>
		</section>
	);
}
