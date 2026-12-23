import { describe, expect, it } from "vitest";
import { emptyStudyLog, type StudyLog } from "./studyTime";
import { compareWeeks, weekMessage } from "./weekCompare";

const log = (days: Record<string, number>): StudyLog => ({
	...emptyStudyLog(),
	days: Object.fromEntries(
		Object.entries(days).map(([key, minutes]) => [
			key,
			{ study: minutes * 60 },
		]),
	),
});

// Quarta-feira, 23 de dezembro de 2026, à noite.
const WEDNESDAY = new Date(2026, 11, 23, 21, 0);

describe("compareWeeks", () => {
	it("compares Monday-to-today with the same days of last week only", () => {
		const week = compareWeeks(
			log({
				"2026-12-21": 10, // segunda desta semana
				"2026-12-23": 5, // hoje
				"2026-12-14": 20, // segunda passada
				"2026-12-16": 4, // quarta passada
				"2026-12-17": 60, // quinta passada: fora da comparação
				"2026-12-20": 30, // domingo passado: fora das duas
			}),
			WEDNESDAY,
		);
		expect(week).toEqual({
			thisMin: 15,
			lastMin: 24,
			thisDays: 2,
			lastDays: 2,
			elapsed: 3,
		});
	});

	it("on Sunday counts both full weeks", () => {
		const sunday = new Date(2026, 11, 27, 9, 0);
		const week = compareWeeks(
			log({ "2026-12-27": 7, "2026-12-20": 3 }),
			sunday,
		);
		expect(week.elapsed).toBe(7);
		expect(week.thisMin).toBe(7);
		expect(week.lastMin).toBe(3);
	});

	it("does not count a day with less than a minute as studied", () => {
		const tiny: StudyLog = {
			...emptyStudyLog(),
			days: { "2026-12-22": { reading: 20 } },
		};
		expect(compareWeeks(tiny, WEDNESDAY).thisDays).toBe(0);
	});
});

describe("weekMessage", () => {
	const base = { thisDays: 0, lastDays: 0, elapsed: 3 };
	it("says how far ahead or behind", () => {
		expect(weekMessage({ ...base, thisMin: 0, lastMin: 0 })).toMatch(
			/Semana nova/,
		);
		expect(weekMessage({ ...base, thisMin: 8, lastMin: 0 })).toMatch(
			/na frente/,
		);
		expect(weekMessage({ ...base, thisMin: 30, lastMin: 20 })).toBe(
			"Você já passou a semana passada: +10 min.",
		);
		expect(weekMessage({ ...base, thisMin: 20, lastMin: 20 })).toMatch(
			/Empatado/,
		);
		expect(weekMessage({ ...base, thisMin: 15, lastMin: 24 })).toBe(
			"Faltam 9 min para alcançar a semana passada.",
		);
	});
});
