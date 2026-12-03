import type { Article } from "./types";

export const plasticArticle: Article = {
	id: "ocean-plastic",
	level: "B2",
	title: "The Ocean's Plastic Problem",
	titlePt: "O problema do plástico no oceano",
	topic: "Meio ambiente",
	minutes: 4,
	source: "PobreLingo Environment",
	summaryPt:
		"Milhões de toneladas de plástico chegam ao oceano por ano. Sol e ondas transformam parte dele em microplásticos, que entram na cadeia alimentar. Limpeza ajuda, mas reduzir produção e repensar o design são apontados como a solução real.",
	studyTipPt:
		"Artigos B2 repetem termos técnicos. Anote as palavras que aparecem mais de uma vez: elas revelam o argumento central.",
	paragraphs: [
		{
			en: "Every year, millions of tonnes of plastic reach the ocean. Some comes from rivers; some is lost at sea.",
			pt: "Todo ano, milhões de toneladas de plástico chegam ao oceano. Parte vem dos rios; parte se perde no mar.",
		},
		{
			en: "Sun and waves break plastic into tiny pieces called microplastics. Fish eat them, and the plastic can enter the food chain.",
			pt: "Sol e ondas quebram o plástico em pedaços minúsculos chamados microplásticos. Peixes os comem, e o plástico pode entrar na cadeia alimentar.",
		},
		{
			en: "Cleanup projects remove some plastic, but they cannot keep up with the flow. Researchers argue that the real solution is to produce and use less plastic.",
			pt: "Projetos de limpeza removem parte do plástico, mas não conseguem acompanhar o volume. Pesquisadores defendem que a solução real é produzir e usar menos plástico.",
		},
		{
			en: "Countries are negotiating a global plastics treaty. The debate is not only about waste, but about design: products that last, can be repaired, and are easy to recycle.",
			pt: "Países negociam um tratado global sobre plásticos. O debate não é só sobre lixo, mas sobre design: produtos que duram, podem ser consertados e são fáceis de reciclar.",
		},
		{
			en: "Recycling is useful, but it is not a magic solution. Many plastics are hard to separate, and each cycle produces lower-quality material. Reduction at the source — fewer single-use items, refill systems, better packaging — avoids the problem before it starts.",
			pt: "Reciclar é útil, mas não é solução mágica. Muitos plásticos são difíceis de separar, e cada ciclo gera material de qualidade inferior. Reduzir na origem — menos itens de uso único, sistemas de refil, embalagens melhores — evita o problema antes de ele começar.",
		},
	],
	glossary: [
		{
			term: "tonnes",
			pt: "toneladas",
			example: "The ship carries 2,000 tonnes of cargo.",
		},
		{
			term: "microplastics",
			pt: "microplásticos",
			example: "Microplastics are found in rivers and oceans.",
		},
		{
			term: "food chain",
			pt: "cadeia alimentar",
			example: "Plastic can move up the food chain.",
		},
		{
			term: "treaty",
			pt: "tratado / acordo internacional",
			example: "The countries signed a climate treaty.",
		},
	],
	questions: [
		{
			id: "plastic-q1",
			prompt: "Where does ocean plastic come from, according to the text?",
			options: [
				"Rivers and losses at sea.",
				"Only volcanoes.",
				"Only rain.",
				"Only fish.",
			],
			answer: "Rivers and losses at sea.",
			explanation: "O primeiro parágrafo cita rios e perdas no mar.",
		},
		{
			id: "plastic-q2",
			prompt: "What are microplastics?",
			options: [
				"Tiny pieces of broken plastic.",
				"A type of fish.",
				"A cleaning product.",
				"A kind of wave.",
			],
			answer: "Tiny pieces of broken plastic.",
			explanation: "O texto define microplásticos como pedaços minúsculos.",
		},
		{
			id: "plastic-q3",
			prompt: "Why are cleanup projects not enough?",
			options: [
				"They cannot keep up with the flow of plastic.",
				"They are illegal.",
				"They cost nothing.",
				"They clean the air, not the water.",
			],
			answer: "They cannot keep up with the flow of plastic.",
			explanation:
				"O terceiro parágrafo diz que a limpeza não acompanha o volume.",
		},
		{
			id: "plastic-q4",
			prompt: "What is the treaty debate mainly about?",
			options: [
				"Design, durability, repair, and recycling.",
				"Only beach cleaning.",
				"Only fishing rights.",
				"Only tourism.",
			],
			answer: "Design, durability, repair, and recycling.",
			explanation:
				"O último parágrafo fala de design, durabilidade, conserto e reciclagem.",
		},
	],
};
