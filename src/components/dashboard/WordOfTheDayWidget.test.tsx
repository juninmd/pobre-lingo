import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { WordOfTheDayWidget } from "./WordOfTheDayWidget";

vi.mock("@/hooks/useGuidedCourse", () => ({
	useGuidedCourse: () => ({ progress: {} }),
}));
vi.mock("@/lib/course/progress", () => ({ nextCourseLesson: () => null }));
vi.mock("@/hooks/useWordOfTheDay", () => ({
	useWordOfTheDay: () => ({
		id: "a1-0042",
		word: "borrow",
		translation: "pegar emprestado",
		pos: "verb",
		band: 1,
		level: "A1",
	}),
}));

const CARDS_KEY = "pobrelingo_srs_cards";
const stored = () => JSON.parse(localStorage.getItem(CARDS_KEY) ?? "[]");
const renderWidget = () =>
	render(
		<MemoryRouter>
			<WordOfTheDayWidget />
		</MemoryRouter>,
	);

describe("WordOfTheDayWidget", () => {
	beforeEach(() => {
		localStorage.clear();
		localStorage.setItem("pobrelingo_srs_migrated_v1", "true");
	});

	it("guarda a palavra do dia na revisão uma vez só", () => {
		renderWidget();
		fireEvent.click(screen.getByRole("button", { name: /Guardar na revisão/ }));

		expect(stored()).toHaveLength(1);
		expect(stored()[0]).toMatchObject({
			id: "core-a1-0042",
			source: "vocabulary",
			front: "borrow",
			back: "pegar emprestado",
		});
		const saved = screen.getByRole("button", { name: /Está na sua revisão/ });
		expect(saved).toBeDisabled();
	});

	it("reconhece a palavra que já veio do cofre de vocabulário", () => {
		localStorage.setItem(
			CARDS_KEY,
			JSON.stringify([
				{
					id: "core-a1-0042",
					source: "vocabulary",
					front: "borrow",
					back: "pegar emprestado",
					repetitions: 2,
					easeFactor: 2.5,
					intervalDays: 6,
					dueAt: "2099-01-01T00:00:00.000Z",
					lapses: 0,
					createdAt: "2026-01-01T00:00:00.000Z",
				},
			]),
		);
		renderWidget();
		expect(
			screen.getByRole("button", { name: /Está na sua revisão/ }),
		).toBeDisabled();
		expect(stored()[0].repetitions).toBe(2);
	});
});
