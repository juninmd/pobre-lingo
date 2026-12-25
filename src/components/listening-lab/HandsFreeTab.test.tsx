import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { HandsFreeTab } from "./HandsFreeTab";

const { speak } = vi.hoisted(() => ({ speak: vi.fn() }));
vi.mock("@/lib/tts", () => ({ tts: { speak, cancel: vi.fn() } }));
vi.mock("@/hooks/useWordKnowledge", () => ({
	useWordKnowledge: () => ({ level: "B1" }),
}));
const { WORDS } = vi.hoisted(() => ({
	WORDS: [
		{ id: "1", word: "ready", translation: "pronto" },
		{ id: "2", word: "borrow", translation: "pegar emprestado" },
	],
}));
vi.mock("@/hooks/useDailyWords", () => ({ useDailyWords: () => WORDS }));

describe("HandsFreeTab", () => {
	beforeEach(() => {
		speak.mockClear();
		Object.defineProperty(window, "speechSynthesis", {
			value: { cancel: vi.fn() },
			configurable: true,
		});
	});

	it("toca as palavras do dia e avisa que está ouvindo", () => {
		const onPlaying = vi.fn();
		render(<HandsFreeTab onPlayingChange={onPlaying} />);
		expect(screen.getByText(/2 palavras do nível B1/)).toBeInTheDocument();
		expect(screen.getByText("ready")).toBeInTheDocument();
		expect(screen.queryByText("pronto")).not.toBeInTheDocument();

		fireEvent.click(screen.getByRole("button", { name: /Tocar/ }));
		expect(screen.getByText("Tocando")).toBeInTheDocument();
		expect(speak).toHaveBeenCalledWith(
			"ready",
			"en-US",
			0.85,
			1,
			expect.any(Object),
		);
		expect(onPlaying).toHaveBeenLastCalledWith(true);

		fireEvent.click(screen.getByRole("button", { name: /Pausar/ }));
		expect(screen.getByText("Pausado")).toBeInTheDocument();
		expect(onPlaying).toHaveBeenLastCalledWith(false);
	});

	it("pula para a próxima e mostra o fim da lista", () => {
		render(<HandsFreeTab onPlayingChange={vi.fn()} />);
		fireEvent.click(screen.getByRole("button", { name: "Próxima palavra" }));
		expect(screen.getByText("borrow")).toBeInTheDocument();
		expect(screen.getByText("Palavra 2 de 2")).toBeInTheDocument();
		fireEvent.click(screen.getByRole("button", { name: "Próxima palavra" }));
		expect(screen.getByText(/Você ouviu as 2 palavras/)).toBeInTheDocument();
		expect(
			screen.getByRole("button", { name: /Ouvir de novo/ }),
		).toBeInTheDocument();
	});
});
