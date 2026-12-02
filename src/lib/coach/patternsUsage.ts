import type { ErrorPattern } from "./errors";

/** Gerúndio correto: dobrar consoante e trocar -e não é opcional. */
const GERUND: Record<string, string> = {
	make: "making",
	take: "taking",
	come: "coming",
	get: "getting",
	sit: "sitting",
	run: "running",
	stop: "stopping",
	begin: "beginning",
	swim: "swimming",
	write: "writing",
	drive: "driving",
	have: "having",
	see: "seeing",
	do: "doing",
	go: "going",
	eat: "eating",
	drink: "drinking",
	talk: "talking",
	buy: "buying",
	call: "calling",
	start: "starting",
	study: "studying",
	work: "working",
	play: "playing",
	travel: "traveling",
	lie: "lying",
	die: "dying",
};

/** Escolhas de palavra que o português puxa para o lado errado. */
export const usagePatterns: ErrorPattern[] = [
	{
		id: "avoid-verbs",
		category: "usage",
		pattern:
			/\b(avoid|finish|enjoy|suggest|consider|mind) to (go|do|make|study|work|eat|drink|talk|see|buy|take|call|start|stop)\b/gi,
		fix: ([verb, action]) =>
			`${verb} ${GERUND[action.toLowerCase()] ?? `${action}ing`}`,
		whyPt:
			"Esses verbos pedem -ing: avoid going, finish eating, suggest taking.",
		ruleHref: "/rules/verbos/present-continuous",
	},
	{
		id: "make-a-mistake",
		category: "usage",
		pattern: /\b(i|you|he|she|we|they) did (a|one) mistakes?\b/gi,
		fix: ([subject, article]) => `${subject} made ${article} mistake`,
		whyPt: "Erro se 'makes': I made a mistake.",
	},
	{
		id: "make-sport",
		category: "usage",
		pattern: /\b(practice|make|do) (sport|sports|soccer|tennis|volleyball)\b/gi,
		fix: ([, sport]) => `play ${sport}`,
		whyPt: "Esporte se 'plays': play soccer.",
	},
	{
		id: "have-sure",
		category: "usage",
		pattern: /\bi have sure\b/gi,
		fix: () => "I am sure",
		whyPt: "Certeza usa to be: I am sure.",
	},
	{
		id: "turn-on-light",
		category: "usage",
		pattern:
			/\b(open|close) the (light|lamp|tv|television|air conditioner)\b/gi,
		fix: ([verb, device]) =>
			`${verb.toLowerCase() === "open" ? "turn on" : "turn off"} the ${device}`,
		whyPt: "Aparelhos se 'turn on/turn off'; abrir e fechar é para portas.",
	},
	{
		id: "lose-the-bus",
		category: "usage",
		pattern:
			/\b(i|you|he|she|we|they) (lost|lose|loses) the (bus|train|flight|subway)\b/gi,
		fix: ([subject, , transport]) => {
			const miss =
				subject.toLowerCase() === "he" || subject.toLowerCase() === "she"
					? "misses"
					: subject.toLowerCase() === "they" ||
							subject.toLowerCase() === "we" ||
							subject.toLowerCase() === "you"
						? "miss"
						: "missed";
			return `${subject} ${miss} the ${transport}`;
		},
		whyPt:
			"Perder o ônibus por atraso é 'miss the bus'; 'lose' é perder um objeto.",
	},
	{
		id: "take-a-coffee",
		category: "usage",
		pattern: /\btake (a|one) (coffee|beer|juice|tea|water)\b/gi,
		fix: ([, , drink]) => `have a ${drink}`,
		whyPt: "Bebida se 'has': have a coffee.",
	},
	{
		id: "travel-noun",
		category: "usage",
		pattern: /\bmake a (travel|trip|journey)\b/gi,
		fix: ([, noun]) => `take a ${noun}`,
		whyPt: "A combinação é 'take a trip'.",
	},
	{
		id: "how-much-cost",
		category: "usage",
		pattern: /\bhow much (?:it )?costs?\b/gi,
		fix: () => "how much does it cost",
		whyPt: "Pergunta com 'does': How much does it cost?",
		ruleHref: "/rules/estrutura-frase/questions-interrogative",
	},
	{
		id: "have-years-other",
		category: "grammar",
		pattern:
			/\b(he|she|my (?:father|mother|brother|sister|friend|boss|son|daughter)) have (\d{1,3}) years\b/gi,
		fix: ([person, years]) => `${person} is ${years} years old`,
		whyPt: "Idade sempre com to be: she is 30 years old.",
		ruleHref: "/rules/verbos/present-simple",
	},
];
