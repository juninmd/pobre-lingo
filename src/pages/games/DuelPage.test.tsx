import { act, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { buildDuel } from "@/lib/duel/duelQuiz";
import DuelPage from "./DuelPage";

const mocks = vi.hoisted(() => ({
	logActivity: vi.fn(),
	fireConfetti: vi.fn(),
	addXp: vi.fn(),
}));
const entries = vi.hoisted(() =>
	Array.from({ length: 14 }, (_, i) => ({
		id: `w${String(i).padStart(2, "0")}`,
		word: `word${i}`,
		translation_pt: `palavra${i}`,
		meaning_en: "",
	})),
);

vi.mock("@/hooks/useActivityLog", () => ({
	useActivityLog: () => ({ logActivity: mocks.logActivity }),
}));
vi.mock("@/contexts/GamificationContext", () => ({
	useGamification: () => ({ addXp: mocks.addXp }),
}));
vi.mock("@/lib/confetti", () => ({ fireConfetti: mocks.fireConfetti }));
vi.mock("@/lib/dictionaryData", () => ({ dictionaryEntries: entries }));

const renderAt = (url: string) =>
	render(
		<MemoryRouter initialEntries={[url]}>
			<Routes>
				<Route path="/games/duel" element={<DuelPage />} />
			</Routes>
		</MemoryRouter>,
	);

const answerAll = (seed: number, rightCount: number) => {
	buildDuel(seed, entries).forEach((q, i) => {
		const wrong = q.options.find((o) => o !== q.answer) as string;
		fireEvent.click(
			screen.getByRole("button", {
				name: new RegExp(`^${i < rightCount ? q.answer : wrong}$`),
			}),
		);
		act(() => {
			vi.advanceTimersByTime(900);
		});
	});
};

describe("DuelPage", () => {
	beforeEach(() => {
		vi.useFakeTimers();
		localStorage.clear();
	});
	afterEach(() => {
		vi.useRealTimers();
		vi.clearAllMocks();
	});

	it("mostra o placar de quem desafiou e compara no fim", () => {
		renderAt("/games/duel?d=42&n=Ana&p=3");
		expect(
			screen.getByRole("heading", { name: "Ana fez 3/10. Consegue bater?" }),
		).toBeInTheDocument();
		fireEvent.change(screen.getByLabelText(/Seu nome/), {
			target: { value: "Beto" },
		});
		fireEvent.click(screen.getByRole("button", { name: "Começar" }));
		expect(screen.getByText("Pergunta 1 de 10")).toBeInTheDocument();
		answerAll(42, 7);
		expect(
			screen.getByRole("heading", { name: "Você venceu o desafio!" }),
		).toBeInTheDocument();
		expect(screen.getByText("7/10")).toBeInTheDocument();
		expect(screen.getByText("Ana fez 3/10.")).toBeInTheDocument();
		expect(mocks.logActivity).toHaveBeenCalledTimes(1);
		expect(mocks.fireConfetti).toHaveBeenCalledTimes(1);
		expect(mocks.addXp).toHaveBeenCalledWith(24);
		expect(screen.getByText("+24 XP")).toBeInTheDocument();
		expect(localStorage.getItem("pobrelingo_duel_name")).toContain("Beto");
	});

	it("sem link vira convite, e perder não solta confete", () => {
		renderAt("/games/duel?d=9&p=10");
		fireEvent.click(screen.getByRole("button", { name: "Começar" }));
		answerAll(9, 2);
		expect(
			screen.getByRole("heading", { name: "Dessa vez não deu." }),
		).toBeInTheDocument();
		expect(mocks.fireConfetti).not.toHaveBeenCalled();
		expect(mocks.addXp).toHaveBeenCalledWith(4);
		fireEvent.click(screen.getByRole("button", { name: /Novo desafio/ }));
		expect(
			screen.getByRole("heading", { name: "Desafie um amigo" }),
		).toBeInTheDocument();
	});

	it("ignora um segundo toque antes da próxima pergunta", () => {
		renderAt("/games/duel?d=5");
		fireEvent.click(screen.getByRole("button", { name: "Começar" }));
		const [first] = buildDuel(5, entries);
		const right = screen.getByRole("button", {
			name: new RegExp(`^${first?.answer}$`),
		});
		fireEvent.click(right);
		fireEvent.click(right);
		act(() => {
			vi.advanceTimersByTime(900);
		});
		expect(screen.getByText("Pergunta 2 de 10")).toBeInTheDocument();
	});
});
