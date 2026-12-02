import type { CoachScenario } from "./types";

const REACTIONS = [
	"Got it, thanks for sharing.",
	"Nice, that makes sense.",
	"Thanks, that helps a lot.",
	"Good answer.",
	"I see, thank you.",
];

const DETAILED = [
	"Great detail — you explained the reason, not just the fact.",
	"Nice, you gave me a full answer there.",
];

const CLOSINGS = [
	"That's everything from me. You handled the whole situation in English — see you next time!",
	"That's all I needed. Well done for keeping the conversation going!",
];

/** Escolha determinística: a mesma resposta gera a mesma reação. */
const pick = <T>(items: T[], seed: number): T => items[seed % items.length];

/**
 * Modo roteiro: a aula funciona sem IA nenhuma. Cada resposta recebe uma
 * reação curta e a próxima pergunta do cenário, na ordem.
 */
export function scriptedReply(
	scenario: CoachScenario,
	answered: number,
	lastUserText: string,
): { content: string; done: boolean } {
	const index = Math.max(0, answered - 1);
	const detailed = /\b(because|although|so that|for example)\b/i.test(
		lastUserText,
	);
	const reaction = detailed
		? pick(DETAILED, answered)
		: pick(REACTIONS, answered);
	const question = scenario.scriptedEn[index];
	if (!question) {
		return { content: `${reaction} ${pick(CLOSINGS, answered)}`, done: true };
	}
	return { content: `${reaction} ${question}`, done: false };
}

export function coachTurnLimit(scenario: CoachScenario): number {
	return scenario.scriptedEn.length + 1;
}
