import type { Story } from "./types";

/** B2: conflito de vizinhança — pedido específico, concessão e limites. */
export const neighborStory: Story = {
	id: "neighbor-noise",
	titlePt: "O barulho do vizinho",
	titleEn: "The neighbor's noise",
	level: "B2",
	descriptionPt:
		"Onze da noite, música alta no andar de cima e uma apresentação às oito. Negocie sem transformar o prédio em guerra.",
	emoji: "🎧",
	start: "start",
	phrases: [
		{
			en: "Could you lower it until midnight?",
			pt: "Você poderia baixar o volume até meia-noite?",
		},
		{
			en: "I have a presentation tomorrow morning.",
			pt: "Tenho uma apresentação amanhã de manhã.",
		},
		{
			en: "I'll talk to him tomorrow.",
			pt: "Vou falar com ele amanhã.",
		},
	],
	nodes: [
		{
			id: "start",
			en: "It's 11 pm. Loud music comes from the apartment above. You have a presentation at 8 am.",
			pt: "São 23h. Música alta vem do apartamento de cima. Você tem uma apresentação às 8h.",
			choices: [
				{
					id: "knock",
					en: "Knock and talk to him.",
					pt: "Bater e falar com ele.",
					next: "talk",
					feedbackPt:
						"Conversa direta, antes de escalar. Normalmente é o caminho mais rápido.",
					tone: "good",
				},
				{
					id: "manager",
					en: "Call the building manager.",
					pt: "Ligar para o síndico.",
					next: "manager",
					feedbackPt: "Resolve hoje, mas pode deixar uma tensão para amanhã.",
				},
				{
					id: "ceiling",
					en: "Bang on the ceiling.",
					pt: "Bater no teto.",
					next: "bang",
					feedbackPt:
						"Barulho por barulho raramente resolve — e ninguém sabe quem bateu.",
				},
			],
		},
		{
			id: "talk",
			speaker: "Lucas",
			en: "Sorry! It's my birthday. We'll finish soon, I promise.",
			pt: "Desculpa! É meu aniversário. Vamos terminar logo, prometo.",
			choices: [
				{
					id: "compromise",
					en: "Could you lower it until midnight? I have a presentation tomorrow.",
					pt: "Você poderia baixar o volume até meia-noite? Tenho uma apresentação amanhã.",
					next: "end-good",
					feedbackPt: "Pedido específico + motivo + prazo: é fácil dizer sim.",
					tone: "good",
				},
				{
					id: "insist",
					en: "Turn it off now. I don't care about your birthday.",
					pt: "Desliga agora. Não me importo com o seu aniversário.",
					next: "end-conflict",
					feedbackPt:
						"Você tem razão sobre o barulho, mas ataca a pessoa — e ganha um inimigo.",
				},
			],
		},
		{
			id: "manager",
			speaker: "Manager",
			en: "I'll call him. But next time, try talking to him first.",
			pt: "Vou ligar para ele. Mas, da próxima vez, tente falar com ele primeiro.",
			choices: [
				{
					id: "accept",
					en: "Thanks. I'll talk to him tomorrow.",
					pt: "Obrigado. Vou falar com ele amanhã.",
					next: "end-okay",
					feedbackPt:
						"Aceitar o conselho mantém a relação com o prédio saudável.",
					tone: "good",
				},
				{
					id: "complain",
					en: "That's your job, not mine.",
					pt: "Isso é seu trabalho, não meu.",
					next: "end-conflict",
					feedbackPt:
						"Tecnicamente verdade, mas queima a ponte com quem pode ajudar.",
				},
			],
		},
		{
			id: "bang",
			en: "The music gets louder. Nobody opens the door.",
			pt: "A música fica mais alta. Ninguém abre a porta.",
			choices: [
				{
					id: "knock-now",
					en: "Go up and knock.",
					pt: "Subir e bater.",
					next: "talk",
					feedbackPt: "Ainda dá tempo de trocar o barulho por uma conversa.",
					tone: "good",
				},
				{
					id: "tomorrow",
					en: "Use earplugs and talk tomorrow.",
					pt: "Usar protetores de ouvido e falar amanhã.",
					next: "end-lesson",
					feedbackPt: "Você dorme mal, mas evita uma discussão à meia-noite.",
				},
			],
		},
		{
			id: "end-good",
			ending: {
				titlePt: "Meia-noite combinada",
				summaryPt:
					"Você pediu um limite claro, explicou o motivo e deixou o vizinho manter a festa. Acordo bom para os dois lados.",
				good: true,
			},
			en: "The music drops. At midnight, silence. Lucas even texts “good luck tomorrow”.",
			pt: "A música baixa. À meia-noite, silêncio. Lucas ainda manda “boa sorte amanhã”.",
		},
		{
			id: "end-okay",
			ending: {
				titlePt: "Resolvido pelo síndico",
				summaryPt:
					"O barulho parou, mas a conversa ficou para depois. Funciona — só não constrói vizinhança.",
				good: true,
			},
			en: "The manager calls, the music stops. You sleep, and tomorrow you say hello first.",
			pt: "O síndico liga, a música para. Você dorme e, amanhã, cumprimenta primeiro.",
		},
		{
			id: "end-conflict",
			ending: {
				titlePt: "Silêncio e gelo",
				summaryPt:
					"Você conseguiu silêncio, mas criou um conflito. Da próxima vez, ataque o problema, não a pessoa.",
				good: false,
			},
			en: "The music stops. The elevator rides get very quiet for the next month.",
			pt: "A música para. As viagens de elevador ficam bem silenciosas no mês seguinte.",
		},
		{
			id: "end-lesson",
			ending: {
				titlePt: "Uma noite mal dormida",
				summaryPt:
					"Você evitou a conversa e perdeu o sono. Um pedido educado de 30 segundos teria resolvido.",
				good: false,
			},
			en: "You sleep badly and present with coffee. The talk is still waiting upstairs.",
			pt: "Você dorme mal e apresenta com café. A conversa continua esperando lá em cima.",
		},
	],
};
