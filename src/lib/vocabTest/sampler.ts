import { coreVocabulary } from "@/lib/coreVocabulary";
import type { CoreWord } from "@/lib/coreVocabularyTypes";

export const BANDS = [1, 2, 3, 4, 5] as const;
export const WORDS_PER_BAND = 10;
/** Cada faixa representa ~1.000 palavras de frequência. */
export const BAND_SIZE = 1000;

export type WordQuestion = {
	word: CoreWord;
	options: string[];
};

function mulberry32(seed: number): () => number {
	let state = seed >>> 0;
	return () => {
		state = (state + 0x6d2b79f5) >>> 0;
		let t = state;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

/** Pools por faixa, sem repetir grafia; palavras funcionais não medem vocabulário. */
export function buildPools(): Record<number, CoreWord[]> {
	const seen = new Set<string>();
	const pools: Record<number, CoreWord[]> = {
		1: [],
		2: [],
		3: [],
		4: [],
		5: [],
	};
	for (const word of coreVocabulary) {
		if (word.pos === "function") continue;
		const key = word.word.toLowerCase();
		if (seen.has(key)) continue;
		seen.add(key);
		pools[word.band]?.push(word);
	}
	return pools;
}

function shuffle<T>(items: T[], random: () => number): T[] {
	const copy = [...items];
	for (let i = copy.length - 1; i > 0; i--) {
		const j = Math.floor(random() * (i + 1));
		[copy[i], copy[j]] = [copy[j], copy[i]];
	}
	return copy;
}

/** Amostra determinística por semente: o mesmo teste pode ser reproduzido. */
export function buildQuestions(
	seed: number,
	perBand = WORDS_PER_BAND,
): WordQuestion[] {
	const random = mulberry32(seed);
	const pools = buildPools();
	const questions: WordQuestion[] = [];
	for (const band of BANDS) {
		const pool = shuffle(pools[band], random).slice(0, perBand);
		for (const word of pool) {
			const samePos = coreVocabulary.filter(
				(other) =>
					other.id !== word.id &&
					other.pos === word.pos &&
					other.translation !== word.translation,
			);
			const fallback = coreVocabulary.filter(
				(other) =>
					other.id !== word.id && other.translation !== word.translation,
			);
			const source = samePos.length >= 6 ? samePos : fallback;
			const distractors = shuffle(source, random)
				.slice(0, 3)
				.map((other) => other.translation);
			const options = shuffle([word.translation, ...distractors], random);
			questions.push({ word, options });
		}
	}
	// Ordem crescente de dificuldade: começa no 1k e termina no 5k.
	return questions;
}
