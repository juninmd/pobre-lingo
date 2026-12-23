export interface FalseFriendItem {
	id: string;
	/** Frase em português que o aluno quer dizer. */
	pt: string;
	/** Tradução certa. */
	right: string;
	/** Tradução que cai no falso amigo. */
	trap: string;
	/** Explicação curta, mostrada depois da resposta. */
	tip: string;
}

export interface FalseFriendQuestion {
	item: FalseFriendItem;
	/** As duas opções, em ordem sorteada. */
	options: [string, string];
}

export const ROUND_SIZE = 8;
export const XP_PER_HIT = 5;

type Random = () => number;

function shuffle<T>(list: T[], random: Random): T[] {
	const copy = [...list];
	for (let i = copy.length - 1; i > 0; i--) {
		const j = Math.floor(random() * (i + 1));
		[copy[i], copy[j]] = [copy[j], copy[i]];
	}
	return copy;
}

/** Uma rodada: itens sem repetir, cada um com a certa e a armadilha embaralhadas. */
export function buildRound(
	items: FalseFriendItem[],
	size = ROUND_SIZE,
	random: Random = Math.random,
): FalseFriendQuestion[] {
	return shuffle(items, random)
		.slice(0, size)
		.map((item) => ({
			item,
			options:
				random() < 0.5 ? [item.right, item.trap] : [item.trap, item.right],
		}));
}

export function xpForRound(hits: number): number {
	return Math.max(0, hits) * XP_PER_HIT;
}

/** Frase final de acordo com o acerto da rodada. */
export function roundVerdict(hits: number, total: number): string {
	if (total === 0) return "";
	const ratio = hits / total;
	if (ratio === 1) return "Perfeito! Nenhum falso amigo te enganou.";
	if (ratio >= 0.75) return "Muito bem! Só alguns tentaram te enganar.";
	if (ratio >= 0.5) return "Bom começo. Jogue de novo para fixar.";
	return "Esses enganam mesmo. Uma rodada por dia resolve.";
}
