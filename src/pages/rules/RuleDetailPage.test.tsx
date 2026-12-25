import { fireEvent, render, screen } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";
import { GamificationProvider } from "@/contexts/GamificationContext";
import { NotificationProvider } from "@/contexts/NotificationContext";
import RuleDetailPage from "./RuleDetailPage";
import "@testing-library/jest-dom/vitest";

const open = (path: string) => {
	const router = createMemoryRouter(
		[{ path: "/rules/:categoryId/:ruleId", element: <RuleDetailPage /> }],
		{ initialEntries: [path] },
	);
	render(
		<NotificationProvider>
			<GamificationProvider>
				<RouterProvider router={router} />
			</GamificationProvider>
		</NotificationProvider>,
	);
	return router;
};
const done = () =>
	screen.queryByRole("button", { name: "Marcar como Dominada" });

describe("RuleDetailPage", () => {
	beforeEach(() => localStorage.clear());

	it("lição de uma regra: dá para concluir na própria tela", () => {
		open(
			"/rules/verbos/present-simple?module=foundations&lesson=present-simple-intro",
		);
		expect(screen.getByLabelText("Regra 1 de 1")).toBeInTheDocument();
		expect(done()).toBeInTheDocument();
	});

	it("lição de três regras: passa por elas, em categorias diferentes, e conclui na última", async () => {
		const q = "?module=verb-tenses&lesson=present-tenses-lesson";
		const router = open(`/rules/tempos-verbais/present-tenses${q}`);
		expect(done()).toBeNull();
		fireEvent.click(screen.getByRole("button", { name: "Próxima" }));
		expect(await screen.findByLabelText("Regra 2 de 3")).toBeInTheDocument();
		expect(router.state.location.pathname).toBe("/rules/verbos/present-simple");
		fireEvent.click(screen.getByRole("button", { name: "Próxima" }));
		expect(await screen.findByLabelText("Regra 3 de 3")).toBeInTheDocument();
		expect(done()).toBeInTheDocument();
	});

	it("fora da trilha segue a categoria inteira", () => {
		open("/rules/verbos/present-simple");
		expect(screen.getByLabelText(/^Regra \d+ de 9$/)).toBeInTheDocument();
	});
});
