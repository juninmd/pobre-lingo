import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useBuddyChat } from "@/hooks/useBuddyChat";

const selectProvider = vi.hoisted(() => vi.fn());
vi.mock("@/lib/ai/selectProvider", () => ({ selectProvider }));

const fakeProvider = (
	reply = vi.fn(
		async (
			_history: { role: string; content: string }[],
			_onText?: (text: string) => void,
		) => "Hi! How was your day?",
	),
) => ({
	id: "chrome" as const,
	label: "IA do Chrome (Gemini Nano)",
	speaksPortuguese: false,
	load: vi.fn(async () => undefined),
	reply,
	dispose: vi.fn(),
});

describe("useBuddyChat com a IA do navegador", () => {
	beforeEach(() => selectProvider.mockReset());

	it("abre a conversa com uma pergunta da Mika", async () => {
		const provider = fakeProvider();
		selectProvider.mockResolvedValue({ provider, status: "available" });
		const { result } = renderHook(() => useBuddyChat("A2"));
		act(() => result.current.start());
		await waitFor(() =>
			expect(result.current.messages.at(-1)?.content).toBe(
				"Hi! How was your day?",
			),
		);
		expect(result.current.status).toBe("idle");
		expect(provider.reply.mock.calls[0]?.[0]).toEqual(
			expect.arrayContaining([
				expect.objectContaining({ role: "user", content: "(start)" }),
			]),
		);
	});

	it("envia a mensagem e mantém o histórico", async () => {
		selectProvider.mockResolvedValue({
			provider: fakeProvider(),
			status: "available",
		});
		const { result } = renderHook(() => useBuddyChat("A2"));
		act(() => result.current.start());
		await waitFor(() => expect(result.current.messages).toHaveLength(1));
		act(() => result.current.send("I ate pasta."));
		await waitFor(() => expect(result.current.messages).toHaveLength(3));
		expect(result.current.messages[1]).toMatchObject({
			role: "user",
			content: "I ate pasta.",
		});
	});

	it("encerra com Bye depois de quatro respostas", async () => {
		selectProvider.mockResolvedValue({
			provider: fakeProvider(vi.fn(async () => "Nice!")),
			status: "available",
		});
		const { result } = renderHook(() => useBuddyChat("A2"));
		act(() => result.current.start());
		await waitFor(() => expect(result.current.messages).toHaveLength(1));
		for (let turn = 0; turn < 4; turn++) {
			act(() => result.current.send(`turn ${turn}`));
			await waitFor(() => expect(result.current.status).not.toBe("thinking"));
		}
		expect(result.current.status).toBe("ended");
		expect(result.current.messages.at(-1)?.content).toContain("Bye!");
	});

	it("mostra erro quando o navegador não tem IA local", async () => {
		selectProvider.mockResolvedValue({ provider: null, status: "unavailable" });
		const { result } = renderHook(() => useBuddyChat("A2"));
		act(() => result.current.start());
		await waitFor(() => expect(result.current.status).toBe("error"));
	});
});
