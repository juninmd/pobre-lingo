import type { Article } from "./types";

export const habitArticle: Article = {
	id: "habit-loop",
	level: "C1",
	title: "The Habit Loop",
	titlePt: "O ciclo do hábito",
	topic: "Psicologia",
	minutes: 5,
	source: "PobreLingo Mind",
	summaryPt:
		"Boa parte do comportamento diário é automática. O ciclo deixa claro o papel da deixa, da rotina e da recompensa, mas a mudança é mais complexa do que livros populares sugerem. Planejar o gatilho ('quando X, faço Y') ajuda mais do que depender de motivação.",
	studyTipPt:
		"C1 exige separar fato de opinião. Repare em 'estimates', 'research suggests' e 'often': eles indicam o grau de certeza do autor.",
	paragraphs: [
		{
			en: "Most of our daily behaviour is not a series of conscious decisions. Estimates suggest that a large share of what we do is habitual, triggered by context rather than intention.",
			pt: "A maior parte do nosso comportamento diário não é uma sequência de decisões conscientes. Estimativas sugerem que boa parte do que fazemos é habitual, disparada pelo contexto e não pela intenção.",
		},
		{
			en: "Neuroscientists describe a loop: a cue, a routine, and a reward. The basal ganglia, a set of structures deep in the brain, help turn repeated actions into automatic ones.",
			pt: "Neurocientistas descrevem um ciclo: uma deixa, uma rotina e uma recompensa. Os gânglios da base, um conjunto de estruturas no fundo do cérebro, ajudam a transformar ações repetidas em automáticas.",
		},
		{
			en: "Popular books often present the loop as a simple recipe for change. The evidence is more nuanced: habits are powerful, but they are also shaped by environment and identity.",
			pt: "Livros populares muitas vezes apresentam o ciclo como uma receita simples de mudança. A evidência é mais nuançada: hábitos são poderosos, mas também são moldados pelo ambiente e pela identidade.",
		},
		{
			en: "One practical finding is the implementation intention: 'When situation X happens, I will do Y.' Studies suggest that planning the trigger improves follow-through more than motivation alone.",
			pt: "Um achado prático é a intenção de implementação: 'Quando a situação X acontecer, vou fazer Y.' Estudos sugerem que planejar o gatilho melhora a execução mais do que a motivação sozinha.",
		},
		{
			en: "For language learners, this means designing cues: the book on the pillow, the podcast on the commute, the five minutes after breakfast. Consistency beats intensity.",
			pt: "Para quem aprende idiomas, isso significa desenhar deixas: o livro no travesseiro, o podcast no deslocamento, os cinco minutos depois do café. Consistência vence intensidade.",
		},
	],
	glossary: [
		{
			term: "habitual",
			pt: "habitual / automático",
			example: "Checking the phone is habitual for many people.",
		},
		{
			term: "trigger",
			pt: "gatilho / disparar",
			example: "Stress can trigger old habits.",
		},
		{
			term: "nuanced",
			pt: "nuançado / com matizes",
			example: "The evidence is more nuanced than the headline.",
		},
		{
			term: "implementation intention",
			pt: "intenção de implementação (plano se-então)",
			example: "An implementation intention links a cue to an action.",
		},
		{
			term: "follow-through",
			pt: "execução / continuidade",
			example: "Good planning improves follow-through.",
		},
	],
	questions: [
		{
			id: "habit-q1",
			prompt: "What does the text say about daily behaviour?",
			options: [
				"A large share is habitual and context-triggered.",
				"All of it is conscious.",
				"None of it is automatic.",
				"It cannot be studied.",
			],
			answer: "A large share is habitual and context-triggered.",
			explanation:
				"O primeiro parágrafo fala de comportamento habitual disparado pelo contexto.",
		},
		{
			id: "habit-q2",
			prompt: "Which three parts form the loop?",
			options: [
				"Cue, routine, and reward.",
				"Sleep, food, and exercise.",
				"Past, present, and future.",
				"Read, write, and speak.",
			],
			answer: "Cue, routine, and reward.",
			explanation: "O segundo parágrafo descreve deixa, rotina e recompensa.",
		},
		{
			id: "habit-q3",
			prompt: "What is the role of the basal ganglia?",
			options: [
				"They help make repeated actions automatic.",
				"They store long-term facts.",
				"They control breathing only.",
				"They create language.",
			],
			answer: "They help make repeated actions automatic.",
			explanation:
				"O texto atribui aos gânglios da base a automação de ações repetidas.",
		},
		{
			id: "habit-q4",
			prompt: "What is an implementation intention?",
			options: [
				"A plan that links a cue to an action.",
				"A reward for good behaviour.",
				"A type of motivation.",
				"A way to avoid planning.",
			],
			answer: "A plan that links a cue to an action.",
			explanation: "O quarto parágrafo define como 'quando X, faço Y'.",
		},
		{
			id: "habit-q5",
			prompt: "What does the author recommend to language learners?",
			options: [
				"Design cues and keep them consistent.",
				"Study only when motivated.",
				"Study ten hours once a week.",
				"Avoid routines.",
			],
			answer: "Design cues and keep them consistent.",
			explanation: "A conclusão pede deixas e consistência.",
		},
	],
};
