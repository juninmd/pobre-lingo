/** Teto: um número comprido não pode valer mais que o resto da frase. */
const MAX_WEIGHT = 4;

/** Quantas palavras o número tem quando falado: 20 → 1, 21 → 2, 150 → 3. */
function spokenLength(value: number): number {
	const n = Math.floor(value);
	if (n >= 1000) {
		const scale = n >= 1e9 ? 1e9 : n >= 1e6 ? 1e6 : 1e3;
		const rest = n % scale;
		return spokenLength(n / scale) + 1 + (rest ? spokenLength(rest) : 0);
	}
	if (n >= 100) return 2 + (n % 100 ? spokenLength(n % 100) : 0);
	return n > 20 && n % 10 ? 2 : 1;
}

/**
 * Peso de um pedaço na nota. Número escrito com algarismos vale o mesmo que por
 * extenso, para errar o preço ou o ano não custar uma palavra só. "not" vale
 * dois, porque sem ele a frase diz o contrário.
 */
export function weigh(form: string, isQuantity: boolean): number {
	if (!isQuantity) return form === "not" ? 2 : 1;
	const [, whole, decimals = "", unit = ""] =
		/^(\d+)(?:\.(\d+))?(\D*)$/.exec(form) ?? [];
	const length =
		spokenLength(Number(whole ?? 0)) +
		(decimals ? 1 : 0) +
		(unit && unit !== "th" ? 1 : 0);
	return Math.min(MAX_WEIGHT, length);
}
