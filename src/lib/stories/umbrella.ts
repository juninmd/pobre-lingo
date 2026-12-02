import type { Story } from "./types";

/** A2: resolver um mal-entendido pequeno com educação. */
export const umbrellaStory: Story = {
	id: "umbrella-mixup",
	titlePt: "O guarda-chuva trocado",
	titleEn: "The umbrella mix-up",
	level: "A2",
	descriptionPt:
		"Um café em Dublin, chuva e dois guarda-chuvas iguais. Voltar para casa seco depende de uma frase educada.",
	emoji: "☔",
	start: "start",
	phrases: [
		{
			en: "I think that's my umbrella.",
			pt: "Acho que esse guarda-chuva é meu.",
		},
		{ en: "Mine has a red handle.", pt: "O meu tem o cabo vermelho." },
		{ en: "No problem. It happens.", pt: "Sem problema. Acontece." },
	],
	nodes: [
		{
			id: "start",
			en: "It is raining hard in Dublin. You are leaving a café when a woman picks up an umbrella just like yours.",
			pt: "Está chovendo forte em Dublin. Você está saindo de um café quando uma mulher pega um guarda-chuva igual ao seu.",
			choices: [
				{
					id: "speak",
					en: "Excuse me, I think that's my umbrella.",
					pt: "Com licença, acho que esse guarda-chuva é meu.",
					next: "check",
					feedbackPt:
						"Direto e educado: você abre a conversa sem acusar ninguém.",
					tone: "good",
				},
				{
					id: "silent",
					en: "Say nothing and leave.",
					pt: "Não dizer nada e ir embora.",
					next: "wet",
					feedbackPt:
						"Evitar o conflito sai caro: você entrega o seu guarda-chuva.",
				},
			],
		},
		{
			id: "check",
			speaker: "Maya",
			en: "Oh! Are you sure? They really look the same.",
			pt: "Ah! Tem certeza? Eles são realmente iguais.",
			choices: [
				{
					id: "handle",
					en: "Mine has a red handle. Look.",
					pt: "O meu tem o cabo vermelho. Olha.",
					next: "reunited",
					feedbackPt: "Você mostra um detalhe concreto em vez de discutir.",
					tone: "good",
				},
				{
					id: "doubt",
					en: "Maybe I'm wrong. Sorry!",
					pt: "Talvez eu esteja enganado. Desculpa!",
					next: "wet",
					feedbackPt:
						"Recuar sem checar deixa a dúvida — e o guarda-chuva — com ela.",
				},
			],
		},
		{
			id: "reunited",
			speaker: "Maya",
			en: "You're right, I'm so sorry! Here you go.",
			pt: "Você está certo, me desculpe! Aqui está.",
			choices: [
				{
					id: "kind",
					en: "No problem. It happens.",
					pt: "Sem problema. Acontece.",
					next: "end-good",
					feedbackPt: "Você encerra o assunto e mantém o clima leve.",
					tone: "good",
				},
				{
					id: "lecture",
					en: "You should check before you take things.",
					pt: "Você deveria conferir antes de pegar as coisas.",
					next: "end-awkward",
					feedbackPt: "O guarda-chuva volta, mas o clima fica pesado.",
				},
			],
		},
		{
			id: "wet",
			en: "The woman leaves with your umbrella. Ten minutes later, you are wet at the bus stop.",
			pt: "A mulher vai embora com o seu guarda-chuva. Dez minutos depois, você está molhado no ponto de ônibus.",
			choices: [
				{
					id: "follow",
					en: "Follow her to the bus stop.",
					pt: "Seguir ela até o ponto de ônibus.",
					next: "chase",
					feedbackPt: "Ainda dá tempo: ela está esperando o ônibus.",
				},
				{
					id: "home",
					en: "Go home and forget it.",
					pt: "Ir para casa e esquecer.",
					next: "end-lesson",
					feedbackPt: "Você chega em casa molhado, mas com uma lição.",
				},
			],
		},
		{
			id: "chase",
			speaker: "Maya",
			en: "Hey… did you follow me? I'm sorry, is this yours?",
			pt: "Ei… você me seguiu? Desculpe, isso é seu?",
			choices: [
				{
					id: "polite",
					en: "Yes. The red handle. No worries.",
					pt: "Sim. O cabo vermelho. Sem problemas.",
					next: "end-good",
					feedbackPt: "Firme no fato, gentil na forma.",
					tone: "good",
				},
				{
					id: "angry",
					en: "You took it without asking!",
					pt: "Você pegou sem perguntar!",
					next: "end-awkward",
					feedbackPt: "Verdade, mas o tom transforma um acidente em briga.",
				},
			],
		},
		{
			id: "end-good",
			ending: {
				titlePt: "Seco e tranquilo",
				summaryPt:
					"Você recuperou o guarda-chuva com uma frase educada e um detalhe concreto. É assim que se resolve um mal-entendido sem criar outro.",
				good: true,
			},
			en: "You walk home dry, and Maya even smiles. Small talk, big result.",
			pt: "Você volta para casa seco, e Maya até sorri. Conversa pequena, resultado grande.",
		},
		{
			id: "end-awkward",
			ending: {
				titlePt: "Certo, mas tenso",
				summaryPt:
					"Você recuperou o que era seu, mas o tom deixou um clima ruim. A lição: o fato já bastava.",
				good: false,
			},
			en: "You get the umbrella back, but the silence on the walk home is loud.",
			pt: "Você recupera o guarda-chuva, mas o silêncio no caminho de casa é alto.",
		},
		{
			id: "end-lesson",
			ending: {
				titlePt: "Molhado, mas experiente",
				summaryPt:
					"Você perdeu o guarda-chuva, mas aprendeu a conferir o seu e a falar antes de perder algo.",
				good: false,
			},
			en: "You arrive home wet. Next time, you will check the handle before you leave.",
			pt: "Você chega em casa molhado. Da próxima vez, vai conferir o cabo antes de sair.",
		},
	],
};
