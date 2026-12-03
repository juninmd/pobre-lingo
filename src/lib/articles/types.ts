import type { CEFRLevel } from "@/lib/cefr";

export type ArticleParagraph = {
	en: string;
	pt: string;
};

export type ArticleGlossary = {
	/** Termo como aparece no texto (a busca ignora maiúsculas). */
	term: string;
	pt: string;
	example: string;
};

export type ArticleQuestion = {
	id: string;
	prompt: string;
	options: string[];
	answer: string;
	explanation: string;
};

export type Article = {
	id: string;
	level: CEFRLevel;
	title: string;
	titlePt: string;
	topic: string;
	minutes: number;
	source: string;
	/** Resumo em pt-BR, para revisar sem reler o texto. */
	summaryPt: string;
	/** Como estudar este texto (pt-BR). */
	studyTipPt: string;
	paragraphs: ArticleParagraph[];
	glossary: ArticleGlossary[];
	questions: ArticleQuestion[];
};
