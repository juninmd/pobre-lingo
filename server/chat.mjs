import {
	buddySystem,
	COACH_MAX_TURNS,
	coachSystem,
	CORRECT_SYSTEM,
	ensureBye,
	MAX_TURNS,
	parseCorrection,
	safeLevel,
} from "./chatPrompt.mjs";
import { COACH_SCENARIOS } from "./coachScenarios.mjs";

export const MAX_MESSAGES = 12;
export const MAX_COACH_MESSAGES = 24;
export const MAX_TEXT = 400;
export const MAX_COACH_TEXT = 700;

const cleanText = (value, max = MAX_TEXT) =>
	typeof value === "string" ? value.trim().slice(0, max) : "";

/** Aceita só mensagens user/assistant curtas; o prompt de sistema é sempre do servidor. */
export function parseChatBody(body) {
	if (!body || !Array.isArray(body.messages))
		return { error: "messages inválido." };
	const mode = body.mode === "coach" ? "coach" : "buddy";
	const scenario = mode === "coach" ? COACH_SCENARIOS[body.scenario] : null;
	if (mode === "coach" && !scenario) return { error: "Cenário inválido." };
	const maxMessages = mode === "coach" ? MAX_COACH_MESSAGES : MAX_MESSAGES;
	if (body.messages.length > maxMessages)
		return { error: "Conversa longa demais." };
	const maxText = mode === "coach" ? MAX_COACH_TEXT : MAX_TEXT;
	const messages = [];
	for (const item of body.messages) {
		const content = cleanText(item?.content, maxText);
		if (!content || (item.role !== "user" && item.role !== "assistant")) {
			return { error: "Mensagem inválida." };
		}
		messages.push({ role: item.role, content });
	}
	return {
		messages,
		level: safeLevel(body.level),
		mode,
		scenarioId: mode === "coach" ? body.scenario : null,
	};
}

/** Cliente do LiteLLM (API compatível com OpenAI); a chave nunca sai do servidor. */
export function createChat({
	baseUrl,
	apiKey,
	model = "cloud/auto",
	fetchFn = fetch,
}) {
	const complete = async (messages, maxTokens, temperature) => {
		const res = await fetchFn(
			`${baseUrl.replace(/\/+$/, "")}/chat/completions`,
			{
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					Authorization: `Bearer ${apiKey}`,
				},
				body: JSON.stringify({
					model,
					messages,
					max_tokens: maxTokens,
					temperature,
				}),
				signal: AbortSignal.timeout(30_000),
			},
		);
		if (!res.ok) throw new Error(`LiteLLM respondeu ${res.status}`);
		const data = await res.json();
		return String(data.choices?.[0]?.message?.content ?? "").trim();
	};

	// Modelos de raciocínio do pool cloud/auto gastam tokens pensando e podem devolver content vazio.
	const completeNonEmpty = async (messages, maxTokens, temperature) =>
		(await complete(messages, maxTokens, temperature)) ||
		(await complete(messages, maxTokens * 2, temperature));

	return {
		enabled: Boolean(apiKey),
		async converse({ messages, level, mode = "buddy", scenarioId }) {
			const userTurns = messages.filter((m) => m.role === "user").length;
			if (mode === "coach") {
				const system = {
					role: "system",
					content: coachSystem(COACH_SCENARIOS[scenarioId], level, userTurns),
				};
				const raw = await completeNonEmpty([system, ...messages], 320, 0.7);
				if (!raw) throw new Error("Resposta vazia");
				return { reply: raw, done: userTurns >= COACH_MAX_TURNS };
			}
			const system = { role: "system", content: buddySystem(level, userTurns) };
			const kickoff =
				userTurns === 0 ? [{ role: "user", content: "(start)" }] : [];
			const raw = await completeNonEmpty(
				[system, ...messages, ...kickoff],
				600,
				0.8,
			);
			if (!raw) throw new Error("Resposta vazia");
			const done = userTurns >= MAX_TURNS;
			return { reply: done ? ensureBye(raw) : raw, done };
		},
		async correct(text) {
			const input = cleanText(text);
			if (!input) return { corrected: "", note: "" };
			const raw = await completeNonEmpty(
				[
					{ role: "system", content: CORRECT_SYSTEM },
					{ role: "user", content: input },
				],
				500,
				0,
			);
			return parseCorrection(raw, input);
		},
	};
}
