import type { CoachScenario } from "./types";

/** Situações do dia a dia (A1 e A2): frases curtas, uma ideia por frase. */
export const basicsScenarios: CoachScenario[] = [
	{
		id: "cafe-order",
		titlePt: "Pedir no café",
		titleEn: "Ordering at a café",
		goalPt:
			"Pedir uma bebida e uma comida, escolher o tamanho e pedir para viagem.",
		level: "A1",
		roleEn: "a friendly barista taking an order",
		openingEn: "Hi! Welcome to the Corner Café. What can I get you today?",
		scriptedEn: [
			"Sure. What size would you like: small, medium or large?",
			"Would you like anything to eat with that?",
			"For here or to go?",
			"Can I have your name for the cup, please?",
			"Anything else? We have fresh cookies today.",
		],
		phrases: [
			{
				en: "Could I have a latte, please?",
				pt: "Poderia me trazer um latte, por favor?",
			},
			{ en: "For here, please.", pt: "Para consumir aqui, por favor." },
			{ en: "How much is it?", pt: "Quanto custa?" },
		],
		words: [
			{ word: "to go", pt: "para viagem" },
			{ word: "medium", pt: "médio" },
			{ word: "receipt", pt: "recibo" },
			{ word: "change", pt: "troco" },
		],
		canDoPt: [
			"Consigo pedir uma bebida sem apontar para o cardápio.",
			"Consigo dizer o tamanho e se quero para viagem.",
			"Consigo entender o preço e pedir o troco.",
		],
	},
	{
		id: "introduce-yourself",
		titlePt: "Se apresentar",
		titleEn: "Introducing yourself",
		goalPt:
			"Falar seu nome, de onde você é, o que faz e o que gosta de fazer no tempo livre.",
		level: "A1",
		roleEn: "a new classmate meeting the student for the first time",
		openingEn:
			"Hey! I think we are in the same class. I'm Alex. What's your name?",
		scriptedEn: [
			"Nice to meet you! Where are you from?",
			"What do you do? Do you work or study?",
			"What do you like to do on weekends?",
			"Do you like living in your city?",
			"Cool! Do you want to practice English together sometime?",
		],
		phrases: [
			{ en: "I'm from Brazil.", pt: "Sou do Brasil." },
			{ en: "I work as a designer.", pt: "Trabalho como designer." },
			{
				en: "In my free time, I like cooking.",
				pt: "No meu tempo livre, gosto de cozinhar.",
			},
		],
		words: [
			{ word: "hometown", pt: "cidade natal" },
			{ word: "neighborhood", pt: "bairro" },
			{ word: "free time", pt: "tempo livre" },
			{ word: "get along", pt: "se dar bem" },
		],
		canDoPt: [
			"Consigo me apresentar em três frases.",
			"Consigo falar do meu trabalho ou dos meus estudos.",
			"Consigo fazer uma pergunta de volta para manter a conversa.",
		],
	},
	{
		id: "directions",
		titlePt: "Pedir direções",
		titleEn: "Asking for directions",
		goalPt:
			"Perguntar como chegar a um lugar, entender a resposta e confirmar o caminho.",
		level: "A1",
		roleEn: "a helpful local person on the street",
		openingEn: "Hi! You look a little lost. Are you looking for something?",
		scriptedEn: [
			"Do you know the name of the street?",
			"OK. Are you walking or going by bus?",
			"It's about ten minutes on foot. Do you want the short way?",
			"Go straight and turn left at the bank. Does that make sense?",
			"Can you repeat it back to me so I know you got it?",
		],
		phrases: [
			{
				en: "Excuse me, how do I get to the station?",
				pt: "Com licença, como chego à estação?",
			},
			{ en: "Is it far from here?", pt: "É longe daqui?" },
			{
				en: "Go straight and turn left.",
				pt: "Siga em frente e vire à esquerda.",
			},
		],
		words: [
			{ word: "block", pt: "quarteirão" },
			{ word: "corner", pt: "esquina" },
			{ word: "crosswalk", pt: "faixa de pedestres" },
			{ word: "on foot", pt: "a pé" },
		],
		canDoPt: [
			"Consigo pedir informações educadamente.",
			"Consigo entender esquerda, direita e em frente.",
			"Consigo repetir o caminho para confirmar.",
		],
	},
	{
		id: "hotel-checkin",
		titlePt: "Check-in no hotel",
		titleEn: "Checking in at a hotel",
		goalPt:
			"Confirmar a reserva, falar quantas noites vai ficar e perguntar sobre café da manhã e Wi-Fi.",
		level: "A2",
		roleEn: "a hotel receptionist checking in a guest",
		openingEn:
			"Good evening! Welcome to the Riverside Hotel. Do you have a reservation?",
		scriptedEn: [
			"Great. Could I see your passport, please?",
			"How many nights are you staying with us?",
			"Your room is on the third floor. Do you need help with your bags?",
			"Breakfast is from seven to ten. Anything else you'd like to know?",
			"Here is your key. Could you sign here, please?",
		],
		phrases: [
			{
				en: "I have a reservation under Silva.",
				pt: "Tenho uma reserva no nome Silva.",
			},
			{ en: "Is breakfast included?", pt: "O café da manhã está incluso?" },
			{
				en: "Could I have a late check-out?",
				pt: "Poderia fazer o check-out mais tarde?",
			},
		],
		words: [
			{ word: "key card", pt: "cartão-chave" },
			{ word: "included", pt: "incluso" },
			{ word: "floor", pt: "andar" },
			{ word: "luggage", pt: "bagagem" },
		],
		canDoPt: [
			"Consigo confirmar uma reserva com o meu nome.",
			"Consigo falar quantas noites vou ficar.",
			"Consigo perguntar sobre café da manhã e horários.",
		],
	},
	{
		id: "doctor-visit",
		titlePt: "Na consulta médica",
		titleEn: "At the doctor's office",
		goalPt:
			"Descrever sintomas, dizer há quanto tempo eles duram e entender a orientação.",
		level: "A2",
		roleEn: "a patient and kind doctor asking about symptoms",
		openingEn: "Hello, come in. What seems to be the problem today?",
		scriptedEn: [
			"How long have you had these symptoms?",
			"Does it hurt when you swallow or when you move?",
			"Have you taken any medicine for it?",
			"Any allergies I should know about?",
			"I'll give you a prescription. Do you have any questions?",
		],
		phrases: [
			{
				en: "I've had a sore throat for three days.",
				pt: "Estou com dor de garganta há três dias.",
			},
			{ en: "It hurts when I swallow.", pt: "Dói quando engulo." },
			{ en: "Do I need a prescription?", pt: "Preciso de receita?" },
		],
		words: [
			{ word: "symptom", pt: "sintoma" },
			{ word: "sore throat", pt: "dor de garganta" },
			{ word: "prescription", pt: "receita médica" },
			{ word: "appointment", pt: "consulta agendada" },
		],
		canDoPt: [
			"Consigo explicar onde dói e há quanto tempo.",
			"Consigo responder perguntas sobre remédios e alergias.",
			"Consigo entender a orientação do médico.",
		],
	},
];
