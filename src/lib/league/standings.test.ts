import { describe, expect, it } from "vitest";
import { buildStandings } from "./standings";

const base = {
	weekKey: "2026-11-30",
	divisionId: "bronze" as const,
	referenceXp: 400,
	progress: 0.5,
};

describe("classificação da liga", () => {
	it("coloca o aluno entre os rivais pela XP", () => {
		const low = buildStandings({ ...base, userXp: 0 });
		const high = buildStandings({ ...base, userXp: 10_000 });
		expect(low.rank).toBeGreaterThan(high.rank);
		expect(high.rank).toBe(1);
		expect(high.zone).toBe("promotion");
	});

	it("marca zona de rebaixamento para quem não pontua em divisão com queda", () => {
		const snapshot = buildStandings({
			...base,
			divisionId: "prata",
			userXp: 0,
		});
		expect(snapshot.rank).toBe(10);
		expect(snapshot.zone).toBe("demotion");
		expect(snapshot.demotionCount).toBe(2);
	});

	it("bronze não rebaixa ninguém", () => {
		const snapshot = buildStandings({ ...base, userXp: 0 });
		expect(snapshot.zone).not.toBe("demotion");
		expect(snapshot.demotionCount).toBe(0);
	});

	it("mostra o rival imediatamente acima", () => {
		const snapshot = buildStandings({ ...base, userXp: 0 });
		expect(snapshot.nextRival).not.toBeNull();
		expect(snapshot.nextRival?.isUser).toBe(false);
		expect(snapshot.nextRival?.xp).toBeGreaterThanOrEqual(snapshot.user.xp);
	});

	it("em empate, o aluno aparece na frente", () => {
		const snapshot = buildStandings({ ...base, progress: 0, userXp: 0 });
		expect(snapshot.rows[0].isUser).toBe(true);
		expect(snapshot.rows.every((row) => row.xp === 0)).toBe(true);
	});

	it("o primeiro lugar não tem rival acima", () => {
		const snapshot = buildStandings({ ...base, userXp: 50_000 });
		expect(snapshot.nextRival).toBeNull();
	});

	it("soma sempre 10 participantes", () => {
		const snapshot = buildStandings({ ...base, userXp: 120 });
		expect(snapshot.total).toBe(10);
		expect(snapshot.rows).toHaveLength(10);
	});
});
