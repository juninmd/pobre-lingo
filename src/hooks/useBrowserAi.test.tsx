import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useBrowserAi } from "@/hooks/useBrowserAi";

const selectProvider = vi.hoisted(() => vi.fn());
vi.mock("@/lib/ai/selectProvider", () => ({ selectProvider }));

const fakeProvider = () => ({
	id: "chrome" as const,
	label: "IA do Chrome (Gemini Nano)",
	speaksPortuguese: false,
	load: vi.fn(async (_system: string, onProgress?: (value: number) => void) => {
		onProgress?.(1);
	}),
	reply: vi.fn(async () => "Hello!"),
	dispose: vi.fn(),
});

describe("useBrowserAi", () => {
	beforeEach(() => selectProvider.mockReset());

	it("detecta o provedor e carrega o modelo no primeiro pedido", async () => {
		const provider = fakeProvider();
		selectProvider.mockResolvedValue({ provider, status: "available" });
		const { result } = renderHook(() => useBrowserAi("system prompt"));
		await waitFor(() => expect(result.current.phase).toBe("ready"));

		let reply = "";
		await act(async () => {
			reply = await result.current.ask([
				{ role: "user", content: "Hi" },
			]);
		});
		expect(provider.load).toHaveBeenCalledWith(
			"system prompt",
			expect.any(Function),
		);
		expect(provider.reply).toHaveBeenCalled();
		expect(reply).toBe("Hello!");
		expect(result.current.progress).toBe(1);
	});

	it("recusa quando o navegador não tem IA", async () => {
		selectProvider.mockResolvedValue({ provider: null, status: "unavailable" });
		const { result } = renderHook(() => useBrowserAi("system"));
		await waitFor(() => expect(result.current.phase).toBe("unavailable"));
		await expect(
			result.current.ask([{ role: "user", content: "Hi" }]),
		).rejects.toThrow(/indisponível/);
	});

	it("marca erro quando o modelo não carrega", async () => {
		const provider = fakeProvider();
		provider.load.mockRejectedValueOnce(new Error("sem WebGPU"));
		selectProvider.mockResolvedValue({ provider, status: "available" });
		const { result } = renderHook(() => useBrowserAi("system"));
		await waitFor(() => expect(result.current.phase).toBe("ready"));
		await act(async () => {
			await expect(
				result.current.ask([{ role: "user", content: "Hi" }]),
			).rejects.toThrow("sem WebGPU");
		});
		expect(result.current.phase).toBe("error");
	});
});
