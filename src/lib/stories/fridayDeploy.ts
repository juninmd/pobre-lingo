import { fridayDeployEndings } from "./fridayDeployEndings";
import type { Story } from "./types";

/** B1: deploy na sexta, produção quebrada e como comunicar sob pressão. */
export const fridayDeployStory: Story = {
	id: "friday-deploy",
	titlePt: "O deploy de sexta",
	titleEn: "The Friday deploy",
	level: "B1",
	descriptionPt:
		"Você fez deploy às 16h de uma sexta e o checkout começou a falhar. Cada mensagem sua muda o fim de semana da equipe.",
	emoji: "🚨",
	start: "alert",
	phrases: [
		{ en: "I'm on it.", pt: "Estou cuidando disso." },
		{
			en: "Let's roll back first and investigate later.",
			pt: "Vamos voltar a versão primeiro e investigar depois.",
		},
		{
			en: "The goal is to fix the process, not to blame someone.",
			pt: "O objetivo é corrigir o processo, não culpar alguém.",
		},
	],
	nodes: [
		{
			id: "alert",
			speaker: "Alert bot",
			en: "Error rate on checkout is 18%. It started at 4:05 p.m., right after the latest deploy.",
			pt: "A taxa de erro no checkout está em 18%. Começou às 16h05, logo depois do último deploy.",
			choices: [
				{
					id: "ack",
					en: "I'm on it. I deployed at 4 p.m., so it's probably my change.",
					pt: "Estou cuidando disso. Fiz deploy às 16h, então provavelmente é a minha mudança.",
					next: "triage",
					feedbackPt:
						"Você assume o alerta e já dá a pista mais útil: o horário do deploy.",
					tone: "good",
				},
				{
					id: "wait",
					en: "It's probably a glitch. I'll check after the meeting.",
					pt: "Deve ser instabilidade. Vejo depois da reunião.",
					next: "late",
					feedbackPt:
						"Adiar um alerta de produção deixa clientes sem conseguir comprar.",
				},
			],
		},
		{
			id: "triage",
			speaker: "Tech lead",
			en: "Thanks. Do we roll back, or do you think you can fix it forward?",
			pt: "Valeu. Fazemos rollback ou você acha que consegue corrigir para a frente?",
			choices: [
				{
					id: "rollback",
					en: "Let's roll back first and investigate later.",
					pt: "Vamos fazer rollback primeiro e investigar depois.",
					next: "postmortem",
					feedbackPt:
						"Rollback primeiro: o cliente volta a comprar enquanto você investiga com calma.",
					tone: "good",
				},
				{
					id: "hotfix",
					en: "I think I know the bug. Give me twenty minutes for a hotfix.",
					pt: "Acho que sei o bug. Me dá vinte minutos para um hotfix.",
					next: "hotfix-failed",
					feedbackPt:
						"Corrigir sob pressão é arriscado: cada minuto ainda tem clientes falhando.",
				},
			],
		},
		{
			id: "hotfix-failed",
			speaker: "Tech lead",
			en: "The hotfix didn't work. The error rate is now 25%. What's the plan?",
			pt: "O hotfix não funcionou. A taxa de erro agora está em 25%. Qual é o plano?",
			choices: [
				{
					id: "admit",
					en: "You're right, let's roll back now. I should have done that first.",
					pt: "Você tem razão, vamos fazer rollback agora. Eu devia ter feito isso primeiro.",
					next: "postmortem",
					feedbackPt:
						"Admitir o erro rápido e mudar de rota é o que a equipe mais valoriza.",
					tone: "good",
				},
				{
					id: "insist",
					en: "Just ten more minutes. I'm really close.",
					pt: "Só mais dez minutos. Estou quase lá.",
					next: "long-night",
					feedbackPt:
						"Insistir na mesma saída prolonga o incidente e cansa todo mundo.",
				},
			],
		},
		{
			id: "postmortem",
			speaker: "Manager",
			en: "Checkout is back to normal. Can you write the postmortem for Monday?",
			pt: "O checkout voltou ao normal. Você pode escrever o postmortem para segunda?",
			choices: [
				{
					id: "blameless",
					en: "Sure. The goal is to fix the process, not to blame someone.",
					pt: "Claro. O objetivo é corrigir o processo, não culpar alguém.",
					next: "good-end",
					feedbackPt:
						"Postmortem sem culpa faz as pessoas contarem o que realmente aconteceu.",
					tone: "good",
				},
				{
					id: "blame",
					en: "Sure, but QA should have caught this bug.",
					pt: "Claro, mas o QA devia ter pegado esse bug.",
					next: "blame-end",
					feedbackPt:
						"Apontar culpados fecha a conversa e esconde a causa raiz.",
				},
			],
		},
		...fridayDeployEndings,
	],
};
