/**
 * Escuta "mãos livres": cada cartão é lido em sequência — inglês, uma pausa
 * para lembrar, o significado em português e uma pausa curta antes do próximo.
 * Aqui fica só a lógica pura; a voz e os timers vivem em `useHandsFree`.
 */
export type HandsFreePhase = "en" | "think" | "pt" | "rest";

export interface HandsFreeWord {
	id: string;
	word: string;
	translation: string;
}

export interface HandsFreeState {
	index: number;
	phase: HandsFreePhase;
	playing: boolean;
	finished: boolean;
}

export const HANDS_FREE_SIZE = 20;

/** Pausas entre as falas: tempo para tentar lembrar e para respirar. */
export const PAUSE_MS: Record<"think" | "rest", number> = {
	think: 1800,
	rest: 1200,
};

export const INITIAL_STATE: HandsFreeState = {
	index: 0,
	phase: "en",
	playing: false,
	finished: false,
};

const ORDER: HandsFreePhase[] = ["en", "think", "pt", "rest"];

/** Próxima fase; depois do último cartão a lista termina e para. */
export function advance(state: HandsFreeState, total: number): HandsFreeState {
	const at = ORDER.indexOf(state.phase);
	if (at < ORDER.length - 1) return { ...state, phase: ORDER[at + 1] };
	return skip(state, total, 1);
}

/** Pula para outro cartão, sempre começando pelo inglês. */
export function skip(
	state: HandsFreeState,
	total: number,
	delta: 1 | -1,
): HandsFreeState {
	const index = state.index + delta;
	if (index >= total) {
		return { ...state, phase: "en", playing: false, finished: true };
	}
	return { ...state, index: Math.max(0, index), phase: "en", finished: false };
}

/** Play/pause. Pausar volta ao inglês do cartão; no fim, recomeça a lista. */
export function toggle(state: HandsFreeState): HandsFreeState {
	if (state.finished) return { ...INITIAL_STATE, playing: true };
	return { ...state, phase: "en", playing: !state.playing };
}

/**
 * Se o navegador não avisar o fim da fala (sem vozes, aba em segundo plano),
 * segue mesmo assim depois de um tempo proporcional ao texto.
 */
export function speechFallbackMs(text: string): number {
	return Math.min(8000, 1500 + text.length * 120);
}

/** Uma fatia diária do vocabulário do nível, diferente a cada dia. */
export function pickDailyWords<T>(
	words: T[],
	day: number,
	size: number = HANDS_FREE_SIZE,
): T[] {
	if (words.length <= size) return words.slice();
	const start = (((day * size) % words.length) + words.length) % words.length;
	return Array.from(
		{ length: size },
		(_, i) => words[(start + i) % words.length],
	);
}
