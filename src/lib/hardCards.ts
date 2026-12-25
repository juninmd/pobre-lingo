import type { ReviewCard } from "@/lib/srsTypes";

/**
 * As cartas que mais escapam: as que o aluno já marcou "Errei" duas vezes ou
 * mais. Servem a um treino extra que não mexe na agenda da revisão.
 */
export const HARD_MIN_LAPSES = 2;
export const HARD_LIMIT = 6;

export function hardCards(
	cards: readonly ReviewCard[],
	limit = HARD_LIMIT,
): ReviewCard[] {
	return cards
		.filter((card) => card.lapses >= HARD_MIN_LAPSES)
		.sort(
			(a, b) =>
				b.lapses - a.lapses ||
				(b.lastReviewedAt ?? "").localeCompare(a.lastReviewedAt ?? ""),
		)
		.slice(0, limit);
}

export interface DrillResult {
	remembered: number;
	total: number;
}

/** Frase do fim do treino; zero acertos ainda conta como treino feito. */
export function drillMessage({ remembered, total }: DrillResult): string {
	if (total === 0) return "";
	if (remembered === total)
		return "Todas lembradas. Elas estão deixando de ser difíceis!";
	if (remembered === 0) return "Nenhuma ainda. Ver de novo já ajuda a fixar.";
	return `Você lembrou ${remembered} de ${total}. Amanhã tente de novo.`;
}
