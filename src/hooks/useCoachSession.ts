import { useCallback, useEffect, useRef, useState } from "react";
import { useBrowserAi } from "@/hooks/useBrowserAi";
import { buildCoachPrompt } from "@/lib/ai/coachPrompt";
import type { CEFRLevel } from "@/lib/cefr";
import { analyzeSession } from "@/lib/coach/analyze";
import { coachTurnLimit, scriptedReply } from "@/lib/coach/scripted";
import { newSessionId, saveSession } from "@/lib/coach/sessionStore";
import type { CoachScenario, CoachSession, CoachTurn } from "@/lib/coach/types";

export type CoachPhase = "ready" | "thinking" | "finished";
export type CoachMode = "ai" | "scripted";

/** Aula de conversa com a IA do navegador; o modo roteiro cobre quem não tem IA local. */
export function useCoachSession(scenario: CoachScenario, level: CEFRLevel) {
	const [turns, setTurns] = useState<CoachTurn[]>(() => [
		{ role: "assistant", content: scenario.openingEn },
	]);
	const [phase, setPhase] = useState<CoachPhase>("ready");
	const [mode, setMode] = useState<CoachMode>("ai");
	const [error, setError] = useState<string | null>(null);
	const [startedAtMs, setStartedAtMs] = useState(() => Date.now());
	const savedRef = useRef<CoachSession | null>(null);
	const {
		phase: aiPhase,
		progress: aiProgress,
		label: aiLabel,
		ask,
	} = useBrowserAi(buildCoachPrompt(scenario, level));
	const failed = useRef(false);
	const limit = coachTurnLimit(scenario);

	useEffect(() => {
		if (aiPhase === "unavailable") {
			setMode("scripted");
			setError(
				"Seu navegador não roda IA local. A aula segue no modo roteiro.",
			);
		} else if (aiPhase === "error") {
			setMode("scripted");
			setError(
				"Não foi possível iniciar a IA local. A aula segue no modo roteiro.",
			);
		} else if (aiPhase === "ready" && !failed.current) {
			setMode("ai");
		}
	}, [aiPhase]);

	const send = useCallback(
		async (raw: string) => {
			const content = raw.trim();
			if (!content || phase !== "ready") return;
			const history: CoachTurn[] = [...turns, { role: "user", content }];
			setTurns(history);
			const answered = history.filter((turn) => turn.role === "user").length;
			const finish = (reply: string) => {
				setTurns([...history, { role: "assistant", content: reply }]);
				setPhase(answered >= limit ? "finished" : "ready");
			};

			if (mode === "scripted") {
				const reply = scriptedReply(scenario, answered, content);
				setTurns([...history, { role: "assistant", content: reply.content }]);
				setPhase(reply.done || answered >= limit ? "finished" : "ready");
				return;
			}

			setPhase("thinking");
			setError(null);
			try {
				const reply = await ask(history, (partial) =>
					setTurns([...history, { role: "assistant", content: partial }]),
				);
				if (!reply.trim()) throw new Error("Resposta vazia");
				finish(reply.trim());
			} catch {
				failed.current = true;
				setMode("scripted");
				setError(
					"A IA local não respondeu. Seguindo no modo roteiro desta aula.",
				);
				const reply = scriptedReply(scenario, answered, content);
				finish(reply.content);
			}
		},
		[turns, phase, mode, scenario, limit, ask],
	);

	const finishSession = useCallback((): CoachSession => {
		if (savedRef.current) return savedRef.current;
		const session: CoachSession = {
			id: newSessionId(),
			scenarioId: scenario.id,
			level,
			startedAt: new Date(startedAtMs).toISOString(),
			endedAt: new Date().toISOString(),
			turns,
			report: analyzeSession(turns, scenario),
			savedCardIds: [],
		};
		saveSession(session);
		savedRef.current = session;
		return session;
	}, [turns, scenario, level, startedAtMs]);

	const reset = useCallback(() => {
		savedRef.current = null;
		failed.current = false;
		setStartedAtMs(Date.now());
		setTurns([{ role: "assistant", content: scenario.openingEn }]);
		setPhase("ready");
		setError(null);
		setMode(
			aiPhase === "unavailable" || aiPhase === "error" ? "scripted" : "ai",
		);
	}, [scenario.openingEn, aiPhase]);

	const answered = turns.filter((turn) => turn.role === "user").length;

	return {
		turns,
		phase,
		mode,
		error,
		answered,
		limit,
		startedAtMs,
		aiPhase,
		aiProgress,
		aiLabel,
		send,
		finishSession,
		reset,
	};
}
