import type { Article } from "./types";

export const websiteArticle: Article = {
	id: "how-websites-load",
	level: "B1",
	title: "What Happens When You Open a Website",
	titlePt: "O que acontece quando você abre um site",
	topic: "Tecnologia",
	minutes: 3,
	source: "PobreLingo Tech",
	summaryPt:
		"Ao digitar um endereço, o navegador pergunta ao DNS qual é o IP do servidor, abre uma conexão segura, envia uma requisição e recebe uma resposta. Depois monta a página e busca imagens e scripts. Um cache guarda partes para a próxima visita ser mais rápida.",
	studyTipPt:
		"Leia em voz alta explicando cada passo como se fosse para um colega novo no time. São as mesmas palavras que aparecem em entrevistas e em reuniões técnicas.",
	paragraphs: [
		{
			en: "When you type an address like example.com, your computer does not know where that website lives. First, it asks a DNS server, which works like a phone book for the internet and returns an IP address.",
			pt: "Quando você digita um endereço como example.com, o computador não sabe onde o site está. Primeiro ele pergunta a um servidor DNS, que funciona como uma lista telefônica da internet e devolve um endereço IP.",
		},
		{
			en: "With the IP address, the browser opens a connection to the server. On most sites today, this connection is encrypted, so other people on the network cannot read what you send.",
			pt: "Com o endereço IP, o navegador abre uma conexão com o servidor. Na maioria dos sites hoje, essa conexão é criptografada, então outras pessoas na rede não conseguem ler o que você envia.",
		},
		{
			en: "Next, the browser sends a request. The server reads it, maybe asks a database for some data, and sends back a response with a status code, such as 200 when everything is fine or 404 when the page does not exist.",
			pt: "Em seguida, o navegador envia uma requisição. O servidor lê, talvez peça alguns dados a um banco de dados, e devolve uma resposta com um código de status, como 200 quando está tudo certo ou 404 quando a página não existe.",
		},
		{
			en: "The first response is usually HTML. While the browser reads it, it finds links to images, styles and scripts, and it asks for each one. That is why a page sometimes appears in pieces.",
			pt: "A primeira resposta normalmente é HTML. Enquanto o navegador lê, ele encontra links para imagens, estilos e scripts, e pede cada um. Por isso às vezes a página aparece aos pedaços.",
		},
		{
			en: "Finally, the browser keeps some files in a cache. The next time you visit, it can reuse them instead of downloading everything again, and the page loads much faster.",
			pt: "Por fim, o navegador guarda alguns arquivos em um cache. Na próxima visita, ele pode reutilizá-los em vez de baixar tudo de novo, e a página carrega bem mais rápido.",
		},
	],
	glossary: [
		{
			term: "IP address",
			pt: "endereço IP",
			example: "The DNS server returns the IP address of the website.",
		},
		{
			term: "encrypted",
			pt: "criptografado(a)",
			example: "Your password travels in an encrypted connection.",
		},
		{
			term: "request",
			pt: "requisição / pedido",
			example: "The browser sends a request to the server.",
		},
		{
			term: "status code",
			pt: "código de status",
			example: "A 404 status code means the page was not found.",
		},
		{
			term: "cache",
			pt: "cache / cópia guardada",
			example: "The cache makes the second visit faster.",
		},
	],
	questions: [
		{
			id: "website-q1",
			prompt: "What does the DNS server do?",
			options: [
				"It returns the IP address of a website.",
				"It draws the page on the screen.",
				"It stores your passwords.",
				"It deletes old images.",
			],
			answer: "It returns the IP address of a website.",
			explanation:
				"O primeiro parágrafo compara o DNS a uma lista telefônica que devolve o IP.",
		},
		{
			id: "website-q2",
			prompt: "Why is the connection encrypted?",
			options: [
				"So other people on the network cannot read it.",
				"So the page has more colors.",
				"So the server can work without electricity.",
				"So the browser does not need a cache.",
			],
			answer: "So other people on the network cannot read it.",
			explanation:
				"O segundo parágrafo explica que a criptografia protege o que você envia.",
		},
		{
			id: "website-q3",
			prompt: "What does a 404 status code mean?",
			options: [
				"The page does not exist.",
				"Everything is fine.",
				"The server is very fast.",
				"The page is in the cache.",
			],
			answer: "The page does not exist.",
			explanation: "O texto diz que 404 aparece quando a página não existe.",
		},
		{
			id: "website-q4",
			prompt: "Why does the second visit load faster?",
			options: [
				"The browser reuses files from the cache.",
				"The server sends fewer status codes.",
				"The DNS server is closer to you.",
				"The page has no HTML anymore.",
			],
			answer: "The browser reuses files from the cache.",
			explanation:
				"O último parágrafo diz que o cache evita baixar tudo de novo.",
		},
	],
};
