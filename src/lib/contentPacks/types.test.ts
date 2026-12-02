import { describe, expect, it } from "vitest";
import { STARTER_PACK } from "./starter";
import { CONTENT_KINDS, isContentItem, parsePack } from "./types";

describe("pacote inicial", () => {
	it("tem dicas suficientes e ids únicos", () => {
		expect(STARTER_PACK.items.length).toBeGreaterThanOrEqual(25);
		const ids = STARTER_PACK.items.map((item) => item.id);
		expect(new Set(ids).size).toBe(ids.length);
	});

	it("cobre todos os tipos e vários níveis", () => {
		const kinds = new Set(STARTER_PACK.items.map((item) => item.kind));
		for (const kind of CONTENT_KINDS) expect(kinds.has(kind)).toBe(true);
		const levels = new Set(STARTER_PACK.items.map((item) => item.level));
		expect(levels.size).toBeGreaterThanOrEqual(4);
	});

	it("todo item tem explicação em pt-BR e frase em inglês", () => {
		for (const item of STARTER_PACK.items) {
			expect(item.body.pt.length).toBeGreaterThan(10);
			expect(item.body.pt.length).toBeLessThan(300);
			expect(item.body.examples?.length).toBeGreaterThan(0);
		}
	});
});

describe("validação de conteúdo", () => {
	const base = {
		id: "idiom-test",
		kind: "idiom",
		level: "B1",
		title: "test",
		body: { pt: "explicação" },
	};

	it("aceita item mínimo", () => {
		expect(isContentItem(base)).toBe(true);
	});

	it("recusa campos fora do contrato", () => {
		expect(isContentItem({ ...base, id: "com espaço" })).toBe(false);
		expect(isContentItem({ ...base, kind: "outro" })).toBe(false);
		expect(isContentItem({ ...base, level: "D1" })).toBe(false);
		expect(isContentItem({ ...base, body: {} })).toBe(false);
		expect(isContentItem({ ...base, body: { pt: "x", examples: [""] } })).toBe(
			false,
		);
	});

	it("descarta item inválido do pacote sem derrubar o resto", () => {
		const pack = parsePack({
			version: 2,
			items: [base, { ...base, id: "ok-2" }, { id: "ruim" }],
		});
		expect(pack?.items).toHaveLength(2);
		expect(pack?.version).toBe(2);
	});

	it("recusa pacote sem versão válida", () => {
		expect(parsePack({ items: [] })).toBeNull();
		expect(parsePack({ version: -1, items: [] })).toBeNull();
		expect(parsePack("texto")).toBeNull();
	});
});
