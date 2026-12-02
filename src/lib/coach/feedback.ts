import type { CoachMetrics } from "./metrics";
import type { CoachAction, CoachFinding, CoachScores } from "./types";

export function buildStrengths(
	scores: CoachScores,
	metrics: CoachMetrics,
): string[] {
	const strengths: string[] = [];
	if (scores.accuracy >= 80)
		strengths.push(
			"Poucos erros de estrutura: dá para conversar sem travar na gramática.",
		);
	if (scores.range >= 70)
		strengths.push(
			"Vocabulário variado: você repetiu pouco as mesmas palavras.",
		);
	if (scores.interaction >= 70)
		strengths.push("Você conduziu a conversa e fez perguntas de volta.");
	if (scores.fluency >= 70)
		strengths.push(
			"Respostas com bom tamanho: frases completas, não só 'yes' ou 'no'.",
		);
	if (strengths.length === 0)
		strengths.push(
			metrics.userTurns >= 3
				? `Você respondeu ${metrics.userTurns} perguntas seguidas em inglês.`
				: "Você começou a aula em inglês; o primeiro passo é o que mais pesa.",
		);
	return strengths.slice(0, 3);
}

export function buildGaps(
	scores: CoachScores,
	findings: CoachFinding[],
	metrics: CoachMetrics,
): string[] {
	const gaps: string[] = [];
	if (scores.accuracy < 75 && findings.length > 0) {
		const first = findings[0];
		gaps.push(`Erro recorrente: "${first.original}" → "${first.corrected}".`);
	}
	if (scores.range < 65)
		gaps.push(
			`Você repetiu palavras (diversidade ${Math.round(metrics.uniqueRatio * 100)}%). Tente sinônimos.`,
		);
	if (scores.fluency < 65)
		gaps.push(
			`Respostas curtas (média de ${metrics.avgWordsPerTurn} palavras). Tente responder com duas frases.`,
		);
	if (scores.interaction < 65)
		gaps.push("Faltou perguntar de volta: quem pergunta controla a conversa.");
	if (metrics.fillerTotal >= 3)
		gaps.push(
			"Muitas muletas (um, you know): troque por uma pausa curta em silêncio.",
		);
	if (gaps.length === 0)
		gaps.push(
			"Nada crítico nesta aula. Suba o nível do cenário para se desafiar.",
		);
	return gaps.slice(0, 3);
}

const FALLBACKS: CoachAction[] = [
	{
		titlePt: "Ler em voz alta um trecho",
		whyPt: "Ler em voz alta conecta som, ritmo e estrutura na mesma memória.",
		href: "/reading",
	},
	{
		titlePt: "Treinar os sons que o português não tem",
		whyPt: "Th, r e vogais longas são o que mais denuncia sotaque.",
		href: "/pronunciation",
	},
	{
		titlePt: "Escrever sobre a mesma situação",
		whyPt: "Escrever devagar consolida o que a fala ainda tropeça.",
		href: "/writing",
	},
];

export function buildActions(
	scores: CoachScores,
	findings: CoachFinding[],
	levelLabel: string,
): CoachAction[] {
	const actions: CoachAction[] = [];
	if (scores.accuracy < 75) {
		actions.push({
			titlePt: "Revisar a regra do erro mais comum",
			whyPt: findings[0]?.whyPt ?? "Fixe a estrutura antes de acelerar.",
			href: findings[0]?.ruleHref ?? "/review",
		});
	}
	if (scores.range < 75)
		actions.push({
			titlePt: "Treinar vocabulário do nível",
			whyPt: "Palavras novas dão assunto e precisão para a próxima conversa.",
			href: "/vocabulary",
		});
	if (scores.fluency < 75)
		actions.push({
			titlePt: "Treino de resposta de 30 segundos",
			whyPt: "Falar sem parar por 30s é o exercício que mais solta a fala.",
			href: "/fluency",
		});
	if (scores.interaction < 75)
		actions.push({
			titlePt: "Praticar diálogos guiados",
			whyPt: "Diálogos treinam a pergunta de volta, não só a resposta.",
			href: "/exercises/conversation",
		});
	actions.push({
		titlePt: `Repetir com outro cenário ${levelLabel}`,
		whyPt: "Trocar de situação força o cérebro a improvisar de novo.",
		href: "/coach",
	});
	const unique = actions.filter(
		(action, index, list) =>
			list.findIndex((item) => item.href === action.href) === index,
	);
	for (const fallback of FALLBACKS) {
		if (unique.length >= 3) break;
		if (unique.some((action) => action.href === fallback.href)) continue;
		unique.push(fallback);
	}
	return unique.slice(0, 3);
}
