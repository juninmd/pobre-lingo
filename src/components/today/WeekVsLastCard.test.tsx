import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { WeekVsLastCard } from "@/components/today/WeekVsLastCard";
import { STUDY_LOG_KEY } from "@/lib/studyTime";

describe("Sua semana", () => {
	beforeEach(() => {
		localStorage.clear();
		vi.useFakeTimers({ toFake: ["Date"] });
		vi.setSystemTime(new Date(2026, 11, 23, 21, 0));
	});
	afterEach(() => vi.useRealTimers());

	it("shows both weeks up to today and how much is missing", () => {
		localStorage.setItem(
			STUDY_LOG_KEY,
			JSON.stringify({
				wordsRead: 0,
				days: {
					"2026-12-22": { listening: 600 },
					"2026-12-15": { reading: 1200 },
				},
			}),
		);
		render(<WeekVsLastCard />);
		expect(screen.getByRole("heading", { name: "Sua semana" })).toBeVisible();
		expect(screen.getByText("até quarta")).toBeVisible();
		expect(screen.getByText("10 min")).toBeVisible();
		expect(screen.getByText("20 min")).toBeVisible();
		expect(
			screen.getByText("Faltam 10 min para alcançar a semana passada."),
		).toBeVisible();
	});

	it("invites to start when both weeks are empty", () => {
		render(<WeekVsLastCard />);
		expect(screen.getByText(/Semana nova/)).toBeVisible();
	});
});
