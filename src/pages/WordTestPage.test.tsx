import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { WordQuestion } from "@/lib/vocabTest/sampler";
import WordTestPage from "@/pages/WordTestPage";

const addXp = vi.hoisted(() => vi.fn());
vi.mock("@/contexts/GamificationContext", () => ({
	useGamification: () => ({ addXp }),
}));

const questions: WordQuestion[] = [
	{
		word: {
			id: "w-apple",
			word: "apple",
			translation: "maçã",
			pos: "noun",
			band: 1,
			level: "A1",
		},
		options: ["maçã", "banana", "carro", "casa"],
	},
	{
		word: {
			id: "w-run",
			word: "run",
			translation: "correr",
			pos: "verb",
			band: 2,
			level: "A1",
		},
		options: ["correr", "dormir", "comer", "falar"],
	},
];

vi.mock("@/lib/vocabTest/sampler", async (importOriginal) => {
	const actual =
		await importOriginal<typeof import("@/lib/vocabTest/sampler")>();
	return { ...actual, buildQuestions: () => questions };
});

const renderPage = () =>
	render(
		<MemoryRouter>
			<WordTestPage />
		</MemoryRouter>,
	);

const answerAll = (correct = true) => {
	fireEvent.click(screen.getByRole("button", { name: "Começar o teste" }));
	for (const question of questions) {
		fireEvent.click(
			screen.getByRole("button", {
				name: correct ? question.word.translation : question.options[1],
			}),
		);
		fireEvent.click(screen.getByRole("button", { name: "Próxima" }));
	}
};

describe("Teste de vocabulário", () => {
	beforeEach(() => {
		window.localStorage.clear();
		addXp.mockReset();
	});

	it("explica o teste antes de começar", () => {
		renderPage();
		expect(screen.getByText(/50 palavras, cerca de 4 minutos/)).toBeVisible();
		expect(screen.getByText(/não é um exame/)).toBeVisible();
	});

	it("mostra a palavra, o feedback e a próxima pergunta", () => {
		renderPage();
		fireEvent.click(screen.getByRole("button", { name: "Começar o teste" }));
		expect(screen.getByText("apple")).toBeVisible();
		fireEvent.click(screen.getByRole("button", { name: "maçã" }));
		expect(screen.getByText("Isso mesmo.")).toBeVisible();
		fireEvent.click(screen.getByRole("button", { name: "Próxima" }));
		expect(screen.getByText("run")).toBeVisible();
	});

	it("estima as palavras e o nível ao terminar", () => {
		renderPage();
		answerAll(true);
		expect(screen.getByText("2.000")).toBeVisible();
		expect(screen.getByText(/de 2 acertos/)).toBeVisible();
		expect(screen.getByText("A1")).toBeVisible();
		expect(screen.getByText("+25 XP")).toBeVisible();
		expect(addXp).toHaveBeenCalledWith(25);
		const saved = window.localStorage.getItem("pobrelingo_vocab_estimate");
		expect(saved).toContain('"estimate":2000');
	});

	it("marca os acertos como palavras conhecidas", () => {
		renderPage();
		answerAll(true);
		fireEvent.click(
			screen.getByRole("button", { name: /Marcar acertos como conhecidas/ }),
		);
		const known = window.localStorage.getItem("pobrelingo_known_words") ?? "";
		expect(known).toContain("w-apple");
		expect(known).toContain("w-run");
	});

	it("mostra a correção quando a resposta está errada", () => {
		renderPage();
		fireEvent.click(screen.getByRole("button", { name: "Começar o teste" }));
		fireEvent.click(screen.getByRole("button", { name: "banana" }));
		expect(screen.getByText(/A resposta era: maçã/)).toBeVisible();
	});

	it("oferece salvar os erros no caderno", () => {
		renderPage();
		answerAll(false);
		expect(screen.getByText(/0 de 2 acertos/)).toBeVisible();
		fireEvent.click(
			screen.getByRole("button", { name: /Salvar 2 erros no caderno/ }),
		);
		const cards = window.localStorage.getItem("pobrelingo_srs_cards") ?? "";
		expect(cards).toContain("vocab-test-w-apple");
	});
});
