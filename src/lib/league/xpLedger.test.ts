import { beforeEach, describe, expect, it } from "vitest";
import { shiftWeekKey, weekWindow } from "./week";
import { addWeeklyXp, readLedger, weeklyXpAt } from "./xpLedger";

const week1 = new Date(2026, 10, 30, 9);
const week2 = new Date(2026, 11, 7, 9);

describe("XP da semana", () => {
	beforeEach(() => window.localStorage.clear());

	it("soma o XP do app na semana corrente", () => {
		addWeeklyXp(10, week1);
		addWeeklyXp(5, week1);
		expect(weeklyXpAt(weekWindow(week1).key)).toBe(15);
	});

	it("separa semanas diferentes", () => {
		addWeeklyXp(10, week1);
		addWeeklyXp(7, week2);
		expect(weeklyXpAt(weekWindow(week1).key)).toBe(10);
		expect(weeklyXpAt(weekWindow(week2).key)).toBe(7);
	});

	it("ignora zero e valor negativo", () => {
		addWeeklyXp(0, week1);
		addWeeklyXp(-50, week1);
		expect(weeklyXpAt(weekWindow(week1).key)).toBe(0);
	});

	it("arredonda XP fracionado", () => {
		addWeeklyXp(2.6, week1);
		expect(weeklyXpAt(weekWindow(week1).key)).toBe(3);
	});

	it("descarta semanas antigas para não crescer sem limite", () => {
		addWeeklyXp(10, week1);
		const oldKey = weekWindow(week1).key;
		addWeeklyXp(10, new Date(2027, 6, 1));
		expect(readLedger()[oldKey]).toBeUndefined();
	});

	it("ignora lixo salvo no lugar do livro-caixa", () => {
		window.localStorage.setItem(
			"pobrelingo_league_xp",
			JSON.stringify({ "2026-11-30": "muito", x: 3 }),
		);
		expect(readLedger()).toEqual({});
		addWeeklyXp(4, week1);
		expect(weeklyXpAt(weekWindow(week1).key)).toBe(4);
	});

	it("mantém a chave estável ao avançar uma semana", () => {
		expect(shiftWeekKey(weekWindow(week1).key, 1)).toBe(weekWindow(week2).key);
	});
});
