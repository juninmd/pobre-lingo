import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import DictionaryPage from "@/pages/DictionaryPage";

class MockIntersectionObserver {
	observe() {}
	unobserve() {}
	disconnect() {}
}

function LocationProbe() {
	const location = useLocation();
	return <output data-testid="search">{location.search}</output>;
}

const renderPage = (entry = "/dictionary") =>
	render(
		<MemoryRouter initialEntries={[entry]}>
			<DictionaryPage />
			<LocationProbe />
		</MemoryRouter>,
	);

describe("Dicionário", () => {
	beforeEach(() => {
		window.localStorage.clear();
		vi.stubGlobal("IntersectionObserver", MockIntersectionObserver);
	});

	it("abre já filtrado pela busca do link compartilhado", async () => {
		renderPage("/dictionary?q=ephemeral");

		expect(screen.getByPlaceholderText(/Buscar palavra/)).toHaveValue(
			"ephemeral",
		);
		expect(await screen.findByText("1 palavra encontrada")).toBeVisible();
		expect(screen.getAllByText("ephemeral").length).toBeGreaterThan(0);
	});

	it("encontra palavra em português ignorando acentos", async () => {
		renderPage("/dictionary?q=ola");
		expect(await screen.findByText("hello")).toBeVisible();
	});

	it("sugere a palavra certa para erro de digitação e aplica ao clicar", async () => {
		renderPage("/dictionary?q=ephemral");

		expect(
			screen.getByText("Nenhuma palavra encontrada para “ephemral”"),
		).toBeVisible();
		const suggestion = screen.getByRole("button", {
			name: "Buscar por ephemeral",
		});
		fireEvent.click(suggestion);

		expect(screen.getByPlaceholderText(/Buscar palavra/)).toHaveValue(
			"ephemeral",
		);
		await waitFor(() =>
			expect(screen.getByText("1 palavra encontrada")).toBeVisible(),
		);
	});

	it("limpa a busca e volta para a lista completa", async () => {
		renderPage("/dictionary?q=ephemral");
		fireEvent.click(screen.getByRole("button", { name: "Limpar busca" }));

		expect(screen.getByPlaceholderText(/Buscar palavra/)).toHaveValue("");
		await waitFor(() =>
			expect(screen.getByText(/palavras encontradas$/)).toBeVisible(),
		);
	});

	it("não inventa sugestão quando nada está perto", () => {
		renderPage("/dictionary?q=zzzzzzzz");
		expect(
			screen.getByText(/Tente buscar em inglês ou em português/),
		).toBeVisible();
		expect(
			screen.queryByRole("button", { name: /^Buscar por/ }),
		).not.toBeInTheDocument();
	});

	it("mantém a busca digitada no endereço para compartilhar", async () => {
		renderPage();
		fireEvent.change(screen.getByPlaceholderText(/Buscar palavra/), {
			target: { value: "houze" },
		});

		expect(screen.getByTestId("search")).toHaveTextContent("?q=houze");
		expect(
			await screen.findByRole("button", { name: "Buscar por house" }),
		).toBeVisible();
	});
});
