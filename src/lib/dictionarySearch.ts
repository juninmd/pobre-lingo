/**
 * Busca do dicionário tolerante a erros de digitação: normaliza acentos e
 * sugere palavras próximas (distância de edição) quando nada é encontrado.
 */

export function normalizeDictionaryQuery(value: string): string {
	return value
		.normalize("NFD")
		.replace(/[\u0300-\u036f]/g, "")
		.toLowerCase()
		.replace(/\s+/g, " ")
		.trim();
}

/** Distância de edição (Damerau-Levenshtein) cobrindo troca de letras vizinhas. */
export function editDistance(a: string, b: string): number {
	const cols = b.length + 1;
	let prevPrev: number[] = [];
	let prev = Array.from({ length: cols }, (_, j) => j);

	for (let i = 1; i <= a.length; i++) {
		const curr = [i];
		for (let j = 1; j < cols; j++) {
			const cost = a[i - 1] === b[j - 1] ? 0 : 1;
			let best = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
			if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
				best = Math.min(best, prevPrev[j - 2] + 1);
			}
			curr[j] = best;
		}
		prevPrev = prev;
		prev = curr;
	}
	return prev[b.length];
}

function tolerance(query: string): number {
	if (query.length < 3) return 0;
	if (query.length <= 5) return 1;
	return 2;
}

export interface DictionaryWord {
	word: string;
}

/** Palavras mais próximas da busca, limitadas e em ordem estável. */
export function suggestDictionaryWords(
	query: string,
	entries: readonly DictionaryWord[],
	limit = 3,
): string[] {
	const normalized = normalizeDictionaryQuery(query);
	const maxDistance = tolerance(normalized);
	if (maxDistance === 0 || limit <= 0) return [];

	const seen = new Set<string>();
	const ranked: { word: string; distance: number; key: string }[] = [];
	for (const entry of entries) {
		const key = normalizeDictionaryQuery(entry.word);
		if (!key || seen.has(key)) continue;
		seen.add(key);
		const distance = editDistance(normalized, key);
		if (distance > 0 && distance <= maxDistance) {
			ranked.push({ word: entry.word, distance, key });
		}
	}

	return ranked
		.sort((a, b) => a.distance - b.distance || a.key.localeCompare(b.key))
		.slice(0, limit)
		.map((item) => item.word);
}
