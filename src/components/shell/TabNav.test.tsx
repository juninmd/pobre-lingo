import { render, screen, within } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { appRoutes } from "@/app/Router";
import NotFoundPage from "@/pages/NotFoundPage";
import { NAV_TABS } from "./navTabs";
import { TabNav } from "./TabNav";
import "@testing-library/jest-dom/vitest";

const renderAt = (path: string, element = <TabNav />) => {
	const router = createMemoryRouter([{ path: "*", element }], {
		initialEntries: [path],
	});
	render(<RouterProvider router={router} />);
	return router;
};

// Sem matchMedia (jsdom) o TabNav desenha a barra do celular.
describe("TabNav no celular", () => {
	it("cada aba é um link com endereço, e só a atual é marcada", () => {
		renderAt("/games/hangman");
		const nav = screen.getByRole("navigation", { name: "Menu principal" });
		const links = within(nav).getAllByRole("link");
		expect(links.map((a) => a.getAttribute("href"))).toEqual(
			NAV_TABS.map((tab) => tab.href),
		);
		const current = links.filter((a) => a.hasAttribute("aria-current"));
		expect(current.map((a) => a.textContent)).toEqual(["Jogar"]);
	});

	it("o toque troca de rota sem recarregar", async () => {
		const router = renderAt("/");
		screen.getByRole("link", { name: "Aprender" }).click();
		await expect.poll(() => router.state.location.pathname).toBe("/learn");
	});
});

describe("endereços da jornada", () => {
	it("/curriculum, o endereço antigo, abre a aba Aprender", () => {
		const route = appRoutes[0].children?.[0].children?.find(
			(r) => r.path === "curriculum",
		);
		const router = createMemoryRouter(
			[{ path: "/curriculum", element: route?.element }, { path: "*" }],
			{ initialEntries: ["/curriculum"] },
		);
		render(<RouterProvider router={router} />);
		expect(router.state.location.pathname).toBe("/learn");
	});

	it("na página 404, Minha Jornada leva à trilha", () => {
		renderAt("/nada", <NotFoundPage />);
		expect(screen.getByRole("link", { name: "Minha Jornada" })).toHaveAttribute(
			"href",
			"/learn",
		);
	});
});
