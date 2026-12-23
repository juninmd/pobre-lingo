import type { FalseFriendItem } from "./quiz";

/**
 * Falsos amigos que mais pegam quem fala português: a frase em português, a
 * tradução certa e a "armadilha" que soa parecida mas quer dizer outra coisa.
 */
export const falseFriendItems: FalseFriendItem[] = [
	{
		id: "pretend",
		pt: "Eu pretendo estudar fora no ano que vem.",
		right: "I intend to study abroad next year.",
		trap: "I pretend to study abroad next year.",
		tip: "Pretend é fingir. Pretender (ter a intenção) é intend ou plan to.",
	},
	{
		id: "actually",
		pt: "Atualmente eu moro em Belo Horizonte.",
		right: "I currently live in Belo Horizonte.",
		trap: "I actually live in Belo Horizonte.",
		tip: "Actually é na verdade. Atualmente é currently ou nowadays.",
	},
	{
		id: "realize",
		pt: "Nós realizamos o projeto em duas semanas.",
		right: "We carried out the project in two weeks.",
		trap: "We realized the project in two weeks.",
		tip: "Realize é perceber, dar-se conta. Realizar um projeto é carry out.",
	},
	{
		id: "library",
		pt: "Comprei esse livro numa livraria.",
		right: "I bought this book at a bookstore.",
		trap: "I bought this book at a library.",
		tip: "Library é biblioteca. Livraria é bookstore.",
	},
	{
		id: "parents",
		pt: "Meus parentes vêm para o Natal.",
		right: "My relatives are coming for Christmas.",
		trap: "My parents are coming for Christmas.",
		tip: "Parents são só pai e mãe. Parentes em geral são relatives.",
	},
	{
		id: "push",
		pt: "Puxe a porta para abrir.",
		right: "Pull the door to open it.",
		trap: "Push the door to open it.",
		tip: "Push é empurrar. Puxar é pull.",
	},
	{
		id: "lunch",
		pt: "Vamos fazer um lanche à tarde.",
		right: "Let's have a snack in the afternoon.",
		trap: "Let's have lunch in the afternoon.",
		tip: "Lunch é almoço. Lanche é snack.",
	},
	{
		id: "college",
		pt: "Meu filho estuda num colégio perto de casa.",
		right: "My son goes to a school near home.",
		trap: "My son goes to a college near home.",
		tip: "College é faculdade. Colégio é school ou high school.",
	},
	{
		id: "assist",
		pt: "Ontem eu assisti a um filme ótimo.",
		right: "Yesterday I watched a great movie.",
		trap: "Yesterday I assisted a great movie.",
		tip: "Assist é ajudar. Assistir a um filme é watch.",
	},
	{
		id: "attend",
		pt: "Você pode atender o telefone?",
		right: "Can you answer the phone?",
		trap: "Can you attend the phone?",
		tip: "Attend é comparecer ou frequentar. Atender o telefone é answer.",
	},
	{
		id: "sensible",
		pt: "Ela é uma pessoa muito sensível.",
		right: "She is a very sensitive person.",
		trap: "She is a very sensible person.",
		tip: "Sensible é sensato. Sensível é sensitive.",
	},
	{
		id: "eventually",
		pt: "Eventualmente eu tomo café com leite.",
		right: "I occasionally have coffee with milk.",
		trap: "I eventually have coffee with milk.",
		tip: "Eventually é no fim das contas. Eventualmente é occasionally.",
	},
	{
		id: "fabric",
		pt: "Ele trabalha numa fábrica de carros.",
		right: "He works at a car factory.",
		trap: "He works at a car fabric.",
		tip: "Fabric é tecido. Fábrica é factory.",
	},
	{
		id: "novel",
		pt: "Minha mãe assiste à novela todo dia.",
		right: "My mom watches the soap opera every day.",
		trap: "My mom watches the novel every day.",
		tip: "Novel é romance (livro). Novela é soap opera.",
	},
	{
		id: "costume",
		pt: "Tenho o costume de correr cedo.",
		right: "I'm in the habit of running early.",
		trap: "I have the costume of running early.",
		tip: "Costume é fantasia. Costume (hábito) é habit.",
	},
	{
		id: "exit",
		pt: "Desejo muito êxito no seu novo emprego.",
		right: "I wish you great success in your new job.",
		trap: "I wish you great exit in your new job.",
		tip: "Exit é saída. Êxito é success.",
	},
];
