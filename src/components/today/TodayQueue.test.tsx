import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { TodayQueue } from "./TodayQueue";

const srs = vi.hoisted(() => ({ dueCards: [] as unknown[] }));
vi.mock("@/hooks/useSrs", () => ({ useSrs: () => srs }));

const renderQueue = () =>
	render(
		<MemoryRouter>
			<TodayQueue />
		</MemoryRouter>,
	);

const hrefs = () =>
	screen.getAllByRole("link").map((link) => link.getAttribute("href"));

describe("Para hoje", () => {
	it("sem cartas vencidas, não mostra a revisão vazia e traz quatro atividades", () => {
		srs.dueCards = [];
		renderQueue();
		expect(screen.getByRole("heading", { name: "Para hoje" })).toBeVisible();
		expect(hrefs()).toHaveLength(4);
		expect(hrefs()).not.toContain("/review");
		expect(new Set(hrefs()).size).toBe(4);
	});

	it("com cartas vencidas, a revisão vem primeiro", () => {
		srs.dueCards = [{}, {}, {}];
		renderQueue();
		expect(hrefs()[0]).toBe("/review");
		expect(screen.getByText("Revisar 3 cartas")).toBeVisible();
		expect(hrefs()).toHaveLength(4);
	});
});
