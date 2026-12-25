import { dayKey, type StudyLog } from "./studyTime";

/**
 * Esta semana contra a semana passada até o mesmo dia: segunda a hoje contra
 * segunda a "hoje" de sete dias atrás. Comparar a semana inteira passada com
 * uma semana pela metade só desanima na segunda-feira.
 */
export interface WeekCompare {
	thisMin: number;
	lastMin: number;
	thisDays: number;
	lastDays: number;
	/** Dias já contados nesta semana (1 = segunda, 7 = domingo). */
	elapsed: number;
}

/** Segunda-feira 0, ..., domingo 6. */
const mondayIndex = (date: Date) => (date.getDay() + 6) % 7;

function dayMinutes(log: StudyLog, date: Date): number {
	const day = log.days[dayKey(date)] ?? {};
	return Object.values(day).reduce((sum, s) => sum + (s ?? 0), 0) / 60;
}

function span(log: StudyLog, start: Date, days: number) {
	let minutes = 0;
	let active = 0;
	for (let i = 0; i < days; i++) {
		const date = new Date(start);
		date.setDate(start.getDate() + i);
		const m = dayMinutes(log, date);
		minutes += m;
		if (m >= 1) active += 1;
	}
	return { minutes: Math.round(minutes), active };
}

export function compareWeeks(log: StudyLog, now: Date): WeekCompare {
	const elapsed = mondayIndex(now) + 1;
	const monday = new Date(now);
	monday.setHours(12, 0, 0, 0);
	monday.setDate(monday.getDate() - (elapsed - 1));
	const lastMonday = new Date(monday);
	lastMonday.setDate(monday.getDate() - 7);
	const current = span(log, monday, elapsed);
	const previous = span(log, lastMonday, elapsed);
	return {
		thisMin: current.minutes,
		lastMin: previous.minutes,
		thisDays: current.active,
		lastDays: previous.active,
		elapsed,
	};
}

/** Uma frase curta: quanto falta para empatar, ou quanto já passou. */
export function weekMessage({ thisMin, lastMin }: WeekCompare): string {
	if (thisMin === 0 && lastMin === 0)
		return "Semana nova. 5 minutos hoje já colocam você na frente.";
	if (lastMin === 0)
		return "A semana passada ficou em branco: você já está na frente.";
	if (thisMin > lastMin)
		return `Você já passou a semana passada: +${thisMin - lastMin} min.`;
	if (thisMin === lastMin)
		return "Empatado com a semana passada. Mais 1 minuto e passa.";
	return `Faltam ${lastMin - thisMin} min para alcançar a semana passada.`;
}
