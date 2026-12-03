import type { Article } from "./types";

export const yawnArticle: Article = {
	id: "why-we-yawn",
	level: "A2",
	title: "Why Do We Yawn?",
	titlePt: "Por que bocejamos?",
	topic: "Ciência",
	minutes: 2,
	source: "PobreLingo Science",
	summaryPt:
		"Bocejar é comum em muitas espécies e parece ser contagioso. Duas ideias explicam o hábito: resfriar o cérebro e sincronizar o grupo. A ciência ainda não tem uma resposta final.",
	studyTipPt:
		"Leia sem parar na primeira vez. Depois volte e encontre no texto as palavras do glossário. Bocejar não é falta de educação — é biologia.",
	paragraphs: [
		{
			en: "You are in class. Your friend yawns. One second later, you yawn too. Yawning is contagious, and scientists are not sure why.",
			pt: "Você está na aula. Seu amigo boceja. Um segundo depois, você boceja também. Bocejar é contagioso, e os cientistas não têm certeza do porquê.",
		},
		{
			en: "One idea is that yawning cools the brain. When you open your mouth wide and take in air, blood flow changes. This may help the brain stay at a good temperature.",
			pt: "Uma ideia é que bocejar resfria o cérebro. Quando você abre bem a boca e inspira ar, o fluxo sanguíneo muda. Isso pode ajudar o cérebro a ficar numa temperatura boa.",
		},
		{
			en: "Another idea is social. Yawning may help a group stay awake and ready. Some studies show that people yawn more when they are with other people.",
			pt: "Outra ideia é social. Bocejar pode ajudar um grupo a ficar acordado e atento. Alguns estudos mostram que as pessoas bocejam mais quando estão com outras pessoas.",
		},
		{
			en: "Many animals yawn too: dogs, cats, and even fish. So the next time you yawn in class, you are in good company.",
			pt: "Muitos animais também bocejam: cachorros, gatos e até peixes. Então, da próxima vez que você bocejar na aula, está em boa companhia.",
		},
	],
	glossary: [
		{
			term: "yawn",
			pt: "bocejar",
			example: "He yawned during the film.",
		},
		{
			term: "contagious",
			pt: "contagioso",
			example: "Laughter is contagious.",
		},
		{
			term: "blood flow",
			pt: "fluxo sanguíneo",
			example: "Exercise improves blood flow.",
		},
		{
			term: "stay awake",
			pt: "ficar acordado",
			example: "Coffee helps me stay awake.",
		},
	],
	questions: [
		{
			id: "yawn-q1",
			prompt: "What happens when your friend yawns?",
			options: [
				"You usually yawn too.",
				"You go to sleep.",
				"You leave the class.",
				"You drink water.",
			],
			answer: "You usually yawn too.",
			explanation: "A primeira frase diz que bocejar é contagioso.",
		},
		{
			id: "yawn-q2",
			prompt: "What is one idea about why we yawn?",
			options: [
				"To cool the brain.",
				"To eat more.",
				"To speak better.",
				"To grow taller.",
			],
			answer: "To cool the brain.",
			explanation: "O texto fala da ideia de que bocejar resfria o cérebro.",
		},
		{
			id: "yawn-q3",
			prompt: "Which animals are mentioned as animals that yawn?",
			options: [
				"Dogs, cats, and fish",
				"Only dogs",
				"Only birds",
				"No animals",
			],
			answer: "Dogs, cats, and fish",
			explanation: "O último parágrafo lista cachorros, gatos e peixes.",
		},
		{
			id: "yawn-q4",
			prompt: "What does the text say about scientists?",
			options: [
				"They do not know the exact reason.",
				"They know everything about yawning.",
				"They think yawning is a disease.",
				"They never study yawning.",
			],
			answer: "They do not know the exact reason.",
			explanation: "O texto diz que os cientistas não têm certeza.",
		},
	],
};
