import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import StoriesPage from "@/pages/StoriesPage";
import StoryPlayerPage from "@/pages/StoryPlayerPage";

const addXp = vi.hoisted(() => vi.fn());
vi.mock("@/contexts/GamificationContext", () => ({
	useGamification: () => ({ addXp }),
}));

const renderStory = () =>
	render(
		<MemoryRouter initialEntries={["/stories/umbrella-mixup"]}>
			<Routes>
				<Route path="/stories/:storyId" element={<StoryPlayerPage />} />
			</Routes>
		</MemoryRouter>,
	);

describe("Histórias interativas", () => {
	beforeEach(() => {
		window.localStorage.clear();
		addXp.mockReset();
	});

	it("lista as histórias com nível e finais", () => {
		render(
			<MemoryRouter>
				<StoriesPage />
			</MemoryRouter>,
		);
		expect(
			screen.getByRole("heading", { name: "Histórias interativas" }),
		).toBeVisible();
		expect(screen.getByText("O guarda-chuva trocado")).toBeVisible();
		expect(screen.getAllByText(/0\/3 finais/).length).toBeGreaterThan(0);
	});

	it("joga a história e chega a um final bom", () => {
		renderStory();
		expect(screen.getByText(/It is raining hard in Dublin/)).toBeVisible();
		fireEvent.click(
			screen.getByRole("button", {
				name: /Excuse me, I think that's my umbrella/,
			}),
		);
		fireEvent.click(
			screen.getByRole("button", { name: /Mine has a red handle/ }),
		);
		fireEvent.click(
			screen.getByRole("button", { name: /No problem. It happens/ }),
		);
		expect(screen.getByText("Seco e tranquilo")).toBeVisible();
		expect(screen.getByText("Final bom")).toBeVisible();
		expect(addXp).toHaveBeenCalledWith(30);
		expect(
			JSON.parse(
				window.localStorage.getItem("pobrelingo_story_endings") ?? "{}",
			),
		).toEqual({ "umbrella-mixup": ["end-good"] });
	});

	it("vale menos XP quando o final já foi descoberto", () => {
		renderStory();
		const playToEnding = () => {
			fireEvent.click(
				screen.getByRole("button", {
					name: /Excuse me, I think that's my umbrella/,
				}),
			);
			fireEvent.click(
				screen.getByRole("button", { name: /Mine has a red handle/ }),
			);
			fireEvent.click(
				screen.getByRole("button", { name: /No problem. It happens/ }),
			);
		};
		playToEnding();
		expect(addXp).toHaveBeenLastCalledWith(30);
		fireEvent.click(
			screen.getByRole("button", { name: /Tentar outro caminho/ }),
		);
		playToEnding();
		expect(addXp).toHaveBeenLastCalledWith(5);
	});

	it("mostra o feedback da escolha feita", () => {
		renderStory();
		fireEvent.click(
			screen.getByRole("button", {
				name: /Excuse me, I think that's my umbrella/,
			}),
		);
		expect(
			screen.getByText(/Direto e educado: você abre a conversa/),
		).toBeInTheDocument();
	});

	it("guarda as frases da história no caderno", () => {
		renderStory();
		for (const label of [
			/Excuse me, I think that's my umbrella/,
			/Mine has a red handle/,
			/No problem. It happens/,
		]) {
			fireEvent.click(screen.getByRole("button", { name: label }));
		}
		fireEvent.click(
			screen.getByRole("button", { name: /Salvar frases no caderno/ }),
		);
		const cards = window.localStorage.getItem("pobrelingo_srs_cards") ?? "";
		expect(cards).toContain("story-umbrella-mixup");
	});

	it("permite recomeçar e escolher outro caminho", () => {
		renderStory();
		fireEvent.click(
			screen.getByRole("button", { name: /Say nothing and leave/ }),
		);
		fireEvent.click(
			screen.getByRole("button", { name: /Go home and forget it/ }),
		);
		expect(screen.getByText("Molhado, mas experiente")).toBeVisible();
		fireEvent.click(
			screen.getByRole("button", { name: /Tentar outro caminho/ }),
		);
		expect(screen.getByText(/It is raining hard in Dublin/)).toBeVisible();
	});

	it("avisa quando a história não existe", () => {
		render(
			<MemoryRouter initialEntries={["/stories/nope"]}>
				<Routes>
					<Route path="/stories/:storyId" element={<StoryPlayerPage />} />
				</Routes>
			</MemoryRouter>,
		);
		expect(screen.getByText("História não encontrada")).toBeVisible();
	});
});
