import type { CoachScenario } from "./types";

/** Situações de independência (B1): justificar, negociar e resolver problemas. */
export const intermediateScenarios: CoachScenario[] = [
	{
		id: "job-interview",
		titlePt: "Entrevista de emprego",
		titleEn: "Job interview",
		goalPt:
			"Falar de experiência com exemplos concretos, defender um ponto forte e fazer boas perguntas.",
		level: "B1",
		roleEn: "a friendly recruiter interviewing a candidate for an office job",
		openingEn:
			"Thanks for coming in today. Could you start by telling me a little about yourself?",
		scriptedEn: [
			"What made you apply for this role?",
			"Tell me about a project you are proud of.",
			"What is a weakness you are working on?",
			"How do you handle pressure and tight deadlines?",
			"Do you have any questions for me about the team?",
		],
		phrases: [
			{
				en: "I have three years of experience in customer support.",
				pt: "Tenho três anos de experiência em suporte ao cliente.",
			},
			{
				en: "For example, in my last job I reduced response time by 20%.",
				pt: "Por exemplo, no meu último emprego reduzi o tempo de resposta em 20%.",
			},
			{
				en: "Could you tell me more about the team?",
				pt: "Você poderia me contar mais sobre o time?",
			},
		],
		words: [
			{ word: "strength", pt: "ponto forte" },
			{ word: "deadline", pt: "prazo" },
			{ word: "achievement", pt: "conquista" },
			{ word: "onboarding", pt: "processo de integração" },
		],
		canDoPt: [
			"Consigo resumir minha trajetória em 60 segundos.",
			"Consigo dar um exemplo com resultado, não só uma opinião.",
			"Consigo fazer duas perguntas inteligentes ao recrutador.",
		],
	},
	{
		id: "airport-problem",
		titlePt: "Problema no aeroporto",
		titleEn: "Airport problem",
		goalPt:
			"Explicar um voo cancelado, pedir remarcação e perguntar sobre bagagem e compensação.",
		level: "B1",
		roleEn:
			"an airline service agent helping a passenger with a cancelled flight",
		openingEn:
			"Good afternoon. I understand your flight was cancelled. How can I help you?",
		scriptedEn: [
			"Which flight were you booked on?",
			"I can put you on the next flight tonight, but it has a stop. Is that OK?",
			"What about your checked bags? Did you already drop them off?",
			"Since the delay is more than four hours, you may be entitled to a meal voucher.",
			"Do you have a connecting flight after this one?",
		],
		phrases: [
			{
				en: "My flight was cancelled this morning.",
				pt: "Meu voo foi cancelado hoje de manhã.",
			},
			{
				en: "Could you rebook me on the earliest flight?",
				pt: "Você poderia me remarcar para o voo mais cedo?",
			},
			{ en: "What are my options?", pt: "Quais são as minhas opções?" },
		],
		words: [
			{ word: "rebook", pt: "remarcar" },
			{ word: "connecting flight", pt: "voo de conexão" },
			{ word: "voucher", pt: "voucher" },
			{ word: "compensation", pt: "compensação" },
		],
		canDoPt: [
			"Consigo explicar o problema em uma frase clara.",
			"Consigo comparar duas opções de remarcação.",
			"Consigo pedir voucher e confirmar a bagagem.",
		],
	},
	{
		id: "apartment-viewing",
		titlePt: "Visita a apartamento",
		titleEn: "Apartment viewing",
		goalPt:
			"Perguntar preço, contas inclusas, contrato e regras do prédio antes de decidir.",
		level: "B1",
		roleEn: "a landlord showing an apartment to a possible tenant",
		openingEn:
			"Hi! Come in, this is the apartment. It's a one-bedroom with a small balcony. What do you think?",
		scriptedEn: [
			"The rent is 1,200 a month. Does that fit your budget?",
			"Utilities are not included, but water is. Any questions about that?",
			"The contract is for one year. Is that a problem for you?",
			"There is a deposit of one month. Does that work?",
			"The building has quiet hours after ten. Is that OK for you?",
		],
		phrases: [
			{ en: "How much is the rent?", pt: "Quanto é o aluguel?" },
			{ en: "Are utilities included?", pt: "As contas estão inclusas?" },
			{
				en: "Could I see the contract before I decide?",
				pt: "Poderia ver o contrato antes de decidir?",
			},
		],
		words: [
			{ word: "rent", pt: "aluguel" },
			{ word: "deposit", pt: "caução" },
			{ word: "lease", pt: "contrato de locação" },
			{ word: "furnished", pt: "mobiliado" },
		],
		canDoPt: [
			"Consigo perguntar o que está incluso no aluguel.",
			"Consigo negociar uma condição do contrato.",
			"Consigo recusar com educação se não servir.",
		],
	},
	{
		id: "phone-booking",
		titlePt: "Ligar para remarcar",
		titleEn: "Rescheduling by phone",
		goalPt:
			"Resolver por telefone: identificar-se, explicar o motivo e combinar um novo horário.",
		level: "B1",
		roleEn: "a receptionist answering the phone at a dental clinic",
		openingEn: "Good morning, Bright Smile Dental. How can I help you?",
		scriptedEn: [
			"Of course. Could I have your name and date of birth, please?",
			"I see your appointment on Thursday at nine. What happened?",
			"I can offer Tuesday at two or Friday at ten. Which works better?",
			"Would you like a reminder by text message?",
			"Anything else I can help you with today?",
		],
		phrases: [
			{
				en: "I need to reschedule my appointment.",
				pt: "Preciso remarcar minha consulta.",
			},
			{
				en: "Something came up at work.",
				pt: "Surgiu um imprevisto no trabalho.",
			},
			{
				en: "Tuesday at two works for me.",
				pt: "Terça às duas funciona para mim.",
			},
		],
		words: [
			{ word: "reschedule", pt: "remarcar" },
			{ word: "appointment", pt: "consulta" },
			{ word: "reminder", pt: "lembrete" },
			{ word: "hold on", pt: "aguarde na linha" },
		],
		canDoPt: [
			"Consigo me identificar e explicar o motivo.",
			"Consigo escolher entre dois horários.",
			"Consigo confirmar o novo horário repetindo os dados.",
		],
	},
];
