import type { StoryNode } from "./types";

/** Finais de "O deploy de sexta": um bom e três de aprendizado. */
export const fridayDeployEndings: StoryNode[] = [
	{
		id: "good-end",
		en: "On Monday, the team reads your postmortem and agrees on two actions: a canary deploy and no big releases after 3 p.m. on Fridays.",
		pt: "Na segunda, a equipe lê o seu postmortem e combina duas ações: deploy canário e nada de release grande depois das 15h na sexta.",
		ending: {
			titlePt: "Incidente bem resolvido",
			summaryPt:
				"Você assumiu o alerta, priorizou o cliente e transformou o erro em melhoria de processo.",
			good: true,
		},
	},
	{
		id: "late",
		en: "Forty minutes later, support has two hundred complaints, and your manager is asking who deployed on a Friday.",
		pt: "Quarenta minutos depois, o suporte tem duzentas reclamações e o seu gerente pergunta quem fez deploy numa sexta.",
		ending: {
			titlePt: "Alerta ignorado",
			summaryPt:
				"Em incidente, responder rápido com 'I'm on it' vale mais do que ter a resposta pronta.",
			good: false,
		},
	},
	{
		id: "long-night",
		en: "At 9 p.m., the team finally rolls back. Everyone is tired, and nobody is sure what went wrong.",
		pt: "Às 21h, a equipe finalmente faz rollback. Todos estão cansados e ninguém sabe ao certo o que deu errado.",
		ending: {
			titlePt: "Uma noite longa",
			summaryPt: "Saber dizer 'let's roll back' cedo poupa horas de incidente.",
			good: false,
		},
	},
	{
		id: "blame-end",
		en: "The QA team feels attacked, the meeting gets tense, and the real cause, a missing test for empty carts, stays hidden.",
		pt: "O time de QA se sente atacado, a reunião fica tensa e a causa real, um teste faltando para carrinho vazio, continua escondida.",
		ending: {
			titlePt: "Culpa no lugar da causa",
			summaryPt:
				"Em postmortem, fale do processo ('we didn't have a test for...') e não das pessoas.",
			good: false,
		},
	},
];
