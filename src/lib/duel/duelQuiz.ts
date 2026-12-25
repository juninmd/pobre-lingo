import type { DictionaryEntry } from "@/lib/dictionaryData";

export const DUEL_LENGTH = 10;
const OPTIONS = 4;

export interface DuelQuestion {
	id: string;
	word: string;
	options: string[];
	answer: string;
}

/** Gerador pseudoaleatório pequeno e determinístico: a mesma semente dá a mesma sequência. */
export function seededRandom(seed: number): () => number {
	let a = seed >>> 0;
	return () => {
		a = (a + 0x6d2b79f5) >>> 0;
		let t = a;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

function shuffle<T>(items: readonly T[], random: () => number): T[] {
	const out = [...items];
	for (let i = out.length - 1; i > 0; i--) {
		const j = Math.floor(random() * (i + 1));
		[out[i], out[j]] = [out[j] as T, out[i] as T];
	}
	return out;
}

/**
 * As mesmas 10 perguntas, com as alternativas na mesma ordem, para quem tem a mesma
 * semente: é isso que deixa o placar de dois amigos comparável sem servidor.
 * Traduções repetidas no dicionário ficam fora para nenhuma pergunta ter duas certas.
 */
export function buildDuel(
	seed: number,
	entries: readonly DictionaryEntry[],
	length = DUEL_LENGTH,
): DuelQuestion[] {
	const seen = new Set<string>();
	const pool = [...entries]
		.sort((a, b) => a.id.localeCompare(b.id))
		.filter((e) => {
			const key = e.translation_pt.trim().toLocaleLowerCase("pt-BR");
			if (!key || seen.has(key)) return false;
			seen.add(key);
			return true;
		});
	const random = seededRandom(seed);
	const picked = shuffle(pool, random).slice(0, length);
	return picked.map((entry) => {
		const distractors = shuffle(
			pool.filter((e) => e.id !== entry.id),
			random,
		)
			.slice(0, OPTIONS - 1)
			.map((e) => e.translation_pt);
		return {
			id: entry.id,
			word: entry.word,
			answer: entry.translation_pt,
			options: shuffle([entry.translation_pt, ...distractors], random),
		};
	});
}

export function newDuelSeed(random: () => number = Math.random): number {
	return Math.floor(random() * 2 ** 31) + 1;
}
