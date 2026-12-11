import type { CoachScenario } from "./types";

/** Situações de dev sob pressão: incidente em produção e entrevista técnica. */
export const devOpsScenarios: CoachScenario[] = [
	{
		id: "incident-call",
		titlePt: "Chamada de incidente",
		titleEn: "Report status during a production incident",
		goalPt:
			"Dizer o que está quebrado, o impacto, o que você já tentou e o próximo passo, sem enrolar.",
		level: "B2",
		roleEn:
			"an incident commander on a call while the checkout is failing in production",
		openingEn:
			"Okay, thanks for joining. Customers can't finish their orders. What do we know so far?",
		scriptedEn: [
			"When did the errors start, and did anything get deployed around that time?",
			"How many users are affected right now?",
			"Should we roll back or try a hotfix?",
			"Who needs to be informed, and what should we tell them?",
			"When will you give the next update?",
		],
		phrases: [
			{
				en: "The error rate went up right after the 2 p.m. deploy.",
				pt: "A taxa de erro subiu logo depois do deploy das 14h.",
			},
			{
				en: "I suggest we roll back first and investigate later.",
				pt: "Sugiro fazer rollback primeiro e investigar depois.",
			},
			{
				en: "I'll post the next update in fifteen minutes.",
				pt: "Vou postar a próxima atualização em quinze minutos.",
			},
		],
		words: [
			{ word: "outage", pt: "queda / indisponibilidade" },
			{ word: "to roll back", pt: "voltar a versão anterior" },
			{ word: "root cause", pt: "causa raiz" },
			{ word: "on-call", pt: "de plantão" },
		],
		canDoPt: [
			"Consigo dar status de incidente em frases curtas.",
			"Consigo defender o rollback antes da investigação.",
			"Consigo combinar quando e para quem vai a próxima atualização.",
		],
	},
	{
		id: "tech-interview",
		titlePt: "Entrevista técnica",
		titleEn: "Explain a system you built in a technical interview",
		goalPt:
			"Descrever um sistema que você construiu, as escolhas que fez e o que mudaria hoje.",
		level: "C1",
		roleEn:
			"an engineering manager running a system design interview for a senior role",
		openingEn:
			"Thanks for your time today. Tell me about a system you designed or helped to build.",
		scriptedEn: [
			"What were the main trade-offs you had to make?",
			"How did the system behave when traffic grew?",
			"Tell me about something that went wrong and how you fixed it.",
			"How did you monitor it in production?",
			"If you could start again, what would you do differently?",
		],
		phrases: [
			{
				en: "We chose a queue because the payment provider was slow and unreliable.",
				pt: "Escolhemos uma fila porque o provedor de pagamento era lento e instável.",
			},
			{
				en: "The trade-off was more complexity in exchange for resilience.",
				pt: "A troca foi mais complexidade em troca de resiliência.",
			},
			{
				en: "Looking back, I would have added monitoring much earlier.",
				pt: "Olhando para trás, eu teria colocado monitoramento bem antes.",
			},
		],
		words: [
			{ word: "trade-off", pt: "troca / custo-benefício" },
			{ word: "bottleneck", pt: "gargalo" },
			{ word: "to scale", pt: "escalar / aguentar mais carga" },
			{ word: "resilience", pt: "resiliência" },
		],
		canDoPt: [
			"Consigo explicar uma arquitetura do começo ao fim.",
			"Consigo nomear as trocas que fiz e por quê.",
			"Consigo contar um erro e o que aprendi com ele.",
		],
	},
];
