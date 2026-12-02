import { describe, expect, it } from "vitest";
import { buildGhosts, GHOST_COUNT, ghostXpAt } from "./ghosts";

const base = {
	weekKey: "2026-11-30",
	divisionId: "bronze" as const,
	referenceXp: 300,
};

describe("rivais simulados", () => {
	it("gera sempre os mesmos rivais para a mesma semana e divisão", () => {
		const first = buildGhosts(base);
		const second = buildGhosts(base);
		expect(second).toEqual(first);
		expect(first).toHaveLength(GHOST_COUNT);
	});

	it("muda o grupo na semana seguinte", () => {
		const current = buildGhosts(base);
		const next = buildGhosts({ ...base, weekKey: "2026-12-07" });
		expect(next).not.toEqual(current);
	});

	it("sobe o nível médio conforme a divisão", () => {
		const bronze = buildGhosts(base);
		const diamante = buildGhosts({ ...base, divisionId: "diamante" });
		const average = (list: typeof bronze) =>
			list.reduce((total, ghost) => total + ghost.targetXp, 0) / list.length;
		expect(average(diamante)).toBeGreaterThan(average(bronze) * 2);
	});

	it("calibra pelo XP do aluno, com piso para quem está começando", () => {
		const beginner = buildGhosts({ ...base, referenceXp: 0 });
		const veteran = buildGhosts({ ...base, referenceXp: 2000 });
		const average = (list: typeof beginner) =>
			list.reduce((total, ghost) => total + ghost.targetXp, 0) / list.length;
		expect(average(beginner)).toBeGreaterThan(0);
		expect(average(veteran)).toBeGreaterThan(average(beginner) * 5);
	});

	it("deixa 9 rivais diferentes e todos com alvo positivo", () => {
		const ghosts = buildGhosts(base);
		expect(new Set(ghosts.map((ghost) => ghost.name)).size).toBe(GHOST_COUNT);
		expect(ghosts.every((ghost) => ghost.targetXp > 0)).toBe(true);
	});

	it("cresce durante a semana e para no alvo", () => {
		const [ghost] = buildGhosts(base);
		const start = ghostXpAt(ghost, 0);
		const middle = ghostXpAt(ghost, 0.5);
		const end = ghostXpAt(ghost, 1);
		expect(start).toBe(0);
		expect(middle).toBeGreaterThan(start);
		expect(end).toBe(ghost.targetXp);
		expect(ghostXpAt(ghost, 2)).toBe(ghost.targetXp);
	});
});
