import type { Article } from "./types";

export const cityArticle: Article = {
	id: "city-future",
	level: "B1",
	title: "The City of the Future",
	titlePt: "A cidade do futuro",
	topic: "Cidades",
	minutes: 3,
	source: "PobreLingo Sociedade",
	summaryPt:
		"Mais da metade da população mundial vive em cidades, e a ONU projeta 68% até 2050. Para reduzir trânsito e poluição, planejadores testam a cidade dos 15 minutos e mais natureza no espaço urbano.",
	studyTipPt:
		"Enquanto lê, separe cada parágrafo em 'problema' e 'solução'. Isso ajuda a lembrar do texto sem decorar frases.",
	paragraphs: [
		{
			en: "More than half of the world's people live in cities. The United Nations expects this number to reach 68% by 2050.",
			pt: "Mais da metade das pessoas do mundo vive em cidades. A ONU espera que esse número chegue a 68% até 2050.",
		},
		{
			en: "Cities are good for jobs and services, but they also bring traffic, noise, and pollution. Planners are testing new ideas.",
			pt: "Cidades são boas para empregos e serviços, mas também trazem trânsito, barulho e poluição. Planejadores estão testando ideias novas.",
		},
		{
			en: "One idea is the 15-minute city: everything you need — school, shops, health, parks — is a short walk or bike ride away.",
			pt: "Uma ideia é a cidade dos 15 minutos: tudo o que você precisa — escola, lojas, saúde, parques — fica a uma curta caminhada ou pedalada.",
		},
		{
			en: "Another idea is to add nature. Green roofs cool buildings, and trees clean the air. The city of the future may be quieter, greener, and more human.",
			pt: "Outra ideia é acrescentar natureza. Telhados verdes refrescam os prédios, e árvores limpam o ar. A cidade do futuro pode ser mais silenciosa, mais verde e mais humana.",
		},
		{
			en: "Public transport is part of the plan too. Trains and buses that arrive often can replace many car trips. When streets are safe for walking and cycling, people use them more — and local shops benefit.",
			pt: "O transporte público também faz parte do plano. Trens e ônibus que chegam com frequência podem substituir muitas viagens de carro. Quando as ruas são seguras para caminhar e pedalar, as pessoas as usam mais — e o comércio local ganha.",
		},
	],
	glossary: [
		{
			term: "pollution",
			pt: "poluição",
			example: "Cities must reduce pollution.",
		},
		{
			term: "planners",
			pt: "planejadores (urbanos)",
			example: "Planners are designing new parks.",
		},
		{
			term: "green roofs",
			pt: "telhados verdes",
			example: "Green roofs help cool the city.",
		},
		{
			term: "quieter",
			pt: "mais silenciosa",
			example: "Electric buses make streets quieter.",
		},
	],
	questions: [
		{
			id: "city-q1",
			prompt: "What does the UN expect for 2050?",
			options: [
				"68% of people will live in cities.",
				"No one will live in cities.",
				"Cities will disappear.",
				"All cities will be small.",
			],
			answer: "68% of people will live in cities.",
			explanation: "O primeiro parágrafo cita a projeção de 68% da ONU.",
		},
		{
			id: "city-q2",
			prompt: "Which problems do cities bring?",
			options: [
				"Traffic, noise, and pollution.",
				"Only better jobs.",
				"More parks only.",
				"Shorter days.",
			],
			answer: "Traffic, noise, and pollution.",
			explanation: "O segundo parágrafo lista esses problemas.",
		},
		{
			id: "city-q3",
			prompt: "In a 15-minute city, what is close to your home?",
			options: [
				"School, shops, health, and parks.",
				"Only offices.",
				"Only airports.",
				"Only factories.",
			],
			answer: "School, shops, health, and parks.",
			explanation:
				"O terceiro parágrafo lista esses serviços a uma curta caminhada.",
		},
		{
			id: "city-q4",
			prompt: "What is a benefit of green roofs?",
			options: [
				"They cool buildings.",
				"They make buildings taller.",
				"They create more traffic.",
				"They stop the rain.",
			],
			answer: "They cool buildings.",
			explanation: "O texto diz que telhados verdes refrescam os prédios.",
		},
	],
};
