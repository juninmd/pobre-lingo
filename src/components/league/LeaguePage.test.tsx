import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";
import { LeagueWidget } from "@/components/league/LeagueWidget";
import { addWeeklyXp } from "@/lib/league/xpLedger";
import LeaguePage from "@/pages/LeaguePage";

const renderPage = () =>
	render(
		<MemoryRouter>
			<LeaguePage />
		</MemoryRouter>,
	);

describe("Liga semanal", () => {
	beforeEach(() => window.localStorage.clear());

	it("mostra a divisão, os dez participantes e a sua linha", () => {
		renderPage();
		expect(screen.getByRole("heading", { name: "Liga semanal" })).toBeVisible();
		expect(screen.getByRole("table")).toBeVisible();
		expect(screen.getAllByRole("row")).toHaveLength(11);
		expect(screen.getByText("Você")).toBeVisible();
		expect(screen.getByText("Liga Bronze")).toBeVisible();
	});

	it("usa o XP da semana para posicionar o aluno", () => {
		addWeeklyXp(5_000);
		renderPage();
		expect(screen.getByText(/Você está na zona de promoção/i)).toBeVisible();
		expect(screen.getAllByText(/5000/).length).toBeGreaterThan(0);
	});

	it("explica que os rivais são simulados", () => {
		renderPage();
		expect(screen.getAllByText(/rivais são simulados/i).length).toBeGreaterThan(
			0,
		);
		expect(screen.getByText(/Como a liga funciona/i)).toBeVisible();
	});

	it("o widget leva para a liga", () => {
		render(
			<MemoryRouter>
				<LeagueWidget />
			</MemoryRouter>,
		);
		expect(screen.getByRole("link", { name: /Ver liga/i })).toHaveAttribute(
			"href",
			"/league",
		);
		expect(screen.getByText(/de 10/)).toBeVisible();
	});
});
