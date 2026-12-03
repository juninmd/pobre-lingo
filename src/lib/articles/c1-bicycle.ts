import type { Article } from "./types";

export const bicycleArticle: Article = {
	id: "bicycle-history",
	level: "C1",
	title: "The Bicycle Changed Everything",
	titlePt: "A bicicleta mudou tudo",
	topic: "História",
	minutes: 4,
	source: "PobreLingo History",
	summaryPt:
		"Da draisienne de 1817 à safety bicycle dos anos 1890, a bicicleta deu mobilidade barata e liberdade de movimento às mulheres, influenciou roupas e debates sociais e pressionou por ruas melhores antes dos carros.",
	studyTipPt:
		"Datas organizam a cronologia. Faça uma linha do tempo mental (1817 → 1890s → hoje) e conte o texto a partir dela.",
	paragraphs: [
		{
			en: "The first bicycle, the draisienne, appeared in 1817. It had no pedals: riders pushed themselves along the ground.",
			pt: "A primeira bicicleta, a draisienne, surgiu em 1817. Não tinha pedais: os ciclistas se impulsionavam com os pés no chão.",
		},
		{
			en: "Pedals, chains, and rubber tyres arrived later. By the 1890s, the 'safety bicycle' had two equal wheels and a frame that looks familiar today.",
			pt: "Pedais, correntes e pneus de borracha vieram depois. Nos anos 1890, a 'safety bicycle' tinha duas rodas iguais e um quadro parecido com o de hoje.",
		},
		{
			en: "The bicycle was more than a machine. It gave working people cheap transport and gave women freedom of movement; in the 1890s, it influenced clothing and social debate.",
			pt: "A bicicleta era mais que uma máquina. Deu transporte barato aos trabalhadores e liberdade de movimento às mulheres; nos anos 1890, influenciou roupas e o debate social.",
		},
		{
			en: "Cities changed too. Cyclists campaigned for better roads long before cars dominated, and the bike remains the most efficient human-powered vehicle ever built.",
			pt: "As cidades também mudaram. Ciclistas lutaram por ruas melhores muito antes de os carros dominarem, e a bicicleta continua sendo o veículo movido a força humana mais eficiente já construído.",
		},
		{
			en: "Today the bicycle is having a second life. Cities are building protected lanes, e-bikes are making longer trips easier, and delivery riders depend on two wheels. The machine that once challenged the horse now challenges the car.",
			pt: "Hoje a bicicleta vive uma segunda vida. Cidades constroem faixas protegidas, e-bikes facilitam trajetos mais longos, e entregadores dependem de duas rodas. A máquina que um dia desafiou o cavalo agora desafia o carro.",
		},
	],
	glossary: [
		{
			term: "pedals",
			pt: "pedais",
			example: "The bike has new pedals.",
		},
		{
			term: "frame",
			pt: "quadro (da bicicleta)",
			example: "The frame is made of steel.",
		},
		{
			term: "freedom of movement",
			pt: "liberdade de movimento",
			example: "The bike gave her freedom of movement.",
		},
		{
			term: "efficient",
			pt: "eficiente",
			example: "Cycling is a very efficient way to travel.",
		},
	],
	questions: [
		{
			id: "bike-q1",
			prompt: "What was unusual about the draisienne?",
			options: [
				"It had no pedals.",
				"It had three wheels.",
				"It used an engine.",
				"It could fly.",
			],
			answer: "It had no pedals.",
			explanation:
				"O primeiro parágrafo diz que a draisienne não tinha pedais.",
		},
		{
			id: "bike-q2",
			prompt: "What defined the safety bicycle?",
			options: [
				"Two equal wheels and a familiar frame.",
				"One very large wheel.",
				"No wheels.",
				"A motor.",
			],
			answer: "Two equal wheels and a familiar frame.",
			explanation:
				"O segundo parágrafo descreve as duas rodas iguais e o quadro.",
		},
		{
			id: "bike-q3",
			prompt: "What social effect does the text mention?",
			options: [
				"It gave women freedom of movement.",
				"It ended all traffic.",
				"It replaced trains.",
				"It made cities smaller.",
			],
			answer: "It gave women freedom of movement.",
			explanation:
				"O terceiro parágrafo cita a liberdade de movimento das mulheres.",
		},
		{
			id: "bike-q4",
			prompt: "What did cyclists do before cars dominated?",
			options: [
				"They campaigned for better roads.",
				"They built airports.",
				"They banned walking.",
				"They invented cars.",
			],
			answer: "They campaigned for better roads.",
			explanation: "O último parágrafo fala da campanha por ruas melhores.",
		},
	],
};
