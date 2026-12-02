import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import ContentShelfPage from "@/pages/ContentShelfPage";

vi.mock("@/lib/contentPacks/client", () => ({
	CONTENT_AVAILABLE: true,
	fetchContentPack: vi.fn(async () => ({ version: 1, items: [] })),
}));

const renderPage = () =>
	render(
		<MemoryRouter>
			<ContentShelfPage />
		</MemoryRouter>,
	);

describe("Prateleira de conteúdo", () => {
	beforeEach(() => window.localStorage.clear());

	it("abre com o pacote do app e os filtros", () => {
		renderPage();
		expect(screen.getByRole("heading", { name: "Prateleira" })).toBeVisible();
		expect(screen.getByText(/Tudo/)).toBeVisible();
		expect(screen.getByRole("button", { name: "Falso amigo" })).toBeVisible();
		expect(screen.getByText(/\d+ de \d+ dicas/)).toBeVisible();
		expect(screen.getByText("under the weather")).toBeVisible();
	});

	it("filtra por tipo", () => {
		renderPage();
		fireEvent.click(screen.getByRole("button", { name: "Pronúncia" }));
		expect(screen.getByText(/de \d+ dicas/)).toBeVisible();
		expect(screen.getByText(/th: língua entre os dentes/)).toBeVisible();
		expect(screen.queryByText("under the weather")).toBeNull();
	});

	it("busca por palavra em inglês ou português", () => {
		renderPage();
		const search = screen.getByRole("searchbox", {
			name: /Buscar no conteúdo/,
		});
		fireEvent.change(search, { target: { value: "piece of cake" } });
		expect(screen.getByText("a piece of cake")).toBeVisible();
		expect(screen.queryByText("under the weather")).toBeNull();
	});

	it("avisa quando nada casa com a busca", () => {
		renderPage();
		fireEvent.change(
			screen.getByRole("searchbox", { name: /Buscar no conteúdo/ }),
			{ target: { value: "zzzz-nao-existe" } },
		);
		expect(screen.getByText(/Nada encontrado/i)).toBeVisible();
	});

	it("guarda uma dica no caderno de revisão", () => {
		renderPage();
		const buttons = screen.getAllByRole("button", {
			name: /Salvar no caderno/,
		});
		fireEvent.click(buttons[0]);
		const cards = window.localStorage.getItem("pobrelingo_srs_cards") ?? "";
		expect(cards).toContain('"source":"vocabulary"');
		expect(cards).toContain("content-");
	});
});
