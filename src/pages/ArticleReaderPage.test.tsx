import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { getArticle } from "@/lib/articles";
import { getArticleResult, saveArticleResult } from "@/lib/articles/progress";
import ArticleReaderPage from "@/pages/ArticleReaderPage";

const addXp = vi.hoisted(() => vi.fn());
vi.mock("@/contexts/GamificationContext", () => ({
	useGamification: () => ({ addXp }),
}));

const article = getArticle("why-we-yawn");
if (!article) throw new Error("artigo ausente");

const renderArticle = () =>
	render(
		<MemoryRouter initialEntries={["/articles/why-we-yawn"]}>
			<Routes>
				<Route path="/articles/:articleId" element={<ArticleReaderPage />} />
			</Routes>
		</MemoryRouter>,
	);

const finishQuiz = () => {
	for (const [index, question] of article.questions.entries()) {
		fireEvent.click(screen.getByRole("button", { name: question.answer }));
		fireEvent.click(screen.getByRole("button", { name: "Conferir" }));
		fireEvent.click(
			screen.getByRole("button", {
				name:
					index + 1 < article.questions.length ? "Próxima" : "Ver resultado",
			}),
		);
	}
};

describe("leitor de artigo", () => {
	beforeEach(() => {
		window.localStorage.clear();
		addXp.mockReset();
	});

	it("mostra tradução sob demanda", () => {
		renderArticle();
		expect(screen.queryByText(/Você está na aula/)).toBeNull();
		fireEvent.click(screen.getByRole("button", { name: /Mostrar tradução/ }));
		expect(screen.getByText(/Você está na aula/)).toBeVisible();
	});

	it("conclui o quiz, salva o resultado e dá 20 XP", () => {
		renderArticle();
		finishQuiz();
		expect(screen.getByText("4 de 4 (100%)")).toBeVisible();
		expect(screen.getByText(/\+20 XP/)).toBeVisible();
		expect(addXp).toHaveBeenCalledWith(20);
		expect(getArticleResult("why-we-yawn")).toMatchObject({
			score: 4,
			total: 4,
		});
	});

	it("dá menos XP ao repetir um artigo já concluído", () => {
		saveArticleResult("why-we-yawn", 4, 4);
		renderArticle();
		finishQuiz();
		expect(addXp).toHaveBeenCalledWith(5);
	});

	it("salva termo do glossário no caderno", () => {
		renderArticle();
		fireEvent.click(
			screen.getAllByRole("button", { name: /Salvar no caderno/ })[0],
		);
		const cards = window.localStorage.getItem("pobrelingo_srs_cards") ?? "";
		expect(cards).toContain("article-why-we-yawn");
	});

	it("avisa quando o artigo não existe", () => {
		render(
			<MemoryRouter initialEntries={["/articles/nao-existe"]}>
				<Routes>
					<Route path="/articles/:articleId" element={<ArticleReaderPage />} />
				</Routes>
			</MemoryRouter>,
		);
		expect(screen.getByText("Artigo não encontrado")).toBeVisible();
	});
});
