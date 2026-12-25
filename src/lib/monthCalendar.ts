import { dayKey, type StudyLog } from "./studyTime";

export const MONTH_NAMES = [
	"janeiro",
	"fevereiro",
	"março",
	"abril",
	"maio",
	"junho",
	"julho",
	"agosto",
	"setembro",
	"outubro",
	"novembro",
	"dezembro",
];

export interface MonthDay {
	key: string;
	day: number;
	minutes: number;
	studied: boolean;
	today: boolean;
	future: boolean;
}

export interface MonthView {
	year: number;
	/** 0 = janeiro. */
	month: number;
	/** Dias em branco antes do dia 1 (a semana começa no domingo). */
	offset: number;
	days: MonthDay[];
	studiedDays: number;
	/** Maior sequência de dias seguidos com estudo dentro do mês. */
	bestRun: number;
	totalMinutes: number;
}

function daySeconds(entry: Partial<Record<string, number>> | undefined) {
	return Object.values(entry ?? {}).reduce<number>(
		(sum, value) => sum + (value ?? 0),
		0,
	);
}

/** Calendário de um mês: quais dias tiveram estudo registrado no log. */
export function buildMonth(
	log: StudyLog["days"],
	year: number,
	month: number,
	now: Date = new Date(),
): MonthView {
	const todayKey = dayKey(now);
	const length = new Date(year, month + 1, 0).getDate();
	let run = 0;
	let bestRun = 0;
	let totalMinutes = 0;
	const days = Array.from({ length }, (_, index) => {
		const date = new Date(year, month, index + 1, 12);
		const key = dayKey(date);
		const minutes = Math.round(daySeconds(log[key]) / 60);
		const studied = daySeconds(log[key]) > 0;
		run = studied ? run + 1 : 0;
		bestRun = Math.max(bestRun, run);
		totalMinutes += minutes;
		return {
			key,
			day: index + 1,
			minutes,
			studied,
			today: key === todayKey,
			future: key > todayKey,
		};
	});
	return {
		year,
		month,
		offset: new Date(year, month, 1).getDay(),
		days,
		studiedDays: days.filter((d) => d.studied).length,
		bestRun,
		totalMinutes,
	};
}

/** Mês vizinho, sem passar do mês atual. */
export function shiftMonth(year: number, month: number, delta: number) {
	const date = new Date(year, month + delta, 1);
	return { year: date.getFullYear(), month: date.getMonth() };
}

/** Frase do topo: gentil quando o mês ainda está vazio. */
export function monthHeadline(view: MonthView, current: boolean): string {
	const name = current ? "neste mês" : `em ${MONTH_NAMES[view.month]}`;
	if (view.studiedDays === 0) {
		return current
			? "Nenhum dia ainda neste mês. Um estudo hoje já acende o calendário."
			: `Nenhum dia de estudo registrado em ${MONTH_NAMES[view.month]}.`;
	}
	const days = view.studiedDays === 1 ? "1 dia" : `${view.studiedDays} dias`;
	return `Você estudou ${days} ${name}.`;
}
