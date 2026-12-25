import { DUEL_LENGTH } from "./duelQuiz";

/** O que viaja no link do desafio: a semente das perguntas e, se quem desafiou já jogou, nome e placar. */
export interface DuelChallenge {
	seed: number;
	name: string | null;
	score: number | null;
}

const NAME_MAX = 20;

/** Nome curto, só letras, números, espaço e hífen: o texto vem de um link e é mostrado na tela. */
export function cleanName(raw: string | null | undefined): string | null {
	const name = (raw ?? "")
		.normalize("NFC")
		.replace(/[^\p{L}\p{N} -]/gu, "")
		.replace(/\s+/g, " ")
		.trim()
		.slice(0, NAME_MAX)
		.trim();
	return name || null;
}

export function readChallenge(params: URLSearchParams): DuelChallenge | null {
	const seed = Number(params.get("d"));
	if (!Number.isInteger(seed) || seed < 1 || seed > 2 ** 31) return null;
	const rawScore = params.get("p");
	const score = rawScore === null ? null : Number(rawScore);
	const validScore =
		score !== null &&
		Number.isInteger(score) &&
		score >= 0 &&
		score <= DUEL_LENGTH;
	return {
		seed,
		name: cleanName(params.get("n")),
		score: validScore ? score : null,
	};
}

/** Caminho interno do desafio; quem chama junta a origem e a base do app. */
export function challengePath(challenge: DuelChallenge): string {
	const params = new URLSearchParams({ d: String(challenge.seed) });
	if (challenge.name) params.set("n", challenge.name);
	if (challenge.score !== null) params.set("p", String(challenge.score));
	return `games/duel?${params.toString()}`;
}

export type DuelOutcome = "win" | "lose" | "tie" | "solo";

export function duelOutcome(mine: number, theirs: number | null): DuelOutcome {
	if (theirs === null) return "solo";
	if (mine === theirs) return "tie";
	return mine > theirs ? "win" : "lose";
}

export function shareMessage(name: string | null, score: number): string {
	const who = name ? `${name} fez` : "Eu fiz";
	return `${who} ${score}/${DUEL_LENGTH} no desafio de inglês do Pobre Lingo. Consegue bater? Mesmas 10 perguntas:`;
}

/** XP do desafio: 2 por acerto, mais 10 por vencer quem desafiou ou 5 pelo empate. No máximo 30. */
export const DUEL_XP_PER_RIGHT = 2;
const DUEL_XP_BONUS: Record<DuelOutcome, number> = {
	win: 10,
	tie: 5,
	lose: 0,
	solo: 0,
};

export function duelXp(score: number, outcome: DuelOutcome): number {
	return Math.max(0, score) * DUEL_XP_PER_RIGHT + DUEL_XP_BONUS[outcome];
}
