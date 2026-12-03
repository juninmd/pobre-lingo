import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useCoachSession } from "@/hooks/useCoachSession";
import { getCoachScenario } from "@/lib/coach/scenarios";
import { loadSessions } from "@/lib/coach/sessionStore";

const selectProvider = vi.hoisted(() => vi.fn());
vi.mock("@/lib/ai/selectProvider", () => ({ selectProvider }));

const scenario = getCoachScenario("cafe-order");

function fakeProvider(reply = vi.fn(async () => "Sure, what size?")) {
	return {
		id: "chrome" as const,
		label: "IA do Chrome (Gemini Nano)",
		speaksPortuguese: false,
		load: vi.fn(async () => undefined),
		reply,
		dispose: vi.fn(),
	};
}

const available = (provider = fakeProvider()) => {
	selectProvider.mockResolvedValue({ provider, status: "available" });
	return provider;
};

describe("useCoachSession com a IA do navegador", () => {
	beforeEach(() => {
		window.localStorage.clear();
		selectProvider.mockReset();
	});

	it("começa com a abertura e detecta a IA local", async () => {
		available();
		const { result } = renderHook(() => useCoachSession(scenario, "A1"));
		expect(result.current.turns).toEqual([
			{ role: "assistant", content: scenario.openingEn },
		]);
		await waitFor(() => expect(result.current.aiLabel).toContain("Chrome"));
	});

	it("usa a IA local quando disponível", async () => {
		const provider = available();
		const { result } = renderHook(() => useCoachSession(scenario, "A1"));
		await waitFor(() => expect(result.current.mode).toBe("ai"));

		await act(async () => {
			await result.current.send("A latte, please.");
		});

		expect(provider.load).toHaveBeenCalledOnce();
		expect(provider.reply).toHaveBeenCalledWith(
			expect.arrayContaining([
				expect.objectContaining({ role: "user", content: "A latte, please." }),
			]),
			expect.any(Function),
		);
		expect(result.current.turns.at(-1)?.content).toBe("Sure, what size?");
		expect(result.current.phase).toBe("ready");
	});

	it("cai no modo roteiro quando o navegador não tem IA", async () => {
		selectProvider.mockResolvedValue({ provider: null, status: "unavailable" });
		const { result } = renderHook(() => useCoachSession(scenario, "A1"));
		await waitFor(() => expect(result.current.mode).toBe("scripted"));
		expect(result.current.error).toMatch(/não roda IA local/);

		await act(async () => {
			await result.current.send("A latte, please.");
		});
		expect(result.current.turns.at(-1)?.content).toContain(
			scenario.scriptedEn[0],
		);
	});

	it("cai no roteiro quando a IA falha e não tenta de novo", async () => {
		const reply = vi.fn(async () => {
			throw new Error("boom");
		});
		available(fakeProvider(reply));

		const { result } = renderHook(() => useCoachSession(scenario, "A1"));
		await waitFor(() => expect(result.current.mode).toBe("ai"));
		await act(async () => {
			await result.current.send("A latte, please.");
		});
		expect(result.current.mode).toBe("scripted");
		expect(result.current.error).toMatch(/modo roteiro/);
		await act(async () => {
			await result.current.send("Medium, please.");
		});
		expect(reply).toHaveBeenCalledTimes(1);
		expect(result.current.answered).toBe(2);
	});

	it("encerra ao completar todas as perguntas", async () => {
		selectProvider.mockResolvedValue({ provider: null, status: "unavailable" });
		const { result } = renderHook(() => useCoachSession(scenario, "A1"));
		await waitFor(() => expect(result.current.mode).toBe("scripted"));
		for (let turn = 0; turn < result.current.limit; turn++) {
			await act(async () => {
				await result.current.send(`answer ${turn}`);
			});
		}
		expect(result.current.phase).toBe("finished");
	});

	it("salva o relatório uma única vez", async () => {
		selectProvider.mockResolvedValue({ provider: null, status: "unavailable" });
		const { result } = renderHook(() => useCoachSession(scenario, "A1"));
		await waitFor(() => expect(result.current.mode).toBe("scripted"));
		await act(async () => {
			await result.current.send("I have 30 years and a latte.");
		});
		const first = result.current.finishSession();
		const again = result.current.finishSession();
		expect(again.id).toBe(first.id);
		expect(loadSessions()).toHaveLength(1);
		expect(first.report.findings.length).toBeGreaterThan(0);
	});

	it("reinicia para a primeira pergunta", async () => {
		selectProvider.mockResolvedValue({ provider: null, status: "unavailable" });
		const { result } = renderHook(() => useCoachSession(scenario, "A2"));
		await waitFor(() => expect(result.current.mode).toBe("scripted"));
		await act(async () => {
			await result.current.send("A latte, please.");
		});
		act(() => result.current.reset());
		await waitFor(() => expect(result.current.answered).toBe(0));
		expect(result.current.turns).toHaveLength(1);
		expect(result.current.error).toBeNull();
	});
});
