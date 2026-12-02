import type { CEFRLevel } from "@/lib/cefr";

export type StoryChoice = {
	id: string;
	en: string;
	pt: string;
	/** Para onde a escolha leva. */
	next: string;
	/** O efeito da escolha, explicado em pt-BR. */
	feedbackPt: string;
	tone?: "good" | "neutral";
};

export type StoryEnding = {
	titlePt: string;
	summaryPt: string;
	good: boolean;
};

export type StoryNode = {
	id: string;
	/** Quem fala; vazio é narração. */
	speaker?: string;
	en: string;
	pt: string;
	choices?: StoryChoice[];
	ending?: StoryEnding;
};

export type Story = {
	id: string;
	titlePt: string;
	titleEn: string;
	level: CEFRLevel;
	descriptionPt: string;
	emoji: string;
	start: string;
	phrases: { en: string; pt: string }[];
	nodes: StoryNode[];
};
