// @vitest-environment node
import { describe, expect, it } from "vitest";
import { isValidItem, parseSince } from "./content.mjs";
import { createContentStore } from "./contentStore.mjs";

const item = {
	id: "idiom-break-the-ice",
	kind: "idiom",
	level: "B1",
	title: "  break the ice  ",
	body: { pt: "quebrar o gelo", examples: ["  He told a joke.  "] },
};

function fakePool(handler) {
	const calls = [];
	const releases = [];
	let connects = 0;
	const run = async (connection, sql, params) => {
		calls.push({ connection, sql, params });
		return handler?.(sql, params) ?? { rows: [] };
	};
	return {
		calls,
		releases,
		get connects() {
			return connects;
		},
		query: async (sql, params) => run("pool", sql, params),
		connect: async () => {
			const connection = ++connects;
			return {
				query: async (sql, params) => run(connection, sql, params),
				release: () => {
					releases.push(connection);
				},
			};
		},
	};
}

describe("validação do pacote", () => {
	it("aceita item completo", () => {
		expect(isValidItem(item)).toBe(true);
	});

	it("recusa id, tipo, nível e corpo fora do contrato", () => {
		expect(isValidItem({ ...item, id: "ID COM ESPAÇO" })).toBe(false);
		expect(isValidItem({ ...item, kind: "hack" })).toBe(false);
		expect(isValidItem({ ...item, level: "Z9" })).toBe(false);
		expect(isValidItem({ ...item, body: { pt: "" } })).toBe(false);
		expect(isValidItem({ ...item, body: { pt: "ok", examples: [""] } })).toBe(
			false,
		);
	});

	it("interpreta a versão pedida", () => {
		expect(parseSince(undefined)).toBe(0);
		expect(parseSince("12")).toBe(12);
		expect(parseSince("abc")).toBeNull();
		expect(parseSince("999999999")).toBeNull();
	});

	it("recusa ids maliciosos (SQL injection, XSS)", () => {
		const payloads = [
			"id; DROP TABLE content_items; --",
			"<script>alert('xss')</script>",
			"../etc/passwd",
			"id' OR '1'='1",
			"SELECT * FROM content_items",
			"<img src=x onerror=alert(1)>",
		];
		for (const payload of payloads) {
			expect(isValidItem({ ...item, id: payload })).toBe(false);
		}
	});

	it("recusa títulos com XSS ou excessivamente longos", () => {
		const xssTitles = [
			"<script>alert(1)</script>",
			"javascript:alert(1)",
			"<img onerror=alert(1) src=x>",
		];
		for (const title of xssTitles) {
			// Títulos com XSS ainda são strings válidas, mas excedem o limite ou não passam no trim
			expect(isValidItem({ ...item, title: title })).toBe(false);
		}
		expect(isValidItem({ ...item, title: "a".repeat(121) })).toBe(false);
	});

	it("recusa corpos com valores fora do contrato", () => {
		expect(
			isValidItem({
				...item,
				body: { pt: "ok", en: "ok", examples: ["a".repeat(301)] },
			}),
		).toBe(false);
		expect(
			isValidItem({
				...item,
				body: { pt: "ok", en: ["array"] },
			}),
		).toBe(false);
		expect(isValidItem({ ...item, body: null })).toBe(false);
		expect(isValidItem({ ...item, body: { pt: "", en: "" } })).toBe(false);
	});
});

describe("content store", () => {
	it("cria a tabela e o índice na inicialização", async () => {
		const pool = fakePool();
		const store = await createContentStore(null, { pool });
		await store.init();
		expect(pool.calls).toHaveLength(2);
		expect(pool.calls[0].sql).toContain(
			"CREATE TABLE IF NOT EXISTS content_items",
		);
		expect(pool.calls[1].sql).toContain("content_items_version_idx");
	});

	it("lê a versão máxima como número", async () => {
		const pool = fakePool(() => ({ rows: [{ version: "9" }] }));
		const store = await createContentStore(null, { pool });
		expect(await store.version()).toBe(9);
	});

	it("busca só itens acima da versão, com limite parametrizado", async () => {
		const pool = fakePool(() => ({
			rows: [
				{
					id: item.id,
					kind: item.kind,
					level: item.level,
					title: "break the ice",
					body: item.body,
				},
			],
		}));
		const store = await createContentStore(null, { pool });
		const rows = await store.listSince(4);
		expect(rows).toEqual([
			{
				id: item.id,
				kind: item.kind,
				level: item.level,
				title: "break the ice",
				body: item.body,
			},
		]);
		expect(pool.calls[0].sql).toContain("version > $1");
		expect(pool.calls[0].params).toEqual([4, 500]);
	});

	it("grava com placeholders e normaliza o texto", async () => {
		const pool = fakePool();
		const store = await createContentStore(null, { pool });
		await store.upsertMany([item], 3);
		const insert = pool.calls.find((call) => call.sql.includes("INSERT INTO"));
		expect(insert?.sql).toContain("$1");
		expect(insert?.params[3]).toBe("break the ice");
		expect(insert?.params[4]).toBe(
			JSON.stringify({ pt: "quebrar o gelo", examples: ["He told a joke."] }),
		);
		expect(insert?.params[5]).toBe(3);
		expect(pool.calls.at(-1).sql).toBe("COMMIT");
	});

	it("faz rollback quando um item falha", async () => {
		const pool = fakePool((sql) => {
			if (sql.startsWith("INSERT")) throw new Error("boom");
			return { rows: [] };
		});
		const store = await createContentStore(null, { pool });
		await expect(store.upsertMany([item], 2)).rejects.toThrow("boom");
		expect(pool.calls.map((call) => call.sql)).toEqual([
			"BEGIN",
			expect.stringContaining("INSERT INTO"),
			"ROLLBACK",
		]);
	});

	it("roda BEGIN, INSERT e COMMIT na mesma conexão e libera no fim", async () => {
		const pool = fakePool();
		const store = await createContentStore(null, { pool });
		await store.upsertMany(
			[item, { ...item, id: "idiom-hit-the-books", title: "hit the books" }],
			7,
		);
		expect(pool.connects).toBe(1);
		expect(pool.releases).toEqual([1]);
		const transaction = pool.calls.filter(
			(call) =>
				call.sql === "BEGIN" ||
				call.sql === "COMMIT" ||
				call.sql.startsWith("INSERT INTO"),
		);
		expect(transaction.map((call) => call.sql.slice(0, 6))).toEqual([
			"BEGIN",
			"INSERT",
			"INSERT",
			"COMMIT",
		]);
		expect(new Set(transaction.map((call) => call.connection))).toEqual(
			new Set([1]),
		);
	});

	it("faz rollback na mesma conexão quando o segundo item falha", async () => {
		let inserts = 0;
		const pool = fakePool((sql) => {
			if (sql.startsWith("INSERT") && ++inserts === 2) {
				throw new Error("boom");
			}
			return { rows: [] };
		});
		const store = await createContentStore(null, { pool });
		await expect(
			store.upsertMany(
				[item, { ...item, id: "idiom-hit-the-books", title: "hit the books" }],
				2,
			),
		).rejects.toThrow("boom");
		expect(pool.calls.map((call) => call.sql.slice(0, 6))).toEqual([
			"BEGIN",
			"INSERT",
			"INSERT",
			"ROLLBA",
		]);
		expect(new Set(pool.calls.map((call) => call.connection))).toEqual(
			new Set([1]),
		);
		expect(pool.releases).toEqual([1]);
	});
});
