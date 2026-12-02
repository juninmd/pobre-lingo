import { beforeEach, describe, expect, it } from "vitest";
import { STARTER_PACK } from "./starter";
import {
	applyServerPack,
	isStale,
	loadCache,
	mergePacks,
	saveCache,
	shelfFromCache,
} from "./store";
import type { ContentItem, ContentPack } from "./types";

const item = (id: string, title = id): ContentItem => ({
	id,
	kind: "idiom",
	level: "B1",
	title,
	body: { pt: "explicação", en: "example" },
});

describe("cache do conteúdo", () => {
	beforeEach(() => window.localStorage.clear());

	it("mescla por id, com o pacote de cima vencendo", () => {
		const base: ContentPack = { version: 1, items: [item("a"), item("b")] };
		const top: ContentPack = {
			version: 2,
			items: [item("b", "novo"), item("c")],
		};
		const merged = mergePacks(base, top);
		expect(merged.version).toBe(2);
		expect(merged.items).toHaveLength(3);
		expect(merged.items.find((entry) => entry.id === "b")?.title).toBe("novo");
	});

	it("sem cache, a prateleira começa no pacote do app", () => {
		expect(shelfFromCache(null)).toBe(STARTER_PACK);
	});

	it("cache mais novo que o bundle mantém o conteúdo recebido", () => {
		const cache = {
			version: STARTER_PACK.version + 1,
			items: [item("server-only")],
			fetchedAt: new Date().toISOString(),
		};
		const shelf = shelfFromCache(cache);
		expect(shelf.items.some((entry) => entry.id === "server-only")).toBe(true);
		expect(shelf.items.length).toBeGreaterThanOrEqual(
			STARTER_PACK.items.length,
		);
	});

	it("bundle mais novo preenche por cima de um cache antigo", () => {
		const cache = {
			version: STARTER_PACK.version - 1,
			items: [item("velho")],
			fetchedAt: new Date().toISOString(),
		};
		const shelf = shelfFromCache(cache);
		expect(shelf.version).toBe(STARTER_PACK.version);
		expect(shelf.items.some((entry) => entry.id === "velho")).toBe(true);
	});

	it("aplica pacote do servidor e atualiza a data", () => {
		const now = new Date("2026-12-02T12:00:00Z");
		const cache = applyServerPack(
			null,
			{ version: 9, items: [item("novo")] },
			now,
		);
		expect(cache.version).toBe(9);
		expect(cache.items.some((entry) => entry.id === "novo")).toBe(true);
		expect(cache.fetchedAt).toBe(now.toISOString());
	});

	it("servidor atrasado não apaga conteúdo mais novo", () => {
		const cache = {
			version: 10,
			items: [item("atual")],
			fetchedAt: new Date().toISOString(),
		};
		const next = applyServerPack(cache, {
			version: 8,
			items: [item("antigo")],
		});
		expect(next.version).toBe(10);
		expect(next.items.some((entry) => entry.id === "atual")).toBe(true);
		expect(next.items.some((entry) => entry.id === "antigo")).toBe(false);
	});

	it("considera o cache velho depois de 24h", () => {
		const cache = {
			version: 1,
			items: [],
			fetchedAt: "2026-12-01T00:00:00.000Z",
		};
		expect(isStale(cache, new Date("2026-12-02T01:00:00Z").getTime())).toBe(
			true,
		);
		expect(isStale(cache, new Date("2026-12-01T01:00:00Z").getTime())).toBe(
			false,
		);
	});

	it("salva e lê o cache, ignorando lixo", () => {
		saveCache({
			version: 3,
			items: [item("salvo")],
			fetchedAt: "2026-12-02T00:00:00.000Z",
		});
		expect(loadCache()?.items[0].id).toBe("salvo");
		window.localStorage.setItem(
			"pobrelingo_content_cache",
			JSON.stringify({ version: "3", items: "x" }),
		);
		expect(loadCache()).toBeNull();
	});
});
