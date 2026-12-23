import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
	buildMonth,
	MONTH_NAMES,
	type MonthDay,
	monthHeadline,
	shiftMonth,
} from "@/lib/monthCalendar";
import { formatMinutes } from "@/lib/studyChart";
import type { StudyLog } from "@/lib/studyTime";
import { cn } from "@/lib/utils";

const WEEKDAYS = ["D", "S", "T", "Q", "Q", "S", "S"];
/** O log guarda ~400 dias: um ano para trás cabe inteiro. */
const MAX_MONTHS_BACK = 12;

function dayLabel(day: MonthDay, month: number) {
	const date = `${day.day} de ${MONTH_NAMES[month]}`;
	if (!day.studied) return `${date}: sem estudo`;
	return `${date}: estudou ${day.minutes < 1 ? "menos de 1" : day.minutes} min`;
}

interface MonthCalendarCardProps {
	log: StudyLog;
	now?: Date;
}

/** Calendário do mês: um quadrado aceso para cada dia com estudo. */
export function MonthCalendarCard({
	log,
	now = new Date(),
}: MonthCalendarCardProps) {
	const [back, setBack] = useState(0);
	const { year, month } = shiftMonth(now.getFullYear(), now.getMonth(), -back);
	const view = buildMonth(log.days, year, month, now);
	const current = back === 0;

	return (
		<Card className="glass-card">
			<CardContent className="p-4 sm:p-5 flex flex-col sm:flex-row gap-5">
				<div className="flex-1 min-w-0 space-y-3">
					<div className="flex items-center justify-between gap-2">
						<h2 className="flex items-center gap-2 font-display text-base font-bold">
							<CalendarDays className="h-5 w-5 text-coral" aria-hidden="true" />
							<span>
								{MONTH_NAMES[month].replace(/^./, (c) => c.toUpperCase())} de{" "}
								{year}
							</span>
						</h2>
						<div className="flex gap-1">
							<Button
								variant="ghost"
								size="icon"
								aria-label="Mês anterior"
								disabled={back >= MAX_MONTHS_BACK}
								onClick={() => setBack((b) => b + 1)}
							>
								<ChevronLeft className="h-4 w-4" aria-hidden="true" />
							</Button>
							<Button
								variant="ghost"
								size="icon"
								aria-label="Próximo mês"
								disabled={current}
								onClick={() => setBack((b) => b - 1)}
							>
								<ChevronRight className="h-4 w-4" aria-hidden="true" />
							</Button>
						</div>
					</div>

					<div aria-live="polite">
						<p className="font-semibold">{monthHeadline(view, current)}</p>
						{view.bestRun > 1 && (
							<p className="text-sm text-muted-foreground">
								Maior sequência no mês: {view.bestRun} dias seguidos
							</p>
						)}
						{view.totalMinutes > 0 && (
							<p className="text-sm text-muted-foreground">
								Tempo de estudo no mês: {formatMinutes(view.totalMinutes)}
							</p>
						)}
					</div>
				</div>

				<div className="grid w-full max-w-xs grid-cols-7 gap-1.5 self-center text-center sm:w-72">
					{WEEKDAYS.map((label, i) => (
						<span
							// biome-ignore lint/suspicious/noArrayIndexKey: rótulos fixos
							key={i}
							aria-hidden="true"
							className="text-[11px] font-semibold text-muted-foreground"
						>
							{label}
						</span>
					))}
					{view.offset > 0 && (
						<span
							aria-hidden="true"
							style={{ gridColumn: `span ${view.offset}` }}
						/>
					)}
					{view.days.map((day) => (
						<span
							key={day.key}
							role="img"
							aria-label={dayLabel(day, month)}
							title={dayLabel(day, month)}
							className={cn(
								"grid aspect-square place-items-center rounded-md border text-xs font-semibold tabular-nums",
								day.studied
									? "border-transparent bg-coral text-white dark:text-ink"
									: "border-border bg-muted/40 text-muted-foreground",
								day.future && "opacity-40",
								day.today &&
									"ring-2 ring-ring ring-offset-1 ring-offset-background",
							)}
						>
							{day.day}
						</span>
					))}
				</div>
			</CardContent>
		</Card>
	);
}
