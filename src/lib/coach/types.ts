import type { CEFRLevel } from "@/lib/cefr";

export type CoachTurn = {
	role: "user" | "assistant";
	content: string;
};

export type CoachPhrase = { en: string; pt: string };

export type CoachWord = { word: string; pt: string };

export type CoachScenario = {
	id: string;
	titlePt: string;
	titleEn: string;
	/** O que o aluno deve conseguir fazer até o fim da aula. */
	goalPt: string;
	level: CEFRLevel;
	/** Papel que a IA interpreta, em inglês (vai para o prompt do servidor). */
	roleEn: string;
	openingEn: string;
	/** Perguntas de reserva quando não há IA: a aula funciona só com a tela. */
	scriptedEn: string[];
	phrases: CoachPhrase[];
	words: CoachWord[];
	/** Autoavaliação no fim da aula ("eu consigo..."). */
	canDoPt: string[];
};

export type CoachFinding = {
	id: string;
	category: "grammar" | "vocabulary" | "usage";
	original: string;
	corrected: string;
	/** Frase inteira do aluno onde o problema apareceu. */
	sentence: string;
	whyPt: string;
	ruleHref?: string;
};

export type CoachUpgrade = {
	from: string;
	to: string;
	whyPt: string;
	/** true quando a palavra simples apareceu na fala do aluno. */
	used: boolean;
};

export type CoachAction = {
	titlePt: string;
	whyPt: string;
	href: string;
};

export type CoachScores = {
	fluency: number;
	range: number;
	accuracy: number;
	interaction: number;
};

export type CoachConfidence = "low" | "medium" | "high";

export type CoachReport = {
	words: number;
	userTurns: number;
	questionsAsked: number;
	avgWordsPerTurn: number;
	uniqueRatio: number;
	fillers: { word: string; count: number }[];
	findings: CoachFinding[];
	upgrades: CoachUpgrade[];
	scores: CoachScores;
	overall: number;
	cefr: CEFRLevel;
	confidence: CoachConfidence;
	strengthsPt: string[];
	gapsPt: string[];
	actions: CoachAction[];
};

export type CoachSession = {
	id: string;
	scenarioId: string;
	level: CEFRLevel;
	startedAt: string;
	endedAt: string;
	turns: CoachTurn[];
	report: CoachReport;
	/** Palavras e correções que o aluno decidiu guardar. */
	savedCardIds: string[];
};
