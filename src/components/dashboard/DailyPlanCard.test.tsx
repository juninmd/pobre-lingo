import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";
import { DailyPlanCard } from "@/components/dashboard/DailyPlanCard";
import { addWeeklyXp } from "@/lib/league/xpLedger";
import { discoverEnding } from "@/lib/stories/discovered";
import { estimateVocabulary } from "@/lib/vocabTest/estimate";
import { saveVocabEstimate } from "@/lib/vocabTest/store";

const renderCard = () =>
	render(
		<MemoryRouter>
			<DailyPlanCard />
		</MemoryRouter>,
	);

describe("Plano do dia", () => {
	beforeEach(() => window.localStorage.clear());

	it("reúne as quatro telas novas com link", () => {
		renderCard();
		expect(screen.getByText("Plano do dia")).toBeVisible();
		for (const href of ["/coach", "/stories", "/content", "/word-test"]) {
			expect(
				screen
					.getAllByRole("link")
					.some((link) => link.getAttribute("href") === href),
			).toBe(true);
		}
	});

	it("mostra o XP e a posição da liga", () => {
		addWeeklyXp(120);
		renderCard();
		expect(screen.getByText(/120 XP nesta semana/)).toBeVisible();
		expect(screen.getByText(/de 10/)).toBeVisible();
	});

	it("usa o último resultado do teste de vocabulário", () => {
		const result = estimateVocabulary([
			{ band: 1, correct: true },
			{ band: 1, correct: true },
		]);
		saveVocabEstimate({
			...result,
			date: "2026-12-02T00:00:00.000Z",
			questions: 2,
			correct: 2,
		});
		renderCard();
		expect(screen.getByText(/~1\.000 palavras/)).toBeVisible();
	});

	it("conta os finais descobertos", () => {
		discoverEnding("umbrella-mixup", "end-good");
		renderCard();
		expect(screen.getByText(/1\/15 finais descobertos/)).toBeVisible();
	});
});
