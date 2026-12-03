import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";
import { saveArticleResult } from "@/lib/articles/progress";
import ArticlesPage from "@/pages/ArticlesPage";

const renderPage = () =>
	render(
		<MemoryRouter>
			<ArticlesPage />
		</MemoryRouter>,
	);

describe("lista de artigos", () => {
	beforeEach(() => window.localStorage.clear());

	it("lista os oito artigos com filtro de nível", () => {
		renderPage();
		expect(screen.getByRole("heading", { name: "Artigos" })).toBeVisible();
		expect(
			screen.getAllByRole("link", { name: /Ler artigo|Ler de novo/ }),
		).toHaveLength(8);
		expect(screen.getByText("0/8 lidos")).toBeVisible();
	});

	it("filtra por nível", () => {
		renderPage();
		fireEvent.click(screen.getByRole("button", { name: "B2" }));
		expect(screen.getAllByRole("link", { name: /Ler artigo/ })).toHaveLength(2);
	});

	it("mostra o resultado de quem já leu", () => {
		saveArticleResult("why-we-yawn", 3, 4);
		renderPage();
		expect(screen.getByText("1/8 lidos")).toBeVisible();
		expect(screen.getByText("3/4")).toBeVisible();
	});
});
