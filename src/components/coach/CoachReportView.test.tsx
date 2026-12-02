import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";
import { CoachReportView } from "@/components/coach/CoachReportView";
import { analyzeSession } from "@/lib/coach/analyze";
import { getCoachScenario } from "@/lib/coach/scenarios";
import type { CoachSession, CoachTurn } from "@/lib/coach/types";

const scenario = getCoachScenario("job-interview");
const turns: CoachTurn[] = [
	{ role: "assistant", content: scenario.openingEn },
	{
		role: "user",
		content:
			"I have 30 years and I worked in support for three years. I like very much to help people and I am good in english.",
	},
];

function makeSession(): CoachSession {
	return {
		id: "sessao-teste",
		scenarioId: scenario.id,
		level: scenario.level,
		startedAt: "2026-12-01T10:00:00.000Z",
		endedAt: "2026-12-01T10:08:00.000Z",
		turns,
		report: analyzeSession(turns, scenario),
		savedCardIds: [],
	};
}

const renderReport = () =>
	render(
		<MemoryRouter>
			<CoachReportView session={makeSession()} />
		</MemoryRouter>,
	);

describe("CoachReportView", () => {
	beforeEach(() => window.localStorage.clear());

	it("mostra nota, nível e os quatro eixos", () => {
		renderReport();
		expect(screen.getByRole("img", { name: /Nota da aula/i })).toBeVisible();
		expect(screen.getAllByText(/de 100/i).length).toBeGreaterThan(0);
		expect(screen.getByText(/Estimativa da sessão/i)).toBeVisible();
		expect(screen.getAllByText("Fluência").length).toBeGreaterThan(0);
		expect(screen.getAllByText("Interação").length).toBeGreaterThan(0);
	});

	it("lista as correções com o motivo em português", () => {
		renderReport();
		expect(screen.getByText("Correções da sua fala")).toBeVisible();
		expect(screen.getAllByText(/I am 30 years old/).length).toBeGreaterThan(0);
		expect(screen.getAllByText(/Idade em inglês/).length).toBeGreaterThan(0);
	});

	it("leva para a regra relacionada ao erro", () => {
		renderReport();
		const links = screen.getAllByRole("link", { name: "Ver a regra" });
		expect(links.length).toBeGreaterThan(0);
		expect(links[0].getAttribute("href")).toMatch(/^\/rules\//);
	});

	it("salva a correção no caderno de revisão", () => {
		renderReport();
		const save = screen.getAllByRole("button", { name: /Salvar no caderno/i });
		fireEvent.click(save[0]);
		expect(screen.getAllByText("No caderno").length).toBeGreaterThan(0);
		const cards = window.localStorage.getItem("pobrelingo_srs_cards") ?? "";
		expect(cards).toContain('"source":"coach"');
	});

	it("mostra os próximos passos como links internos", () => {
		renderReport();
		expect(screen.getByText("Próximos passos")).toBeVisible();
		const repeat = screen.getByRole("link", { name: /Repetir esta aula/i });
		expect(repeat.getAttribute("href")).toBe("/coach?cenario=job-interview");
	});

	it("deixa claro como a nota foi calculada", () => {
		renderReport();
		expect(screen.getByText("Como calculamos estas notas")).toBeVisible();
		expect(
			screen.getByText(/nunca substitui uma avaliação/i),
		).toBeInTheDocument();
	});
});
