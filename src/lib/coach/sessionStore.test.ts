import { beforeEach, describe, expect, it } from "vitest";
import { analyzeSession } from "./analyze";
import { getCoachScenario } from "./scenarios";
import {
	getSession,
	loadSessions,
	markCardsSaved,
	newSessionId,
	saveSession,
} from "./sessionStore";
import type { CoachSession, CoachTurn } from "./types";

const scenario = getCoachScenario("cafe-order");
const turns: CoachTurn[] = [
	{ role: "assistant", content: scenario.openingEn },
	{ role: "user", content: "Could I have a latte, please? I have 30 years." },
];

function makeSession(id: string): CoachSession {
	return {
		id,
		scenarioId: scenario.id,
		level: scenario.level,
		startedAt: "2026-12-01T10:00:00.000Z",
		endedAt: "2026-12-01T10:07:00.000Z",
		turns,
		report: analyzeSession(turns, scenario),
		savedCardIds: [],
	};
}

describe("histórico de aulas", () => {
	beforeEach(() => {
		window.localStorage.clear();
	});

	it("salva e lê a mesma sessão", () => {
		const session = makeSession(newSessionId());
		saveSession(session);
		expect(getSession(session.id)?.report.overall).toBe(session.report.overall);
		expect(loadSessions()).toHaveLength(1);
	});

	it("guarda a mais nova primeiro e não duplica", () => {
		const first = makeSession("a");
		const second = makeSession("b");
		saveSession(first);
		saveSession(second);
		saveSession(first);
		expect(loadSessions().map((session) => session.id)).toEqual(["a", "b"]);
	});

	it("limita o histórico a 40 aulas", () => {
		for (let i = 0; i < 45; i++) saveSession(makeSession(`s-${i}`));
		const sessions = loadSessions();
		expect(sessions).toHaveLength(40);
		expect(sessions[0].id).toBe("s-44");
	});

	it("ignora lixo salvo por outra versão", () => {
		window.localStorage.setItem(
			"pobrelingo_coach_sessions",
			JSON.stringify([{ id: 1 }, null, "x"]),
		);
		expect(loadSessions()).toEqual([]);
	});

	it("marca cards guardados sem perder os anteriores", () => {
		const session = makeSession("cards");
		saveSession(session);
		markCardsSaved("cards", ["one"]);
		markCardsSaved("cards", ["two", "one"]);
		expect(getSession("cards")?.savedCardIds).toEqual(["one", "two"]);
	});

	it("gera ids únicos", () => {
		const ids = new Set(Array.from({ length: 20 }, () => newSessionId()));
		expect(ids.size).toBe(20);
	});
});
