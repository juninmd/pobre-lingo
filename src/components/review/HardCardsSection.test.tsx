import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { HardCardsSection } from "@/components/review/HardCardsSection";
import type { ReviewCard } from "@/lib/srsTypes";

const card = (front: string, back: string, lapses: number): ReviewCard => ({
	id: front,
	source: "vocabulary",
	front,
	back,
	repetitions: 0,
	easeFactor: 2.5,
	intervalDays: 0,
	dueAt: "2026-12-30T00:00:00.000Z",
	lapses,
	createdAt: "2026-12-01T00:00:00.000Z",
});

const cards = [card("though", "embora", 4), card("rather", "em vez de", 2)];

describe("HardCardsSection", () => {
	it("renders nothing without hard cards", () => {
		const { container } = render(<HardCardsSection cards={[]} />);
		expect(container).toBeEmptyDOMElement();
	});

	it("lists the cards with how often each was missed", () => {
		render(<HardCardsSection cards={cards} />);
		expect(
			screen.getByRole("heading", { name: "Palavras que mais escapam" }),
		).toBeVisible();
		expect(screen.getByText("errou 4×")).toBeVisible();
		expect(screen.getByText("though")).toBeVisible();
	});

	it("runs a drill and reports how many were remembered", () => {
		render(<HardCardsSection cards={cards} />);
		fireEvent.click(
			screen.getByRole("button", { name: /Treinar estas 2 agora/ }),
		);
		expect(screen.getByText("1 de 2")).toBeVisible();
		fireEvent.click(screen.getByRole("button", { name: /Mostrar resposta/ }));
		expect(screen.getByText("embora")).toBeVisible();
		fireEvent.click(screen.getByRole("button", { name: /Lembrei/ }));
		fireEvent.click(screen.getByRole("button", { name: /Mostrar resposta/ }));
		fireEvent.click(screen.getByRole("button", { name: /Ainda não/ }));
		expect(screen.getByRole("status")).toHaveTextContent("Você lembrou 1 de 2");
		fireEvent.click(screen.getByRole("button", { name: /Voltar à lista/ }));
		expect(screen.getByText("errou 2×")).toBeVisible();
	});
});
