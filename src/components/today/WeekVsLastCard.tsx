import { TrendingDown, TrendingUp } from "lucide-react";
import { useMemo, useSyncExternalStore } from "react";
import { getStudyLog, subscribeStudyLog } from "@/lib/studyLogStore";
import { cn } from "@/lib/utils";
import { compareWeeks, weekMessage } from "@/lib/weekCompare";

const DAY_NAMES = [
	"segunda",
	"terça",
	"quarta",
	"quinta",
	"sexta",
	"sábado",
	"domingo",
];

function Bar({
	label,
	minutes,
	days,
	max,
	highlight,
}: {
	label: string;
	minutes: number;
	days: number;
	max: number;
	highlight: boolean;
}) {
	return (
		<div className="space-y-1">
			<div className="flex items-baseline justify-between gap-2 text-sm">
				<span className="font-semibold">{label}</span>
				<span className="tabular-nums text-muted-foreground">
					<span className="font-bold text-foreground">{minutes} min</span> ·{" "}
					{days} {days === 1 ? "dia" : "dias"}
				</span>
			</div>
			<div className="h-2.5 overflow-hidden rounded-full bg-muted">
				<div
					className={cn(
						"h-full rounded-full",
						highlight ? "bg-primary" : "bg-muted-foreground/40",
					)}
					style={{ width: `${max > 0 ? (minutes / max) * 100 : 0}%` }}
				/>
			</div>
		</div>
	);
}

/** Esta semana contra a semana passada até o mesmo dia, para ter quem vencer. */
export function WeekVsLastCard() {
	const log = useSyncExternalStore(subscribeStudyLog, getStudyLog, getStudyLog);
	const week = useMemo(() => compareWeeks(log, new Date()), [log]);
	const ahead = week.thisMin >= week.lastMin;
	const max = Math.max(week.thisMin, week.lastMin);
	const Icon = ahead ? TrendingUp : TrendingDown;

	return (
		<section
			aria-labelledby="week-vs-last"
			className="sn-card-surface space-y-3 rounded-2xl p-5"
		>
			<div className="flex items-baseline justify-between gap-3">
				<h2 id="week-vs-last" className="font-display text-lg font-bold">
					Sua semana
				</h2>
				<span className="text-[13px] text-muted-foreground">
					até {DAY_NAMES[week.elapsed - 1]}
				</span>
			</div>
			<Bar
				label="Esta semana"
				minutes={week.thisMin}
				days={week.thisDays}
				max={max}
				highlight
			/>
			<Bar
				label="Semana passada"
				minutes={week.lastMin}
				days={week.lastDays}
				max={max}
				highlight={false}
			/>
			<p className="flex items-center gap-2 text-sm text-muted-foreground">
				<Icon
					className={cn(
						"h-4 w-4 shrink-0",
						ahead ? "text-primary" : "text-coral",
					)}
					aria-hidden="true"
				/>
				{weekMessage(week)}
			</p>
		</section>
	);
}
