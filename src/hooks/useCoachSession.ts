import { useCallback, useEffect, useRef, useState } from "react";
import type { CEFRLevel } from "@/lib/cefr";
import { analyzeSession } from "@/lib/coach/analyze";
import { coachTurnLimit, scriptedReply } from "@/lib/coach/scripted";
import { COACH_AI_AVAILABLE, chatWithCoach } from "@/lib/coach/serverChat";
import { newSessionId, saveSession } from "@/lib/coach/sessionStore";
import type { CoachScenario, CoachSession, CoachTurn } from "@/lib/coach/types";

export type CoachPhase = "ready" | "thinking" | "finished";
export type CoachMode = "ai" | "scripted";

/** A aula roda sem IA (modo roteiro) e melhora quando a API responde. */
export function useCoachSession(scenario: CoachScenario, level: CEFRLevel) {
	const [turns, setTurns] = useState<CoachTurn[]>(() => [
		{ role: "assistant", content: scenario.openingEn },
	]);
	const [phase, setPhase] = useState<CoachPhase>("ready");
	const [mode, setMode] = useState<CoachMode>(
		COACH_AI_AVAILABLE ? "ai" : "scripted",
	);
	const [error, setError] = useState<string | null>(null);
	const [startedAtMs, setStartedAtMs] = useState(() => Date.now());
	const abortRef = useRef<AbortController | null>(null);
	const savedRef = useRef<CoachSession | null>(null);
	const limit = coachTurnLimit(scenario);

	useEffect(
		() => () => {
			abortRef.current?.abort();
		},
		[],
	);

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
			const controller = new AbortController();
			abortRef.current = controller;
			try {
				const reply = await chatWithCoach(
					history,
					level,
					scenario.id,
					controller.signal,
				);
				if (controller.signal.aborted) return;
				finish(reply.reply);
			} catch {
				if (controller.signal.aborted) return;
				setMode("scripted");
				setError("A IA não respondeu. Seguindo no modo roteiro desta aula.");
				const reply = scriptedReply(scenario, answered, content);
				finish(reply.content);
			}
		},
		[turns, phase, mode, scenario, level, limit],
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
		abortRef.current?.abort();
		savedRef.current = null;
		setStartedAtMs(Date.now());
		setTurns([{ role: "assistant", content: scenario.openingEn }]);
		setPhase("ready");
		setError(null);
	}, [scenario.openingEn]);

	const answered = turns.filter((turn) => turn.role === "user").length;

	return {
		turns,
		phase,
		mode,
		error,
		answered,
		limit,
		startedAtMs,
		send,
		finishSession,
		reset,
	};
}
