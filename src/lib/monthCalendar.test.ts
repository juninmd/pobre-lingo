import { describe, expect, it } from "vitest";
import { buildMonth, monthHeadline, shiftMonth } from "./monthCalendar";

const now = new Date(2026, 11, 23, 15);

describe("buildMonth", () => {
	it("conta dias com estudo e a maior sequência dentro do mês", () => {
		const view = buildMonth(
			{
				"2026-12-01": { study: 120 },
				"2026-12-02": { reading: 30, listening: 60 },
				"2026-12-03": { speaking: 600 },
				"2026-12-10": { writing: 90 },
				"2026-11-30": { study: 600 },
			},
			2026,
			11,
			now,
		);
		expect(view.days).toHaveLength(31);
		expect(view.studiedDays).toBe(4);
		expect(view.bestRun).toBe(3);
		expect(view.totalMinutes).toBe(2 + 2 + 10 + 2);
	});

	it("posiciona o dia 1 no dia da semana certo e marca hoje e o futuro", () => {
		const view = buildMonth({}, 2026, 11, now);
		// 1º de dezembro de 2026 é uma terça-feira.
		expect(view.offset).toBe(2);
		expect(view.days[22].today).toBe(true);
		expect(view.days[23].future).toBe(true);
		expect(view.days[21].future).toBe(false);
	});

	it("ignora dias com zero segundos", () => {
		const view = buildMonth({ "2026-12-05": { study: 0 } }, 2026, 11, now);
		expect(view.studiedDays).toBe(0);
		expect(view.bestRun).toBe(0);
	});

	it("lida com fevereiro de ano bissexto", () => {
		expect(buildMonth({}, 2028, 1, now).days).toHaveLength(29);
	});
});

describe("shiftMonth", () => {
	it("atravessa a virada do ano", () => {
		expect(shiftMonth(2026, 0, -1)).toEqual({ year: 2025, month: 11 });
		expect(shiftMonth(2026, 11, 1)).toEqual({ year: 2027, month: 0 });
	});
});

describe("monthHeadline", () => {
	it("fala do mês atual e de meses passados", () => {
		const one = buildMonth({ "2026-12-01": { study: 60 } }, 2026, 11, now);
		expect(monthHeadline(one, true)).toBe("Você estudou 1 dia neste mês.");
		const past = buildMonth(
			{ "2026-11-01": { study: 60 }, "2026-11-02": { study: 60 } },
			2026,
			10,
			now,
		);
		expect(monthHeadline(past, false)).toBe("Você estudou 2 dias em novembro.");
	});

	it("convida a começar quando o mês está vazio", () => {
		const empty = buildMonth({}, 2026, 11, now);
		expect(monthHeadline(empty, true)).toMatch(/acende o calendário/);
	});
});
