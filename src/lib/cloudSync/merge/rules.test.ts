import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { BACKUP_EXCLUDED_KEYS } from "@/lib/backup";
import { mergeSnapshots } from "./index";
import { ruleFor } from "./rules";

/** Chaves que não passam pela junção: ficam em sessionStorage ou são da própria sincronização. */
const OUTSIDE = new Set([
	...BACKUP_EXCLUDED_KEYS,
	"pobrelingo_chunk_reload",
	"pobrelingo_sync_receipts",
]);

/** Textos do código que parecem chave do armazenamento do app. */
function storedKeys(dir: string): string[] {
	return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
		const path = join(dir, entry.name);
		if (entry.isDirectory()) return storedKeys(path);
		if (!/\.tsx?$/.test(entry.name) || /\.test\./.test(entry.name)) return [];
		const text = readFileSync(path, "utf8");
		return [
			...text.matchAll(/["'`]((?:pobrelingo_|pl_|daily_)[a-z0-9_]+)/g),
		].map((match) => match[1]);
	});
}

describe("regras de junção", () => {
	it("toda chave gravada pelo app tem uma regra", () => {
		const keys = new Set(storedKeys("src"));
		expect(keys.size).toBeGreaterThan(50);
		const missing = [...keys].filter((k) => !OUTSIDE.has(k) && !ruleFor(k));
		expect(missing).toEqual([]);
	});

	const merge = (key: string, base: unknown, local: unknown, remote: unknown) =>
		JSON.parse(
			mergeSnapshots(
				base === undefined ? null : { [key]: JSON.stringify(base) },
				{ [key]: JSON.stringify(local) },
				{ [key]: JSON.stringify(remote) },
			)?.[key] as string,
		);

	it("conquistas se unem; palavra desmarcada num lado sai", () => {
		expect(merge("pl_achievements", ["a"], ["a", "b"], ["a", "c"])).toEqual([
			"a",
			"b",
			"c",
		]);
		expect(
			merge("pobrelingo_known_words", ["a", "b"], ["b", "c"], ["a", "b", "d"]),
		).toEqual(["b", "c", "d"]);
	});

	it("atividade do dia soma por data", () => {
		const day = (date: string, count: number) => ({ date, count });
		expect(
			merge(
				"pobrelingo_activity_log",
				[day("2026-12-20", 2)],
				[day("2026-12-20", 5)],
				[day("2026-12-20", 3), day("2026-12-21", 1)],
			),
		).toEqual([day("2026-12-20", 6), day("2026-12-21", 1)]);
	});

	it("melhor nota fica: artigo, pronúncia e ditado", () => {
		const read = (score: number) => ({ readAt: "2026-12-20", score, total: 5 });
		expect(
			merge("pobrelingo_articles", {}, { x: read(3) }, { x: read(5) }),
		).toEqual({ x: read(5) });
		expect(
			merge(
				"pobrelingo_pron_best_scores",
				{},
				{ th: 80, ed: 40 },
				{ th: 60, ed: 90 },
			),
		).toEqual({ th: 80, ed: 90 });
		expect(
			merge(
				"pobrelingo_dictation_best",
				null,
				{ accuracy: 80, total: 10 },
				{ accuracy: 90, total: 5 },
			),
		).toEqual({ accuracy: 90, total: 5 });
	});

	it("aviso lido num aparelho fica lido no outro", () => {
		const note = (id: string, read: boolean, createdAt: string) => ({
			id,
			read,
			createdAt,
		});
		expect(
			merge(
				"pobrelingo_notifications",
				[note("a", false, "2026-12-20")],
				[note("a", true, "2026-12-20")],
				[note("b", false, "2026-12-21"), note("a", false, "2026-12-20")],
			),
		).toEqual([note("b", false, "2026-12-21"), note("a", true, "2026-12-20")]);
	});

	it("preferência: vale a daqui, mas aparelho novo adota a da nuvem", () => {
		const key = "pobrelingo_daily_goal_min";
		expect(merge(key, 15, 20, 30)).toBe(20);
		expect(merge(key, undefined, 15, 30)).toBe(30);
	});

	it("nível das lições acompanha o XP somado", () => {
		const data = (xp: number, level: number) => ({
			pobrelingo_total_xp: String(xp),
			pobrelingo_user_level: String(level),
		});
		expect(mergeSnapshots(data(90, 1), data(190, 2), data(210, 3))).toEqual(
			data(310, 4),
		);
	});

	it("missão do dia guarda a data mais recente, sem virar JSON", () => {
		const key = "daily_vr_immersion_claimed";
		expect(
			mergeSnapshots(
				{ [key]: "2026-12-19" },
				{ [key]: "2026-12-20" },
				{ [key]: "2026-12-21" },
			),
		).toEqual({ [key]: "2026-12-21" });
	});

	it("valor corrompido num lado não derruba o outro", () => {
		expect(
			mergeSnapshots({ pl_xp: "1" }, { pl_xp: "abc" }, { pl_xp: "9" }),
		).toEqual({ pl_xp: "9" });
	});
});

describe("ofensiva de dois aparelhos", () => {
	const run = (days: number, day: string) => ({
		pobrelingo_streak: String(days),
		pobrelingo_last_activity_date: JSON.stringify(`${day}T15:00:00.000Z`),
	});

	it.each([
		// base, celular, computador, esperado
		[
			"dias alternados",
			run(5, "2026-12-01"),
			run(8, "2026-12-04"),
			run(1, "2026-12-05"),
			run(9, "2026-12-05"),
		],
		[
			"dias que se completam, sem contar a folga",
			run(5, "2026-12-01"),
			run(6, "2026-12-02"),
			run(7, "2026-12-05"),
			run(8, "2026-12-05"),
		],
		[
			"mesmo dia nos dois",
			run(5, "2026-12-01"),
			run(6, "2026-12-02"),
			run(6, "2026-12-02"),
			run(6, "2026-12-02"),
		],
		[
			"um continuou, o outro viu a quebra",
			run(5, "2026-12-01"),
			run(0, "2026-12-01"),
			run(9, "2026-12-05"),
			run(9, "2026-12-05"),
		],
		[
			"parou de verdade",
			run(5, "2026-12-01"),
			run(6, "2026-12-02"),
			run(1, "2026-12-20"),
			run(1, "2026-12-20"),
		],
	])("%s", (_name, base, phone, pc, expected) => {
		expect(mergeSnapshots(base, phone, pc)).toEqual(expected);
		expect(mergeSnapshots(base, pc, phone)).toEqual(expected);
	});
});
