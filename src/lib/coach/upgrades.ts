import type { CEFRLevel } from "@/lib/cefr";
import type { CoachUpgrade } from "./types";

type Upgrade = Omit<CoachUpgrade, "used"> & { minLevel: CEFRLevel };

const ORDER: CEFRLevel[] = ["A1", "A2", "B1", "B2", "C1", "C2"];

/** Palavras que todo mundo usa e as versões que soam mais naturais. */
export const UPGRADES: Upgrade[] = [
	{
		from: "good",
		to: "great",
		whyPt: "'Great' soa mais entusiasmado que 'good'.",
		minLevel: "A1",
	},
	{
		from: "nice",
		to: "lovely",
		whyPt: "'Lovely' é o 'nice' de quem fala inglês todo dia.",
		minLevel: "A2",
	},
	{
		from: "very big",
		to: "huge",
		whyPt: "Uma palavra no lugar de duas: huge.",
		minLevel: "A2",
	},
	{
		from: "very small",
		to: "tiny",
		whyPt: "Tiny é o 'muito pequeno' de uma palavra.",
		minLevel: "A2",
	},
	{
		from: "a lot of",
		to: "plenty of",
		whyPt: "'Plenty of' soa mais natural em conversa.",
		minLevel: "B1",
	},
	{
		from: "I think",
		to: "I'd say",
		whyPt: "'I'd say' deixa a opinião mais leve e fluida.",
		minLevel: "B1",
	},
	{
		from: "I want",
		to: "I'd like",
		whyPt: "'I'd like' é o pedido educado padrão.",
		minLevel: "A2",
	},
	{
		from: "but",
		to: "however",
		whyPt: "'However' conecta ideias em registro mais formal.",
		minLevel: "B1",
	},
	{
		from: "and",
		to: "as well as",
		whyPt: "Varie os conectores: 'and' o tempo todo achatam a fala.",
		minLevel: "B2",
	},
	{
		from: "so",
		to: "therefore",
		whyPt: "Em argumento, 'therefore' marca a conclusão.",
		minLevel: "B2",
	},
	{
		from: "important",
		to: "crucial",
		whyPt: "'Crucial' dá peso ao argumento.",
		minLevel: "B2",
	},
	{
		from: "difficult",
		to: "challenging",
		whyPt: "'Challenging' é o 'difficult' do trabalho.",
		minLevel: "B1",
	},
	{
		from: "happy",
		to: "delighted",
		whyPt: "'Delighted' é feliz de verdade, não só educado.",
		minLevel: "B2",
	},
	{
		from: "tired",
		to: "exhausted",
		whyPt: "'Exhausted' mostra o quanto você está cansado.",
		minLevel: "B2",
	},
	{
		from: "help",
		to: "support",
		whyPt: "'Support' combina com trabalho e projetos.",
		minLevel: "B1",
	},
	{
		from: "problem",
		to: "issue",
		whyPt: "'Issue' soa menos grave e mais profissional.",
		minLevel: "B1",
	},
	{
		from: "ask",
		to: "request",
		whyPt: "'Request' funciona bem em e-mail e reunião.",
		minLevel: "B2",
	},
	{
		from: "get",
		to: "receive",
		whyPt: "'Receive' evita o 'get' genérico.",
		minLevel: "B1",
	},
	{
		from: "thing",
		to: "aspect",
		whyPt: "Nomeie o aspecto em vez de dizer 'thing'.",
		minLevel: "B2",
	},
	{
		from: "big",
		to: "substantial",
		whyPt: "Em impacto e dados, 'substantial' é mais preciso.",
		minLevel: "C1",
	},
];

const hasWord = (text: string, word: string) =>
	new RegExp(`\\b${word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i").test(
		text,
	);

/** Prioriza o que o aluno falou; completa com o que faz sentido no nível. */
export function findUpgrades(
	text: string,
	level: CEFRLevel,
	max = 3,
): CoachUpgrade[] {
	const current = ORDER.indexOf(level);
	const allowed = UPGRADES.filter(
		(upgrade) => ORDER.indexOf(upgrade.minLevel) <= current + 1,
	);
	const used = allowed
		.filter((upgrade) => hasWord(text, upgrade.from))
		.map((upgrade) => ({ ...upgrade, used: true }));
	const fresh = allowed
		.filter((upgrade) => !used.some((item) => item.from === upgrade.from))
		.slice(0, Math.max(0, max - used.length))
		.map((upgrade) => ({ ...upgrade, used: false }));
	return [...used, ...fresh].slice(0, max);
}
