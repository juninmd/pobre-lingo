import { useSyncExternalStore } from "react";
import { getStudyLog, subscribeStudyLog } from "@/lib/studyLogStore";
import { dayKey } from "@/lib/studyTime";
import { cn } from "@/lib/utils";

const WEEKDAY = ["D", "S", "T", "Q", "Q", "S", "S"];

/** Últimos sete dias, de hoje para trás: aceso onde houve estudo registrado. */
export function lastSevenDays(
	days: Record<string, Partial<Record<string, number>>>,
	now: Date = new Date(),
) {
	return Array.from({ length: 7 }, (_, i) => {
		const date = new Date(
			now.getFullYear(),
			now.getMonth(),
			now.getDate() - (6 - i),
		);
		const seconds = Object.values(days[dayKey(date)] ?? {}).reduce<number>(
			(total, value) => total + (value ?? 0),
			0,
		);
		return {
			key: dayKey(date),
			label: WEEKDAY[date.getDay()],
			studied: seconds > 0,
			today: i === 6,
		};
	});
}

export function WeekStrip() {
	const log = useSyncExternalStore(subscribeStudyLog, getStudyLog, getStudyLog);
	const week = lastSevenDays(log.days);
	const studied = week.filter((d) => d.studied).length;

	return (
		<ol
			className="flex justify-between gap-1"
			aria-label={`Estudou em ${studied} dos últimos 7 dias`}
		>
			{week.map((day) => (
				<li
					key={day.key}
					className="flex flex-col items-center gap-1 text-[11px] font-semibold text-muted-foreground"
				>
					<span
						className={cn(
							"grid h-7 w-7 place-items-center rounded-full border text-xs",
							day.studied
								? "border-transparent bg-coral text-white dark:text-ink"
								: "border-border bg-muted/40",
							day.today &&
								"ring-2 ring-ring ring-offset-1 ring-offset-background",
						)}
						aria-hidden="true"
					>
						{day.studied ? "✓" : ""}
					</span>
					<span aria-hidden="true">{day.label}</span>
				</li>
			))}
		</ol>
	);
}
