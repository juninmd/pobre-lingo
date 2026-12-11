import type { Article } from "./types";

export const postmortemArticle: Article = {
	id: "blameless-postmortems",
	level: "B2",
	title: "Why Good Teams Write Blameless Postmortems",
	titlePt: "Por que bons times escrevem postmortems sem culpa",
	topic: "Tecnologia",
	minutes: 4,
	source: "PobreLingo Tech",
	summaryPt:
		"Depois de um incidente, muitos times escrevem um postmortem: o que aconteceu, o impacto, a causa raiz e as ações. A versão sem culpa foca no processo e não nas pessoas, porque quem tem medo de punição esconde informação, e sem informação o mesmo erro volta.",
	studyTipPt:
		"Repare nos verbos que descrevem processo em vez de pessoas: 'the alert didn't fire', 'the test was missing'. Tente reescrever uma falha recente do seu trabalho com essa estrutura, em inglês.",
	paragraphs: [
		{
			en: "When a system fails in production, the first job is to restore the service. Once customers can use the product again, many engineering teams write a postmortem, a short document that explains what happened and what will change.",
			pt: "Quando um sistema falha em produção, a primeira tarefa é restaurar o serviço. Quando os clientes conseguem usar o produto de novo, muitos times de engenharia escrevem um postmortem, um documento curto que explica o que aconteceu e o que vai mudar.",
		},
		{
			en: "A typical postmortem has a timeline, the impact on users, the root cause and a list of action items with owners. The timeline is often the most useful part, because it shows how long it took to notice the problem and to react.",
			pt: "Um postmortem típico tem uma linha do tempo, o impacto nos usuários, a causa raiz e uma lista de ações com responsáveis. A linha do tempo costuma ser a parte mais útil, porque mostra quanto tempo levou para perceber o problema e reagir.",
		},
		{
			en: "The key idea is that the document is blameless. Instead of asking who made the mistake, the team asks why the system allowed the mistake to reach users. A missing test or an alert that never fired is something the team can fix; a person who feels guilty is not.",
			pt: "A ideia central é que o documento não aponta culpados. Em vez de perguntar quem errou, o time pergunta por que o sistema deixou o erro chegar aos usuários. Um teste que faltava ou um alerta que nunca disparou é algo que o time consegue corrigir; uma pessoa que se sente culpada, não.",
		},
		{
			en: "This approach is not about being nice. People who are afraid of punishment tend to hide details, and without details the real cause stays hidden. When engineers feel safe, they share what they saw, including their own wrong guesses.",
			pt: "Essa abordagem não é sobre ser bonzinho. Quem tem medo de punição tende a esconder detalhes, e sem detalhes a causa real continua escondida. Quando os engenheiros se sentem seguros, eles contam o que viram, inclusive os próprios palpites errados.",
		},
		{
			en: "A postmortem only matters if the action items are done. Good teams review them a few weeks later and check whether the same kind of incident happened again. Over time, the document becomes a record of how the team learns.",
			pt: "Um postmortem só tem valor se as ações forem feitas. Bons times revisam essas ações algumas semanas depois e conferem se o mesmo tipo de incidente voltou. Com o tempo, o documento vira um registro de como o time aprende.",
		},
	],
	glossary: [
		{
			term: "restore",
			pt: "restaurar / reestabelecer",
			example: "Our first goal is to restore the service.",
		},
		{
			term: "root cause",
			pt: "causa raiz",
			example: "The root cause was a missing database index.",
		},
		{
			term: "action items",
			pt: "ações / itens de ação",
			example: "Each action item needs an owner and a date.",
		},
		{
			term: "blameless",
			pt: "sem culpa / sem apontar culpados",
			example: "We keep our postmortems blameless.",
		},
		{
			term: "fired",
			pt: "disparou (alerta)",
			example: "The alert never fired, so nobody noticed.",
		},
	],
	questions: [
		{
			id: "postmortem-q1",
			prompt: "What is the first job when a system fails?",
			options: [
				"To restore the service.",
				"To write the postmortem.",
				"To find who made the mistake.",
				"To plan the next release.",
			],
			answer: "To restore the service.",
			explanation:
				"O primeiro parágrafo diz que a prioridade é restaurar o serviço.",
		},
		{
			id: "postmortem-q2",
			prompt: "Why is the timeline often the most useful part?",
			options: [
				"It shows how long it took to notice and react.",
				"It lists the salaries of the team.",
				"It replaces the action items.",
				"It explains the product to customers.",
			],
			answer: "It shows how long it took to notice and react.",
			explanation: "O segundo parágrafo explica o valor da linha do tempo.",
		},
		{
			id: "postmortem-q3",
			prompt: "What question does a blameless postmortem ask?",
			options: [
				"Why did the system allow the mistake to reach users?",
				"Who should be punished?",
				"Which engineer is the fastest?",
				"How can we avoid writing documents?",
			],
			answer: "Why did the system allow the mistake to reach users?",
			explanation:
				"O terceiro parágrafo troca 'quem errou' por 'por que o sistema deixou'.",
		},
		{
			id: "postmortem-q4",
			prompt:
				"According to the article, what happens when people fear punishment?",
			options: [
				"They tend to hide details.",
				"They write longer documents.",
				"They fix bugs faster.",
				"They stop using alerts.",
			],
			answer: "They tend to hide details.",
			explanation:
				"O quarto parágrafo diz que o medo faz as pessoas esconderem detalhes.",
		},
	],
};
