import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import NotebookPage from "@/pages/NotebookPage";

vi.mock("@/contexts/GamificationContext", () => ({
	useGamification: () => ({ addXp: vi.fn() }),
}));
vi.mock("@/lib/tts", () => ({
	tts: { speak: vi.fn(), cancel: vi.fn() },
}));
vi.mock("@/lib/confetti", () => ({
	triggerConfetti: vi.fn(),
}));

const renderPage = () =>
	render(
		<MemoryRouter>
			<NotebookPage />
		</MemoryRouter>,
	);

describe("Caderninho", () => {
	beforeEach(() => {
		localStorage.clear();
		localStorage.setItem(
			"pobrelingo_vocabulary_notebook",
			JSON.stringify(["dict1", "dict3"]),
		);
	});

	it("abre direto no ditado quando essa foi a última aba", () => {
		localStorage.setItem("pobrelingo_notebook_tab", JSON.stringify("ditado"));
		renderPage();
		expect(screen.getByLabelText("Escreva a palavra em inglês")).toBeVisible();
	});

	it("lembra a aba escolhida ao alternar para o ditado", () => {
		renderPage();
		expect(screen.getByText("Lista (2)")).toBeVisible();
		fireEvent.click(screen.getByText("Ditado"));
		expect(screen.getByLabelText("Escreva a palavra em inglês")).toBeVisible();
		expect(
			JSON.parse(localStorage.getItem("pobrelingo_notebook_tab") ?? "null"),
		).toBe("ditado");
	});
});
