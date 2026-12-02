import type { CoachScenario } from "./types";

/** Situações de fluência (B2 e C1): argumentar, negociar e defender uma posição. */
export const advancedScenarios: CoachScenario[] = [
	{
		id: "team-meeting",
		titlePt: "Reunião de trabalho",
		titleEn: "Team stand-up meeting",
		goalPt:
			"Dar status do projeto, apontar um bloqueio e propor um próximo passo em 90 segundos.",
		level: "B2",
		roleEn: "a project lead running a short team meeting",
		openingEn:
			"Morning, everyone. Let's keep this short. How is your part of the project going?",
		scriptedEn: [
			"What is the main blocker right now?",
			"We need the report by Friday. Is that realistic?",
			"If the API is late, what is your plan B?",
			"Does anyone depend on your work before Thursday?",
			"What do you need from me to move faster?",
		],
		phrases: [
			{
				en: "I'm on track with the design, but the API is blocking me.",
				pt: "Estou dentro do prazo no design, mas a API está me bloqueando.",
			},
			{
				en: "I suggest we ship the core flow first.",
				pt: "Sugiro entregar o fluxo principal primeiro.",
			},
			{
				en: "I can have a draft ready by Thursday.",
				pt: "Consigo ter um rascunho pronto até quinta.",
			},
		],
		words: [
			{ word: "on track", pt: "dentro do prazo" },
			{ word: "blocker", pt: "impedimento" },
			{ word: "scope", pt: "escopo" },
			{ word: "trade-off", pt: "trade-off / troca" },
		],
		canDoPt: [
			"Consigo dar status em três frases, sem rodeios.",
			"Consigo nomear o bloqueio e propor a saída.",
			"Consigo negociar prazo sem prometer o impossível.",
		],
	},
	{
		id: "complaint-refund",
		titlePt: "Reclamação e reembolso",
		titleEn: "Complaint and refund",
		goalPt:
			"Reclamar de um produto com defeito, pedir reembolso e escalar com firmeza e educação.",
		level: "B2",
		roleEn: "a customer service agent handling a refund request",
		openingEn:
			"Hello, thanks for calling. I understand there is an issue with your order. Could you tell me what happened?",
		scriptedEn: [
			"When did you buy it, and do you have the receipt?",
			"I can offer a replacement. Would that work for you?",
			"I understand, but our policy is a store credit after 30 days.",
			"What outcome would be fair for you?",
			"I'll escalate this to my manager. Can I put you on hold for a minute?",
		],
		phrases: [
			{
				en: "The headphones stopped working after two weeks.",
				pt: "Os fones pararam de funcionar depois de duas semanas.",
			},
			{
				en: "I'd like a refund rather than a replacement.",
				pt: "Eu gostaria de um reembolso em vez de uma troca.",
			},
			{
				en: "I appreciate the policy, but the product is faulty.",
				pt: "Entendo a política, mas o produto tem defeito.",
			},
		],
		words: [
			{ word: "refund", pt: "reembolso" },
			{ word: "faulty", pt: "com defeito" },
			{ word: "receipt", pt: "recibo" },
			{ word: "escalate", pt: "escalar para um superior" },
		],
		canDoPt: [
			"Consigo descrever o defeito com fatos e datas.",
			"Consigo discordar da política sem perder a educação.",
			"Consigo pedir para falar com um gerente.",
		],
	},
	{
		id: "salary-negotiation",
		titlePt: "Negociar salário",
		titleEn: "Salary negotiation",
		goalPt:
			"Apresentar uma faixa salarial com justificativa, negociar o pacote total e fechar com clareza.",
		level: "C1",
		roleEn: "a hiring manager discussing an offer with a candidate",
		openingEn:
			"We're excited to move forward. The offer is 8,000 a month. How does that sound to you?",
		scriptedEn: [
			"Thank you for being direct. What range did you have in mind?",
			"The budget is tight, but we can discuss a sign-on bonus. Would that help?",
			"Besides salary, what matters most to you in this offer?",
			"If we meet you halfway, would you accept today?",
			"What would you need to feel confident saying yes?",
		],
		phrases: [
			{
				en: "Based on my experience and the market, I was expecting something closer to 11,000.",
				pt: "Com base na minha experiência e no mercado, eu esperava algo mais perto de 11 mil.",
			},
			{
				en: "I'd like to look at the total package, not only the base salary.",
				pt: "Gostaria de olhar o pacote total, não só o salário base.",
			},
			{
				en: "If we can agree on that, I'm ready to sign today.",
				pt: "Se conseguirmos fechar nesse valor, estou pronto para assinar hoje.",
			},
		],
		words: [
			{ word: "range", pt: "faixa (de valores)" },
			{ word: "sign-on bonus", pt: "bônus de contratação" },
			{ word: "equity", pt: "participação na empresa" },
			{ word: "leverage", pt: "poder de negociação" },
		],
		canDoPt: [
			"Consigo dizer um número com justificativa, sem pedir desculpas.",
			"Consigo trocar salário por outro benefício.",
			"Consigo fechar ou encerrar a conversa com respeito.",
		],
	},
	{
		id: "debate-remote-work",
		titlePt: "Debate: trabalho remoto",
		titleEn: "Debate: remote work",
		goalPt:
			"Defender uma tese, reconhecer o argumento oposto e concluir com uma concessão equilibrada.",
		level: "C1",
		roleEn: "a friendly debate partner who disagrees and argues back",
		openingEn:
			"I think companies should bring everyone back to the office. Remote work kills collaboration. Convince me otherwise.",
		scriptedEn: [
			"That's idealistic. What about new employees who need mentorship?",
			"You mentioned productivity. Do you have evidence, or is that a feeling?",
			"If I accept your point, how would you solve the isolation problem?",
			"Let's say I agree in part. What would a good hybrid policy look like?",
			"Give me your strongest argument in one sentence.",
		],
		phrases: [
			{
				en: "I take your point, but the evidence points the other way.",
				pt: "Entendo o seu ponto, mas as evidências apontam para o outro lado.",
			},
			{
				en: "That's true to some extent, although it depends on the role.",
				pt: "Isso é verdade até certo ponto, embora dependa da função.",
			},
			{
				en: "On balance, I'd argue for a hybrid model with clear rules.",
				pt: "No geral, eu defenderia um modelo híbrido com regras claras.",
			},
		],
		words: [
			{ word: "on balance", pt: "no geral" },
			{ word: "counterargument", pt: "contra-argumento" },
			{ word: "to some extent", pt: "até certo ponto" },
			{ word: "trade-off", pt: "troca / contrapartida" },
		],
		canDoPt: [
			"Consigo resumir a tese oposta antes de rebater.",
			"Consigo ceder em um ponto sem perder o argumento.",
			"Consigo concluir com uma proposta concreta.",
		],
	},
];
