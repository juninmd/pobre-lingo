import { coffeeArticle } from "./a2-coffee";
import { yawnArticle } from "./a2-yawn";
import { cityArticle } from "./b1-city";
import { sleepArticle } from "./b1-sleep";
import { websiteArticle } from "./b1-website";
import { languagesArticle } from "./b2-languages";
import { plasticArticle } from "./b2-plastic";
import { postmortemArticle } from "./b2-postmortem";
import { bicycleArticle } from "./c1-bicycle";
import { habitArticle } from "./c1-habits";
import type { Article } from "./types";

export const ARTICLES: Article[] = [
	yawnArticle,
	coffeeArticle,
	sleepArticle,
	cityArticle,
	websiteArticle,
	plasticArticle,
	languagesArticle,
	postmortemArticle,
	habitArticle,
	bicycleArticle,
];

export const ARTICLE_LEVELS = ["A2", "B1", "B2", "C1"] as const;

export function getArticle(id: string | undefined): Article | null {
	return ARTICLES.find((article) => article.id === id) ?? null;
}

export function articleWordCount(article: Article): number {
	return article.paragraphs
		.map((paragraph) => paragraph.en.trim().split(/\s+/).length)
		.reduce((total, count) => total + count, 0);
}

export function nextArticle(article: Article): Article {
	const index = ARTICLES.findIndex((item) => item.id === article.id);
	return ARTICLES[(index + 1) % ARTICLES.length];
}

export type { Article } from "./types";
