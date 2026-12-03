import type { Article } from "./types";

export const coffeeArticle: Article = {
	id: "coffee-history",
	level: "A2",
	title: "A Short History of Coffee",
	titlePt: "Uma breve história do café",
	topic: "Cultura",
	minutes: 2,
	source: "PobreLingo Cultura",
	summaryPt:
		"O café saiu da Etiópia, passou pelo Iêmen e chegou à Europa no século 17, onde as cafeterias viraram ponto de encontro. Hoje o Brasil é o maior produtor do mundo.",
	studyTipPt:
		"Leia em voz alta os números e nomes próprios (1600s, Ethiopia, Yemen). Eles carregam a linha do tempo do texto.",
	paragraphs: [
		{
			en: "Coffee comes from Ethiopia. Long ago, people noticed that goats became very active after eating red coffee cherries.",
			pt: "O café vem da Etiópia. Há muito tempo, as pessoas notaram que cabras ficavam muito agitadas depois de comer cerejas vermelhas de café.",
		},
		{
			en: "From Ethiopia, coffee traveled to Yemen. People made a drink from the beans and opened the first coffee houses.",
			pt: "Da Etiópia, o café viajou para o Iêmen. As pessoas fizeram uma bebida com os grãos e abriram as primeiras cafeterias.",
		},
		{
			en: "In the 1600s, coffee arrived in Europe. Coffee houses became places to talk, read, and do business.",
			pt: "No século 17, o café chegou à Europa. As cafeterias viraram lugares para conversar, ler e fazer negócios.",
		},
		{
			en: "Today, Brazil is the biggest coffee producer in the world. Millions of people drink coffee every morning — maybe you are one of them. Some add milk; others prefer it black.",
			pt: "Hoje, o Brasil é o maior produtor de café do mundo. Milhões de pessoas bebem café toda manhã — talvez você seja uma delas. Alguns colocam leite; outros preferem puro.",
		},
	],
	glossary: [
		{
			term: "cherries",
			pt: "cerejas (fruto do cafeeiro)",
			example: "The cherries turn red when they are ready.",
		},
		{
			term: "beans",
			pt: "grãos",
			example: "Roasted beans smell amazing.",
		},
		{
			term: "coffee house",
			pt: "cafeteria / casa de café",
			example: "They met at a coffee house downtown.",
		},
		{
			term: "producer",
			pt: "produtor",
			example: "The country is a major producer of cocoa.",
		},
	],
	questions: [
		{
			id: "coffee-q1",
			prompt: "Where does coffee come from?",
			options: ["Ethiopia", "Brazil", "France", "Japan"],
			answer: "Ethiopia",
			explanation: "A primeira frase diz que o café vem da Etiópia.",
		},
		{
			id: "coffee-q2",
			prompt: "What happened to the goats after eating coffee cherries?",
			options: [
				"They became very active.",
				"They slept all day.",
				"They stopped eating.",
				"They ran away.",
			],
			answer: "They became very active.",
			explanation: "O texto diz que as cabras ficavam 'very active'.",
		},
		{
			id: "coffee-q3",
			prompt: "Why were coffee houses important in Europe?",
			options: [
				"People talked, read, and did business there.",
				"People slept there.",
				"People cooked dinner there.",
				"People watched films there.",
			],
			answer: "People talked, read, and did business there.",
			explanation: "O terceiro parágrafo lista esses usos.",
		},
		{
			id: "coffee-q4",
			prompt: "Which country is the biggest coffee producer today?",
			options: ["Brazil", "Yemen", "Ethiopia", "Italy"],
			answer: "Brazil",
			explanation: "O último parágrafo diz que o Brasil é o maior produtor.",
		},
	],
};
