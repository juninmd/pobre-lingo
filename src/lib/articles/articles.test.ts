import { describe, expect, it } from "vitest";
import {
	ARTICLE_LEVELS,
	ARTICLES,
	articleWordCount,
	getArticle,
	nextArticle,
} from "./index";

describe("biblioteca de artigos", () => {
	it("tem oito artigos com ids únicos", () => {
		expect(ARTICLES.length).toBeGreaterThanOrEqual(8);
		const ids = ARTICLES.map((article) => article.id);
		expect(new Set(ids).size).toBe(ids.length);
	});

	it("cobre A2, B1, B2 e C1", () => {
		const levels = new Set(ARTICLES.map((article) => article.level));
		for (const level of ARTICLE_LEVELS) expect(levels.has(level)).toBe(true);
	});

	it.each(ARTICLES)(
		"$title tem texto, glossário e quiz completos",
		(article) => {
			expect(article.paragraphs.length).toBeGreaterThanOrEqual(3);
			for (const paragraph of article.paragraphs) {
				expect(paragraph.en.length).toBeGreaterThan(40);
				expect(paragraph.pt.length).toBeGreaterThan(30);
			}
			expect(articleWordCount(article)).toBeGreaterThanOrEqual(80);
			expect(article.minutes).toBeGreaterThanOrEqual(2);
			expect(article.summaryPt.length).toBeGreaterThan(40);
			expect(article.studyTipPt.length).toBeGreaterThan(40);
		},
	);

	it.each(ARTICLES)(
		"$title explica todo termo do glossário no texto",
		(article) => {
			const text = article.paragraphs
				.map((paragraph) => paragraph.en)
				.join(" ")
				.toLowerCase();
			expect(article.glossary.length).toBeGreaterThanOrEqual(4);
			for (const item of article.glossary) {
				expect(text).toContain(item.term.toLowerCase());
				expect(item.pt.length).toBeGreaterThan(2);
				expect(item.example.length).toBeGreaterThan(10);
			}
		},
	);

	it.each(ARTICLES)("$title tem quiz válido", (article) => {
		expect(article.questions.length).toBeGreaterThanOrEqual(4);
		for (const question of article.questions) {
			expect(question.options).toHaveLength(4);
			expect(new Set(question.options).size).toBe(4);
			expect(question.options).toContain(question.answer);
			expect(question.explanation.length).toBeGreaterThan(10);
		}
	});

	it("encontra por id e sugere o próximo", () => {
		const first = getArticle("why-we-yawn");
		expect(first).not.toBeNull();
		expect(getArticle("nao-existe")).toBeNull();
		expect(nextArticle(first as never).id).toBe("coffee-history");
	});
});
