import type { Story } from "./types";

/** B1: entrevista, imprevisto e a diferença entre estrutura e improviso. */
export const interviewStory: Story = {
	id: "rescheduled-interview",
	titlePt: "A entrevista remarcada",
	titleEn: "The rescheduled interview",
	level: "B1",
	descriptionPt:
		"Você chega para a entrevista e descobre que ela foi para o online. O que você faz nos próximos 20 minutos decide o resultado.",
	emoji: "💼",
	start: "start",
	phrases: [
		{
			en: "I didn't receive any email.",
			pt: "Eu não recebi nenhum e-mail.",
		},
		{
			en: "I'll take the 20 minutes.",
			pt: "Aceito os 20 minutos.",
		},
		{
			en: "Could you check if it bounced?",
			pt: "Você poderia verificar se o e-mail voltou?",
		},
	],
	nodes: [
		{
			id: "start",
			speaker: "Receptionist",
			en: "I'm sorry, your interview was moved online. Didn't you get the email?",
			pt: "Sinto muito, sua entrevista foi transferida para o online. Você não recebeu o e-mail?",
			choices: [
				{
					id: "explain",
					en: "I didn't receive any email. Could you check if it bounced?",
					pt: "Não recebi nenhum e-mail. Você poderia verificar se ele voltou?",
					next: "check",
					feedbackPt:
						"Você pede uma verificação em vez de aceitar a culpa que não é sua.",
					tone: "good",
				},
				{
					id: "leave",
					en: "Oh. OK, I'll go home.",
					pt: "Ah. Tudo bem, vou para casa.",
					next: "lost",
					feedbackPt:
						"Ir embora sem tentar resolver encerra a conversa cedo demais.",
				},
			],
		},
		{
			id: "check",
			speaker: "Receptionist",
			en: "You're right, it bounced. I can ask the manager to see you now, but only for 20 minutes.",
			pt: "Você tem razão, o e-mail voltou. Posso pedir ao gerente para te atender agora, mas só por 20 minutos.",
			choices: [
				{
					id: "now",
					en: "I'll take the 20 minutes. Thank you.",
					pt: "Aceito os 20 minutos. Obrigado.",
					next: "short",
					feedbackPt:
						"Aceitar o tempo curto mostra flexibilidade e resolve o problema.",
					tone: "good",
				},
				{
					id: "later",
					en: "I'd rather reschedule for a full interview.",
					pt: "Prefiro remarcar para uma entrevista completa.",
					next: "reschedule",
					feedbackPt:
						"Também é legítimo: você protege a sua chance de mostrar tudo.",
				},
			],
		},
		{
			id: "short",
			speaker: "Manager",
			en: "We only have 20 minutes. Tell me about yourself.",
			pt: "Temos só 20 minutos. Fale sobre você.",
			choices: [
				{
					id: "structured",
					en: "I have three years in support. Last year I cut our response time by 20%.",
					pt: "Tenho três anos em suporte. No ano passado reduzi nosso tempo de resposta em 20%.",
					next: "end-good",
					feedbackPt:
						"Experiência + resultado concreto: o recrutador retém algo.",
					tone: "good",
				},
				{
					id: "ramble",
					en: "Well, I've done many things… it's a long story.",
					pt: "Bem, já fiz muitas coisas… é uma longa história.",
					next: "end-lesson",
					feedbackPt: "Sem estrutura, o tempo curto vira tempo perdido.",
				},
			],
		},
		{
			id: "reschedule",
			speaker: "Manager",
			en: "That's fair. Can you come Thursday at ten?",
			pt: "É justo. Você pode vir quinta às dez?",
			choices: [
				{
					id: "confirm",
					en: "Thursday at ten works. I'll confirm by email.",
					pt: "Quinta às dez funciona. Vou confirmar por e-mail.",
					next: "end-okay",
					feedbackPt: "Você confirma, repete o horário e fecha o combinado.",
					tone: "good",
				},
				{
					id: "vague",
					en: "I think so. I'll let you know.",
					pt: "Acho que sim. Vou te avisar.",
					next: "end-lesson",
					feedbackPt: "Resposta vaga deixa a entrevista em risco.",
				},
			],
		},
		{
			id: "lost",
			ending: {
				titlePt: "Sem tentar",
				summaryPt:
					"Você foi embora sem resolver o imprevisto. A lição é simples: confirme o horário antes e, se algo mudar, peça uma verificação.",
				good: false,
			},
			speaker: "Manager",
			en: "Leaving without trying? I'm sorry, we filled the role an hour ago.",
			pt: "Indo embora sem tentar? Sinto muito, preenchemos a vaga uma hora atrás.",
		},
		{
			id: "end-good",
			ending: {
				titlePt: "Contratado pela clareza",
				summaryPt:
					"Você resolveu o imprevisto, aceitou o tempo curto e respondeu com estrutura. Duas frases fizeram o trabalho de dez.",
				good: true,
			},
			en: "The manager writes one note: “Clear, concrete, calm.” You leave with a next step.",
			pt: "O gerente anota: “Claro, concreto, calmo.” Você sai com um próximo passo.",
		},
		{
			id: "end-okay",
			ending: {
				titlePt: "Remarcado com classe",
				summaryPt:
					"Você não aceitou menos do que precisava, mas confirmou o novo horário e repetiu os dados. Entrevista garantida.",
				good: true,
			},
			en: "Thursday at ten is in the calendar, confirmed twice. No drama, no lost chance.",
			pt: "Quinta às dez está na agenda, confirmado duas vezes. Sem drama e sem chance perdida.",
		},
		{
			id: "end-lesson",
			ending: {
				titlePt: "A lição do e-mail",
				summaryPt:
					"Faltou confirmação ou estrutura. A próxima entrevista começa antes: confirme o horário e prepare uma resposta de 60 segundos.",
				good: false,
			},
			en: "The role goes to someone else. You keep the lesson: confirm and prepare.",
			pt: "A vaga vai para outra pessoa. Você fica com a lição: confirme e prepare.",
		},
	],
};
