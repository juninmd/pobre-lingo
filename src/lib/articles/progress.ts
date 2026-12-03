import { getLocalStorageItem, setLocalStorageItem } from "@/lib/localStorage";
import { isRecord } from "@/lib/storageGuards";

const KEY = "pobrelingo_articles";

export type ArticleResult = {
	readAt: string;
	score: number;
	total: number;
};

type Progress = Record<string, ArticleResult>;

const isResult = (value: unknown): value is ArticleResult =>
	isRecord(value) &&
	typeof value.readAt === "string" &&
	typeof value.score === "number" &&
	typeof value.total === "number";

const isProgress = (value: unknown): value is Progress =>
	isRecord(value) && Object.values(value).every(isResult);

export function loadArticleProgress(): Progress {
	return getLocalStorageItem<Progress>(KEY, {}, isProgress);
}

export function getArticleResult(id: string): ArticleResult | null {
	return loadArticleProgress()[id] ?? null;
}

/** Guarda o melhor resultado do artigo (não piora ao refazer). */
export function saveArticleResult(
	id: string,
	score: number,
	total: number,
): ArticleResult {
	const current = loadArticleProgress();
	const previous = current[id];
	const best =
		previous && previous.score >= score && previous.total === total
			? previous
			: { readAt: new Date().toISOString(), score, total };
	setLocalStorageItem(KEY, { ...current, [id]: best });
	return best;
}

export function countReadArticles(): number {
	return Object.keys(loadArticleProgress()).length;
}
