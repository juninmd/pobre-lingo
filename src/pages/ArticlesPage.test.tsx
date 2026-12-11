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

	it("lista os dez artigos com filtro de nível", () => {
		renderPage();
		expect(screen.getByRole("heading", { name: "Artigos" })).toBeVisible();
		expect(
			screen.getAllByRole("link", { name: /Ler artigo|Ler de novo/ }),
		).toHaveLength(10);
		expect(screen.getByText("0/10 lidos")).toBeVisible();
	});

	it("filtra por nível", () => {
		renderPage();
		fireEvent.click(screen.getByRole("button", { name: "B2" }));
		expect(screen.getAllByRole("link", { name: /Ler artigo/ })).toHaveLength(3);
	});

	it("mostra o resultado de quem já leu", () => {
		saveArticleResult("why-we-yawn", 3, 4);
		renderPage();
		expect(screen.getByText("1/10 lidos")).toBeVisible();
		expect(screen.getByText("3/4")).toBeVisible();
	});
});
