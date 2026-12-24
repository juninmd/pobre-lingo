import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { WordDictation } from "@/components/vocabulary/WordDictation";
import type { DictionaryEntry } from "@/lib/dictionaryData";
import { sampleDictationRound } from "@/lib/wordDictation";

const addXp = vi.hoisted(() => vi.fn());
const speak = vi.hoisted(() => vi.fn());
const confetti = vi.hoisted(() => vi.fn());

vi.mock("@/contexts/GamificationContext", () => ({
	useGamification: () => ({ addXp }),
}));
vi.mock("@/lib/tts", () => ({
	tts: { speak, cancel: vi.fn() },
}));
vi.mock("@/lib/confetti", () => ({
	triggerConfetti: confetti,
}));

const entries: DictionaryEntry[] = [
	{
		id: "dict1",
		word: "hello",
		phonetic_transcription_en: "/həˈloʊ/",
		meaning_en: "A greeting.",
		translation_pt: "olá",
	},
	{
		id: "dict3",
		word: "learn",
		meaning_en: "To gain knowledge.",
		translation_pt: "aprender",
	},
];

const order = () => sampleDictationRound(entries, () => 0);

function answer(word: string) {
	fireEvent.change(screen.getByLabelText("Escreva a palavra em inglês"), {
		target: { value: word },
	});
	fireEvent.click(screen.getByRole("button", { name: "Verificar" }));
}

describe("WordDictation", () => {
	beforeEach(() => {
		localStorage.clear();
		addXp.mockReset();
		speak.mockReset();
		confetti.mockReset();
		vi.spyOn(Math, "random").mockReturnValue(0);
	});

	afterEach(() => {
		vi.restoreAllMocks();
	});

	it("toca a palavra em velocidade normal e devagar", () => {
		render(<WordDictation entries={entries} />);
		const first = order()[0];

		fireEvent.click(screen.getByRole("button", { name: "Ouvir palavra" }));
		expect(speak).toHaveBeenLastCalledWith(first.word, "en-US", 0.85);

		fireEvent.click(screen.getByRole("button", { name: "Ouvir mais devagar" }));
		expect(speak).toHaveBeenLastCalledWith(first.word, "en-US", 0.6);
	});

	it("aceita a grafia certa ignorando caixa e pontuação", () => {
		render(<WordDictation entries={entries} />);
		const first = order()[0];

		answer(` ${first.word.toUpperCase()}! `);

		expect(screen.getByText("Isso mesmo!")).toBeVisible();
		expect(screen.getByText(/Significado: /)).toHaveTextContent(
			first.translation_pt,
		);
	});

	it("mostra a grafia certa ao errar e avança para a próxima", () => {
		render(<WordDictation entries={entries} />);
		const first = order()[0];

		answer("errado");
		expect(
			screen.getByText(`Quase! A grafia certa é "${first.word}".`),
		).toBeVisible();

		fireEvent.click(screen.getByRole("button", { name: "Próxima" }));
		expect(screen.getByText(/Ditado · 2\/2/)).toBeVisible();
	});

	it("resume o treino, dá XP e salva o recorde ao concluir", () => {
		render(<WordDictation entries={entries} />);
		const [first, second] = order();

		answer(first.word);
		fireEvent.click(screen.getByRole("button", { name: "Próxima" }));
		answer("errado");
		fireEvent.click(screen.getByRole("button", { name: "Ver resultado" }));

		expect(screen.getByText("Você acertou 1 de 2 (50%).")).toBeVisible();
		expect(screen.getByText("+5 XP")).toBeVisible();
		expect(screen.getByText("Novo recorde pessoal!")).toBeVisible();
		expect(addXp).toHaveBeenCalledWith(5);
		expect(confetti).not.toHaveBeenCalled();
		expect(
			JSON.parse(localStorage.getItem("pobrelingo_dictation_best") ?? "null"),
		).toEqual({ accuracy: 50, total: 2 });
		expect(second.word).not.toBe(first.word);

		fireEvent.click(screen.getByRole("button", { name: "Treinar de novo" }));
		expect(screen.getByLabelText("Escreva a palavra em inglês")).toBeVisible();
	});

	it("celebra a rodada perfeita e não sobrescreve recorde melhor", () => {
		localStorage.setItem(
			"pobrelingo_dictation_best",
			JSON.stringify({ accuracy: 100, total: 5 }),
		);
		render(<WordDictation entries={entries} />);

		for (const entry of order()) {
			answer(entry.word);
			const label = entry === order()[0] ? "Próxima" : "Ver resultado";
			fireEvent.click(screen.getByRole("button", { name: label }));
		}

		expect(screen.getByText("Você acertou 2 de 2 (100%).")).toBeVisible();
		expect(confetti).toHaveBeenCalledTimes(1);
		expect(screen.getByText("Recorde: 100% (5 palavras)")).toBeVisible();
		expect(
			JSON.parse(localStorage.getItem("pobrelingo_dictation_best") ?? "null"),
		).toEqual({ accuracy: 100, total: 5 });
	});
});
