import { differenceInCalendarDays, parseISO } from "date-fns";
import { isNonNegativeNumber } from "@/lib/storageGuards";
import { GRACE_DAYS, LAST_ACTIVITY_KEY, STREAK_KEY } from "@/lib/streak";

type Run = { days: number; last: string };

function readRun(data: Record<string, string>): Run | null {
	try {
		const last: unknown = JSON.parse(data[LAST_ACTIVITY_KEY] ?? "null");
		const days: unknown = JSON.parse(data[STREAK_KEY] ?? "0");
		if (typeof last !== "string" || !isNonNegativeNumber(days)) return null;
		return Number.isNaN(parseISO(last).getTime()) ? null : { days, last };
	} catch {
		return null;
	}
}

const samePair = (a: Record<string, string>, b: Record<string, string>) =>
	a[STREAK_KEY] === b[STREAK_KEY] &&
	a[LAST_ACTIVITY_KEY] === b[LAST_ACTIVITY_KEY];

/** Se os dois continuaram a mesma ofensiva, no máximo os dias novos de cada um se somam. */
function mostPossible(
	base: Record<string, string> | null,
	a: Run,
	b: Run,
): number {
	const start = base && readRun(base);
	if (!start || a.days < start.days || b.days < start.days) {
		return Number.POSITIVE_INFINITY;
	}
	return a.days + b.days - start.days;
}

/**
 * Ofensiva de dois aparelhos. Estudar seg-qui no celular e sexta no computador
 * dá cinco dias seguidos, mas o computador sozinho acha que recomeçou em 1:
 * quando um período encosta no outro (com a folga do app), eles se somam.
 * Os dois campos só valem juntos, por isso ficam fora da regra por chave.
 */
export function mergeStreak(
	base: Record<string, string> | null,
	local: Record<string, string>,
	remote: Record<string, string>,
): Record<string, string> {
	// Só um lado mudou: a junção por chave já escolheu o par inteiro dele.
	if (samePair(local, remote)) return {};
	if (base && (samePair(local, base) || samePair(remote, base))) return {};
	const a = readRun(local);
	const b = readRun(remote);
	if (!a || !b) {
		const only = a ?? b;
		return only ? write(only) : {};
	}
	const [early, late] = a.last <= b.last ? [a, b] : [b, a];
	const apart = differenceInCalendarDays(
		parseISO(late.last),
		parseISO(early.last),
	);
	const joined = apart - late.days <= GRACE_DAYS;
	const union = Math.max(late.days, early.days + Math.min(late.days, apart));
	const days = joined ? Math.min(union, mostPossible(base, a, b)) : late.days;
	return write({ days, last: late.last });
}

const write = ({ days, last }: Run) => ({
	[STREAK_KEY]: JSON.stringify(days),
	[LAST_ACTIVITY_KEY]: JSON.stringify(last),
});
