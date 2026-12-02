export type WeekWindow = {
	/** Segunda-feira da semana, no horário local, em ISO curto (YYYY-MM-DD). */
	key: string;
	start: Date;
	end: Date;
};

const pad = (value: number) => String(value).padStart(2, "0");

export function dayKey(date: Date): string {
	return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function parseDayKey(key: string): Date {
	const [year, month, day] = key.split("-").map(Number);
	return new Date(year, (month ?? 1) - 1, day ?? 1);
}

/** Segunda-feira da semana da data, à meia-noite local. */
export function startOfWeek(date: Date): Date {
	const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
	const offset = (start.getDay() + 6) % 7;
	start.setDate(start.getDate() - offset);
	return start;
}

export function weekWindow(date: Date = new Date()): WeekWindow {
	const start = startOfWeek(date);
	const end = new Date(start);
	end.setDate(start.getDate() + 7);
	return { key: dayKey(start), start, end };
}

export function shiftWeekKey(key: string, weeks: number): string {
	const date = parseDayKey(key);
	date.setDate(date.getDate() + weeks * 7);
	return dayKey(date);
}

/** Fração da semana já decorrida, de 0 a 1. */
export function weekProgress(now: Date, window: WeekWindow): number {
	const total = window.end.getTime() - window.start.getTime();
	if (total <= 0) return 1;
	const elapsed = now.getTime() - window.start.getTime();
	return Math.min(1, Math.max(0, elapsed / total));
}

export function timeLeft(now: Date, window: WeekWindow): number {
	return Math.max(0, window.end.getTime() - now.getTime());
}

/** "2d 5h", "5h 12min" ou "12min" — o que importa para o reset da liga. */
export function formatTimeLeft(ms: number): string {
	const minutes = Math.floor(ms / 60_000);
	const days = Math.floor(minutes / 1440);
	const hours = Math.floor((minutes % 1440) / 60);
	const rest = minutes % 60;
	if (days > 0) return `${days}d ${hours}h`;
	if (hours > 0) return `${hours}h ${pad(rest)}min`;
	return `${rest}min`;
}

export function weekLabel(window: WeekWindow): string {
	const format = (date: Date) =>
		date.toLocaleDateString("pt-BR", { day: "2-digit", month: "short" });
	const lastDay = new Date(window.end);
	lastDay.setDate(lastDay.getDate() - 1);
	return `${format(window.start)} – ${format(lastDay)}`;
}
