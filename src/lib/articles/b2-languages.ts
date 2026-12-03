import type { Article } from "./types";

export const languagesArticle: Article = {
	id: "languages-disappear",
	level: "B2",
	title: "Why Languages Disappear",
	titlePt: "Por que as línguas desaparecem",
	topic: "Cultura",
	minutes: 4,
	source: "PobreLingo Cultura",
	summaryPt:
		"A UNESCO estima que pelo menos 40% das cerca de 7 mil línguas estão em risco. Elas somem quando deixam de ser passadas às crianças; com elas vai conhecimento local. Escolas, mídia e tecnologia podem ajudar a revitalizar.",
	studyTipPt:
		"Observe os conectivos (when, but, so). Eles mostram a lógica do argumento e ajudam a resumir o texto em três frases.",
	paragraphs: [
		{
			en: "There are about 7,000 languages in the world. UNESCO estimates that at least 40% are at risk of disappearing.",
			pt: "Existem cerca de 7 mil línguas no mundo. A UNESCO estima que pelo menos 40% correm risco de desaparecer.",
		},
		{
			en: "Languages disappear when parents stop speaking them to their children. Cities, schools, and media often push people toward a dominant language. In many regions, a language with no school and no media loses ground in a single generation.",
			pt: "Línguas desaparecem quando os pais param de falá-las com os filhos. Cidades, escolas e mídia muitas vezes empurram as pessoas para uma língua dominante. Em muitas regiões, uma língua sem escola e sem mídia perde terreno em uma única geração.",
		},
		{
			en: "When a language is lost, knowledge goes with it: names for plants, medicines, and local history.",
			pt: "Quando uma língua se perde, o conhecimento vai junto: nomes de plantas, remédios e história local.",
		},
		{
			en: "But languages can return. Welsh is taught in schools, and Māori has radio and television. Technology helps too: apps and recordings can keep a language alive.",
			pt: "Mas línguas podem voltar. O galês é ensinado nas escolas, e o maori tem rádio e televisão. A tecnologia também ajuda: aplicativos e gravações podem manter uma língua viva.",
		},
		{
			en: "Digital tools are not a replacement for daily use, but they can support it. Online dictionaries, subtitled videos, and language apps make practice easier for young speakers. The strongest results, however, come when a community decides the language is worth keeping.",
			pt: "Ferramentas digitais não substituem o uso diário, mas podem apoiá-lo. Dicionários online, vídeos legendados e aplicativos facilitam a prática dos jovens. Os resultados mais fortes, porém, vêm quando a comunidade decide que a língua vale a pena.",
		},
	],
	glossary: [
		{
			term: "at risk",
			pt: "em risco",
			example: "The language is at risk of disappearing.",
		},
		{
			term: "dominant",
			pt: "dominante",
			example: "English is the dominant language in many fields.",
		},
		{
			term: "keep a language alive",
			pt: "manter uma língua viva",
			example: "Recordings help keep a language alive.",
		},
		{
			term: "recordings",
			pt: "gravações",
			example: "Old recordings preserve the pronunciation.",
		},
	],
	questions: [
		{
			id: "lang-q1",
			prompt: "What percentage of languages is at risk, according to UNESCO?",
			options: ["At least 40%", "About 5%", "Exactly 90%", "No languages"],
			answer: "At least 40%",
			explanation: "O primeiro parágrafo cita pelo menos 40%.",
		},
		{
			id: "lang-q2",
			prompt: "When do languages start to disappear?",
			options: [
				"When parents stop speaking them to children.",
				"When people write books.",
				"When schools open.",
				"When a country has many cities.",
			],
			answer: "When parents stop speaking them to children.",
			explanation:
				"A transmissão entre gerações é o ponto central do segundo parágrafo.",
		},
		{
			id: "lang-q3",
			prompt: "What is lost when a language disappears?",
			options: [
				"Local knowledge, such as plant names and history.",
				"Only grammar rules.",
				"Nothing important.",
				"Only songs.",
			],
			answer: "Local knowledge, such as plant names and history.",
			explanation: "O terceiro parágrafo lista conhecimentos que vão junto.",
		},
		{
			id: "lang-q4",
			prompt: "Which examples of revitalization are mentioned?",
			options: [
				"Welsh in schools and Māori on radio and TV.",
				"Only apps.",
				"Only museums.",
				"Only new languages.",
			],
			answer: "Welsh in schools and Māori on radio and TV.",
			explanation: "O último parágrafo cita galês e maori.",
		},
	],
};
