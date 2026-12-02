import { beforeEach, describe, expect, it } from "vitest";
import {
	createLeagueState,
	finalizeLeagueState,
	loadLeagueState,
	openLeagueState,
	saveLeagueState,
} from "./state";
import { weekWindow } from "./week";
import { addWeeklyXp } from "./xpLedger";

const week1 = new Date(2026, 10, 30, 10);
const week2 = new Date(2026, 11, 7, 10);
const week3 = new Date(2026, 11, 14, 10);
const key = (date: Date) => weekWindow(date).key;

describe("estado da liga", () => {
	beforeEach(() => window.localStorage.clear());

	it("começa no bronze, na semana atual", () => {
		const state = createLeagueState(week1);
		expect(state.divisionId).toBe("bronze");
		expect(state.weekKey).toBe("2026-11-30");
		expect(state.history).toEqual([]);
	});

	it("promove quem terminou na zona de cima", () => {
		addWeeklyXp(20_000, week1);
		const state = { ...createLeagueState(week1) };
		const next = finalizeLeagueState(state, week2);
		expect(next.divisionId).toBe("prata");
		expect(next.history[0]).toMatchObject({
			weekKey: key(week1),
			rank: 1,
			promoted: true,
			demoted: false,
		});
		expect(next.weekKey).toBe(key(week2));
	});

	it("rebaixa quem terminou no fundo de uma divisão com queda", () => {
		saveLeagueState({
			divisionId: "prata",
			weekKey: key(week1),
			history: [],
		});
		addWeeklyXp(1, week1);
		const next = finalizeLeagueState(loadLeagueState(week1), week2);
		expect(next.divisionId).toBe("bronze");
		expect(next.history[0].demoted).toBe(true);
		expect(next.history[0].rank).toBe(10);
	});

	it("não mexe na divisão de quem ficou fora a semana inteira", () => {
		const next = finalizeLeagueState(createLeagueState(week1), week2);
		expect(next.divisionId).toBe("bronze");
		expect(next.history).toEqual([]);
		expect(next.weekKey).toBe(key(week2));
	});

	it("fecha várias semanas pendentes de uma vez", () => {
		addWeeklyXp(20_000, week1);
		const next = finalizeLeagueState(createLeagueState(week1), week3);
		expect(next.weekKey).toBe(key(week3));
		expect(next.history).toHaveLength(1);
	});

	it("grava o fechamento ao abrir a liga", () => {
		addWeeklyXp(20_000, week1);
		saveLeagueState(createLeagueState(week1));
		const opened = openLeagueState(week2);
		expect(opened.weekKey).toBe(key(week2));
		expect(loadLeagueState(week2).weekKey).toBe(key(week2));
		expect(loadLeagueState(week2).divisionId).toBe("prata");
	});

	it("ignora estado inválido salvo por outra versão", () => {
		window.localStorage.setItem(
			"pobrelingo_league_state",
			JSON.stringify({ divisionId: "platina", weekKey: 42, history: "x" }),
		);
		expect(loadLeagueState(week1).divisionId).toBe("bronze");
	});

	it("não repete histórico além do limite", () => {
		let state = createLeagueState(week1);
		for (let week = 0; week < 20; week++) {
			const date = new Date(2026, 10, 30 + week * 7, 10);
			addWeeklyXp(20_000, date);
			state = finalizeLeagueState(
				state,
				new Date(2026, 10, 30 + (week + 1) * 7, 10),
			);
		}
		expect(state.history.length).toBeLessThanOrEqual(12);
	});
});
