import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useCoachSession } from "@/hooks/useCoachSession";
import { getCoachScenario } from "@/lib/coach/scenarios";
import { loadSessions } from "@/lib/coach/sessionStore";

const chatWithCoach = vi.hoisted(() => vi.fn());
vi.mock("@/lib/coach/serverChat", () => ({
	COACH_AI_AVAILABLE: true,
	chatWithCoach,
}));

const scenario = getCoachScenario("cafe-order");

describe("useCoachSession", () => {
	beforeEach(() => {
		window.localStorage.clear();
		chatWithCoach.mockReset();
	});

	it("começa com a fala de abertura do cenário", () => {
		const { result } = renderHook(() => useCoachSession(scenario, "A1"));
		expect(result.current.turns).toEqual([
			{ role: "assistant", content: scenario.openingEn },
		]);
		expect(result.current.phase).toBe("ready");
		expect(result.current.limit).toBe(scenario.scriptedEn.length + 1);
	});

	it("usa a IA quando a API responde", async () => {
		chatWithCoach.mockResolvedValue({ reply: "Sure, what size?", done: false });
		const { result } = renderHook(() => useCoachSession(scenario, "A1"));

		await act(async () => {
			await result.current.send("A latte, please.");
		});

		expect(chatWithCoach).toHaveBeenCalledWith(
			expect.arrayContaining([
				expect.objectContaining({ role: "user", content: "A latte, please." }),
			]),
			"A1",
			"cafe-order",
			expect.any(AbortSignal),
		);
		expect(result.current.turns.at(-1)?.content).toBe("Sure, what size?");
		expect(result.current.mode).toBe("ai");
	});

	it("cai no modo roteiro quando a IA falha", async () => {
		chatWithCoach.mockRejectedValue(new Error("503"));
		const { result } = renderHook(() => useCoachSession(scenario, "A1"));

		await act(async () => {
			await result.current.send("A latte, please.");
		});

		expect(result.current.mode).toBe("scripted");
		expect(result.current.error).toMatch(/roteiro/);
		expect(result.current.turns.at(-1)?.content).toContain(
			scenario.scriptedEn[0],
		);
		expect(result.current.phase).toBe("ready");
	});

	it("segue no roteiro sem chamar a API de novo", async () => {
		chatWithCoach.mockRejectedValue(new Error("offline"));
		const { result } = renderHook(() => useCoachSession(scenario, "A1"));
		await act(async () => {
			await result.current.send("A latte, please.");
		});
		await act(async () => {
			await result.current.send("Medium, please.");
		});
		expect(chatWithCoach).toHaveBeenCalledTimes(1);
		expect(result.current.answered).toBe(2);
		expect(result.current.turns.at(-1)?.content).toContain(
			scenario.scriptedEn[1],
		);
	});

	it("encerra ao completar todas as perguntas do cenário", async () => {
		chatWithCoach.mockRejectedValue(new Error("offline"));
		const { result } = renderHook(() => useCoachSession(scenario, "A1"));
		for (let turn = 0; turn < result.current.limit; turn++) {
			await act(async () => {
				await result.current.send(`answer ${turn}`);
			});
		}
		expect(result.current.phase).toBe("finished");
	});

	it("salva o relatório uma única vez", async () => {
		chatWithCoach.mockRejectedValue(new Error("offline"));
		const { result } = renderHook(() => useCoachSession(scenario, "A1"));
		await act(async () => {
			await result.current.send("I have 30 years and a latte.");
		});
		let first = result.current.finishSession();
		const again = result.current.finishSession();
		expect(again.id).toBe(first.id);
		expect(loadSessions()).toHaveLength(1);
		expect(first.report.findings.length).toBeGreaterThan(0);
		first = loadSessions()[0];
		expect(first.scenarioId).toBe("cafe-order");
	});

	it("reinicia para a primeira pergunta", async () => {
		chatWithCoach.mockRejectedValue(new Error("offline"));
		const { result } = renderHook(() => useCoachSession(scenario, "A2"));
		await act(async () => {
			await result.current.send("A latte, please.");
		});
		act(() => result.current.reset());
		await waitFor(() => expect(result.current.answered).toBe(0));
		expect(result.current.turns).toHaveLength(1);
		expect(result.current.error).toBeNull();
	});
});
