import type { Article } from "./types";

export const sleepArticle: Article = {
	id: "sleep-memory",
	level: "B1",
	title: "How Sleep Rebuilds Memory",
	titlePt: "Como o sono reconstrói a memória",
	topic: "Saúde",
	minutes: 3,
	source: "PobreLingo Science",
	summaryPt:
		"Memórias novas são frágeis. Durante o sono profundo, o hipocampo reenvia informações ao neocórtex, onde ficam guardadas a longo prazo. Por isso dormir depois de estudar faz parte do aprendizado.",
	studyTipPt:
		"Antes de dormir, revise por cinco minutos o que aprendeu. O cérebro continua trabalhando durante a noite — o sono não é uma pausa do estudo.",
	paragraphs: [
		{
			en: "When you learn something new, your brain does not save it immediately. At first, the memory is fragile and easy to lose.",
			pt: "Quando você aprende algo novo, o cérebro não salva na hora. No começo, a memória é frágil e fácil de perder.",
		},
		{
			en: "During deep sleep, the brain replays parts of the day. The hippocampus, a small area deep in the brain, sends information to the neocortex, where long-term memories are stored.",
			pt: "Durante o sono profundo, o cérebro repete partes do dia. O hipocampo, uma pequena área no fundo do cérebro, envia informações ao neocórtex, onde as memórias de longo prazo ficam guardadas.",
		},
		{
			en: "Researchers call this process consolidation. Slow brain waves coordinate the transfer, like a traffic light for information.",
			pt: "Os pesquisadores chamam esse processo de consolidação. Ondas cerebrais lentas coordenam a transferência, como um semáforo para a informação.",
		},
		{
			en: "This is why a good night of sleep after studying can help more than one more hour of reading. Sleep is not a pause from learning; it is part of it.",
			pt: "É por isso que uma boa noite de sono depois de estudar pode ajudar mais do que mais uma hora de leitura. O sono não é uma pausa do aprendizado; faz parte dele.",
		},
		{
			en: "Consistency matters as much as duration. Going to bed and waking up at similar times helps the body clock. A short nap can also help, but a long nap late in the day may make it harder to sleep at night.",
			pt: "A consistência importa tanto quanto a duração. Dormir e acordar em horários parecidos ajuda o relógio biológico. Uma soneca curta também pode ajudar, mas uma soneca longa no fim do dia pode dificultar o sono à noite.",
		},
	],
	glossary: [
		{
			term: "fragile",
			pt: "frágil",
			example: "The memory is fragile at first.",
		},
		{
			term: "replays",
			pt: "repete / reproduz",
			example: "The brain replays the day during sleep.",
		},
		{
			term: "neocortex",
			pt: "neocórtex",
			example: "Long-term memories are stored in the neocortex.",
		},
		{
			term: "consolidation",
			pt: "consolidação",
			example: "Consolidation turns a new memory into a stable one.",
		},
	],
	questions: [
		{
			id: "sleep-q1",
			prompt: "What is true about a new memory?",
			options: [
				"It is fragile at first.",
				"It is permanent immediately.",
				"It disappears in one hour.",
				"It is stored in the stomach.",
			],
			answer: "It is fragile at first.",
			explanation: "O primeiro parágrafo diz que a memória é frágil no começo.",
		},
		{
			id: "sleep-q2",
			prompt: "What does the hippocampus do during deep sleep?",
			options: [
				"It sends information to the neocortex.",
				"It stops working.",
				"It creates new languages.",
				"It removes all memories.",
			],
			answer: "It sends information to the neocortex.",
			explanation: "O hipocampo envia informações ao neocórtex.",
		},
		{
			id: "sleep-q3",
			prompt: "What is consolidation?",
			options: [
				"The process of making memories stable.",
				"A type of dream.",
				"A brain disease.",
				"A way to sleep less.",
			],
			answer: "The process of making memories stable.",
			explanation:
				"O texto define consolidação como a transferência que estabiliza a memória.",
		},
		{
			id: "sleep-q4",
			prompt: "What does the article suggest?",
			options: [
				"Sleep is part of learning.",
				"Sleep is a waste of time.",
				"Reading all night is better.",
				"Only morning study works.",
			],
			answer: "Sleep is part of learning.",
			explanation: "A última frase diz que o sono faz parte do aprendizado.",
		},
	],
};
