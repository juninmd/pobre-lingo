import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MonthCalendarCard } from "./MonthCalendarCard";

const now = new Date(2026, 11, 23, 15);
const log = {
	days: {
		"2026-12-21": { study: 300 },
		"2026-12-22": { reading: 120 },
		"2026-12-23": { listening: 60 },
		"2026-11-04": { study: 600 },
	},
	wordsRead: 0,
};

describe("MonthCalendarCard", () => {
	it("mostra quantos dias o aluno estudou no mês atual", () => {
		render(<MonthCalendarCard log={log} now={now} />);
		expect(screen.getByText("Você estudou 3 dias neste mês.")).toBeVisible();
		expect(
			screen.getByText("Maior sequência no mês: 3 dias seguidos"),
		).toBeVisible();
		expect(
			screen.getByRole("img", { name: "21 de dezembro: estudou 5 min" }),
		).toBeVisible();
		expect(
			screen.getByRole("img", { name: "1 de dezembro: sem estudo" }),
		).toBeVisible();
		expect(screen.getByText("Tempo de estudo no mês: 8 min")).toBeVisible();
		expect(screen.getByRole("button", { name: "Próximo mês" })).toBeDisabled();
	});

	it("navega para o mês anterior e volta", () => {
		render(<MonthCalendarCard log={log} now={now} />);
		fireEvent.click(screen.getByRole("button", { name: "Mês anterior" }));
		expect(screen.getByText("Novembro de 2026")).toBeVisible();
		expect(screen.getByText("Você estudou 1 dia em novembro.")).toBeVisible();
		expect(screen.queryByText(/Maior sequência/)).not.toBeInTheDocument();
		fireEvent.click(screen.getByRole("button", { name: "Próximo mês" }));
		expect(screen.getByText("Dezembro de 2026")).toBeVisible();
	});

	it("não deixa voltar além de um ano", () => {
		render(<MonthCalendarCard log={log} now={now} />);
		const previous = screen.getByRole("button", { name: "Mês anterior" });
		for (let i = 0; i < 12; i++) fireEvent.click(previous);
		expect(screen.getByText("Dezembro de 2025")).toBeVisible();
		expect(previous).toBeDisabled();
	});
});
