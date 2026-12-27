import { capCards } from "@/lib/srsCap";
import { parseCards } from "@/lib/srsValidation";
import { isRecord } from "@/lib/storageGuards";
import { counters, greater, items, type Merge, textSet } from "./primitives";

export const field =
	(name: string) =>
	(value: unknown): string =>
		isRecord(value) ? String(value[name] ?? "") : "";
export const amount =
	(name: string) =>
	(value: unknown): number =>
		isRecord(value) && typeof value[name] === "number" ? value[name] : 0;
export const size =
	(name: string) =>
	(value: unknown): number => {
		const inner = isRecord(value) ? value[name] : null;
		return Array.isArray(inner) || typeof inner === "string" ? inner.length : 0;
	};
export const newestFirst =
	(date: string, max: number) => (all: { [k: string]: unknown }[]) =>
		[...all]
			.sort((a, b) => field(date)(b).localeCompare(field(date)(a)))
			.slice(0, max);
/** Dia AAAA-MM-DD ou data ISO: o texto maior é o mais recente. */
export const latest = greater((value) => String(value ?? ""));

export const cards = items({
	id: field("id"),
	parse: (value) => JSON.parse(JSON.stringify(parseCards(value))),
	merge: greater(field("lastReviewedAt"), amount("repetitions")),
	finish: (all) => capCards(parseCards(all)) as unknown as typeof all,
});

export const activityLog: Merge = (base, local, remote) => {
	const byDay = (value: unknown) =>
		Object.fromEntries(
			(Array.isArray(value) ? value : [])
				.filter(isRecord)
				.map((entry) => [entry.date, entry.count]),
		);
	const known = base === undefined ? undefined : byDay(base);
	const days = counters(known, byDay(local), byDay(remote));
	return Object.entries(days as Record<string, number>)
		.sort(([a], [b]) => a.localeCompare(b))
		.map(([date, count]) => ({ date, count }));
};

export const wordWheel: Merge = (base, local, remote) => {
	const level = amount("level");
	if (level(local) !== level(remote))
		return greater(level)(base, local, remote);
	const l = local as Record<string, unknown>;
	const r = remote as Record<string, unknown>;
	return {
		...l,
		found: textSet()(undefined, l.found, r.found),
		bonus: textSet()(undefined, l.bonus, r.bonus),
		hintsUsed: Math.max(amount("hintsUsed")(l), amount("hintsUsed")(r)),
	};
};
