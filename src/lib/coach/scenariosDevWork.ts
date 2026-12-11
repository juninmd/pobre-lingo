import type { CoachScenario } from "./types";

/** Situações do dia a dia de quem desenvolve software: PR e code review. */
export const devWorkScenarios: CoachScenario[] = [
	{
		id: "explain-pr",
		titlePt: "Explicar o seu PR",
		titleEn: "Walk a teammate through your pull request",
		goalPt:
			"Explicar o que o seu PR muda, por que muda e como testar, em menos de dois minutos.",
		level: "B1",
		roleEn: "a friendly senior developer who will review the pull request",
		openingEn:
			"Hey, I saw your pull request this morning. Can you walk me through what it changes?",
		scriptedEn: [
			"Why did you choose this approach instead of a simpler one?",
			"How did you test it on your machine?",
			"Is there anything risky that I should look at first?",
			"Does this change need a migration or a new environment variable?",
			"When do you want to merge it?",
		],
		phrases: [
			{
				en: "This PR adds a retry when the payment API times out.",
				pt: "Este PR adiciona uma nova tentativa quando a API de pagamento estoura o tempo.",
			},
			{
				en: "The main change is in the checkout service; the rest is tests.",
				pt: "A mudança principal está no serviço de checkout; o resto são testes.",
			},
			{
				en: "To test it, run the app locally and turn off the network.",
				pt: "Para testar, rode o app localmente e desligue a rede.",
			},
		],
		words: [
			{ word: "pull request", pt: "pedido de merge (PR)" },
			{ word: "approach", pt: "abordagem" },
			{ word: "edge case", pt: "caso de borda" },
			{ word: "to merge", pt: "mesclar / juntar" },
		],
		canDoPt: [
			"Consigo resumir o que o PR faz em uma frase.",
			"Consigo justificar a abordagem que escolhi.",
			"Consigo dizer como testar e onde está o risco.",
		],
	},
	{
		id: "code-review",
		titlePt: "Responder a um code review",
		titleEn: "Discuss review comments on your code",
		goalPt:
			"Aceitar uma sugestão, discordar de outra com educação e combinar o que fica para depois.",
		level: "B2",
		roleEn:
			"a careful tech lead who left several comments on the user's pull request",
		openingEn:
			"I left a few comments on your PR. The logic looks fine, but I'm worried about the naming and the error handling.",
		scriptedEn: [
			"Why is this function called handleStuff? What does it actually do?",
			"What happens if the database call fails here?",
			"Could we split this file? It's getting quite long.",
			"Do you think we need a test for the empty list case?",
			"Are you okay with doing the refactor in a follow-up PR?",
		],
		phrases: [
			{
				en: "Good catch, I'll rename it to calculateShippingFee.",
				pt: "Bem observado, vou renomear para calculateShippingFee.",
			},
			{
				en: "I see your point, but I'd rather keep it in one file for now.",
				pt: "Entendo seu ponto, mas prefiro deixar em um arquivo só por enquanto.",
			},
			{
				en: "Let's handle that in a follow-up so this PR stays small.",
				pt: "Vamos tratar isso em outro PR para este continuar pequeno.",
			},
		],
		words: [
			{ word: "good catch", pt: "bem observado" },
			{ word: "follow-up", pt: "continuação / próximo PR" },
			{ word: "nitpick", pt: "detalhe pequeno (nit)" },
			{ word: "to address", pt: "tratar / resolver (um comentário)" },
		],
		canDoPt: [
			"Consigo aceitar uma correção sem soar defensivo.",
			"Consigo discordar com educação e dar um motivo.",
			"Consigo negociar o que fica para outro PR.",
		],
	},
];
