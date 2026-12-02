import { API_URL } from "@/lib/cloudSync/config";

export const COACH_AI_AVAILABLE = API_URL !== "";

export type CoachReply = { reply: string; done: boolean };

/**
 * A aula com IA passa pela API do app (LiteLLM), que valida o cenário e monta o
 * prompt. A chave e as instruções nunca chegam ao navegador.
 */
export async function chatWithCoach(
	messages: { role: "user" | "assistant"; content: string }[],
	level: string,
	scenarioId: string,
	signal?: AbortSignal,
): Promise<CoachReply> {
	const res = await fetch(`${API_URL}/v1/chat`, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({
			mode: "coach",
			scenario: scenarioId,
			level,
			messages,
		}),
		signal,
	});
	if (!res.ok) throw new Error(`API respondeu ${res.status}`);
	return (await res.json()) as CoachReply;
}
