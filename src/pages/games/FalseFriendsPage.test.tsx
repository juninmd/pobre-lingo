import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import FalseFriendsPage from "./FalseFriendsPage";

const mocks = vi.hoisted(() => ({
	addXp: vi.fn(),
	addStreak: vi.fn(),
	logActivity: vi.fn(),
	confetti: vi.fn(),
}));

vi.mock("@/contexts/GamificationContext", () => ({
	useGamification: () => ({ addXp: mocks.addXp, addStreak: mocks.addStreak }),
}));
vi.mock("@/hooks/useActivityLog", () => ({
	useActivityLog: () => ({ logActivity: mocks.logActivity }),
}));
vi.mock("@/hooks/useStudyLog", () => ({ useStudyTimer: vi.fn() }));
vi.mock("@/lib/confetti", () => ({ fireConfetti: mocks.confetti }));
vi.mock("@/lib/falseFriends/items", () => ({
	falseFriendItems: [
		{
			id: "pretend",
			pt: "Eu pretendo viajar.",
			right: "I intend to travel.",
			trap: "I pretend to travel.",
			tip: "Pretend é fingir.",
		},
		{
			id: "push",
			pt: "Puxe a porta.",
			right: "Pull the door.",
			trap: "Push the door.",
			tip: "Push é empurrar.",
		},
	],
}));

function renderPage() {
	render(
		<MemoryRouter>
			<FalseFriendsPage />
		</MemoryRouter>,
	);
	fireEvent.click(screen.getByRole("button", { name: /Começar rodada/ }));
}

/** Responde a pergunta na tela, certo ou errado, e avança. */
function answer(correct: boolean) {
	const question = screen.getByText(/“/).textContent ?? "";
	const isPretend = question.includes("pretendo");
	const right = isPretend ? "I intend to travel." : "Pull the door.";
	const trap = isPretend ? "I pretend to travel." : "Push the door.";
	fireEvent.click(screen.getByRole("button", { name: correct ? right : trap }));
}

describe("FalseFriendsPage", () => {
	beforeEach(() => {
		for (const fn of Object.values(mocks)) fn.mockClear();
	});

	it("mostra a dica depois de cair na armadilha", () => {
		renderPage();
		answer(false);
		expect(screen.getByRole("status")).toHaveTextContent("Caiu na armadilha!");
		expect(screen.getByRole("button", { name: "Próxima" })).toBeVisible();
	});

	it("termina a rodada com XP, ofensiva e confete quando acerta tudo", () => {
		renderPage();
		answer(true);
		expect(screen.getByRole("status")).toHaveTextContent("Isso!");
		fireEvent.click(screen.getByRole("button", { name: "Próxima" }));
		answer(true);
		fireEvent.click(screen.getByRole("button", { name: "Ver resultado" }));
		expect(screen.getByText("2/2")).toBeVisible();
		expect(mocks.addXp).toHaveBeenCalledWith(10);
		expect(mocks.addStreak).toHaveBeenCalledTimes(1);
		expect(mocks.logActivity).toHaveBeenCalledTimes(1);
		expect(mocks.confetti).toHaveBeenCalledTimes(1);
	});

	it("não dá XP quando erra tudo, mas conta o dia", () => {
		renderPage();
		answer(false);
		fireEvent.click(screen.getByRole("button", { name: "Próxima" }));
		answer(false);
		fireEvent.click(screen.getByRole("button", { name: "Ver resultado" }));
		expect(screen.getByText("0/2")).toBeVisible();
		expect(mocks.addXp).not.toHaveBeenCalled();
		expect(mocks.addStreak).toHaveBeenCalledTimes(1);
		expect(mocks.confetti).not.toHaveBeenCalled();
	});
});
