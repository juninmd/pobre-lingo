import { beforeEach, describe, expect, it } from "vitest";
import {
	countReadArticles,
	getArticleResult,
	loadArticleProgress,
	saveArticleResult,
} from "./progress";

describe("progresso dos artigos", () => {
	beforeEach(() => window.localStorage.clear());

	it("guarda e lê o resultado", () => {
		saveArticleResult("why-we-yawn", 3, 4);
		expect(getArticleResult("why-we-yawn")).toMatchObject({
			score: 3,
			total: 4,
		});
		expect(countReadArticles()).toBe(1);
	});

	it("mantém o melhor resultado ao refazer", () => {
		saveArticleResult("why-we-yawn", 4, 4);
		saveArticleResult("why-we-yawn", 2, 4);
		expect(getArticleResult("why-we-yawn")?.score).toBe(4);
	});

	it("melhora quando o novo resultado é maior", () => {
		saveArticleResult("why-we-yawn", 2, 4);
		saveArticleResult("why-we-yawn", 4, 4);
		expect(getArticleResult("why-we-yawn")?.score).toBe(4);
	});

	it("ignora lixo salvo por outra versão", () => {
		window.localStorage.setItem(
			"pobrelingo_articles",
			JSON.stringify({ a: { score: "x" }, b: null }),
		);
		expect(loadArticleProgress()).toEqual({});
		expect(getArticleResult("a")).toBeNull();
	});
});
