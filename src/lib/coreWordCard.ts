import type { CoreWord } from "@/lib/coreVocabularyTypes";
import type { NewCardInput } from "@/lib/srsTypes";

/**
 * Cartão de revisão de uma palavra do vocabulário base. O mesmo id vale no
 * cofre de vocabulário e na palavra do dia, então a palavra nunca entra duas
 * vezes na revisão.
 */
export const coreWordCardId = (wordId: string) => `core-${wordId}`;

export function coreWordCard(word: CoreWord): NewCardInput {
	return {
		id: coreWordCardId(word.id),
		source: "vocabulary",
		front: word.word,
		back: word.translation,
		href: "/vocabulary",
	};
}
