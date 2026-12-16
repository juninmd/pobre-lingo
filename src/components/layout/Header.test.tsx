import { render, screen } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { Header } from "./Header";

// Mock dependencies
vi.mock("@/contexts/GamificationContext", () => ({
	useGamification: () => ({ gems: 42, addXP: vi.fn() }),
	GamificationProvider: ({ children }: { children: React.ReactNode }) => (
		<>{children}</>
	),
}));

vi.mock("@/contexts/ThemeContext", () => ({
	useTheme: () => ({ theme: "light", setTheme: vi.fn() }),
}));

vi.mock("@/components/notifications/NotificationCenter", () => ({
	NotificationCenter: () => (
		<div data-testid="notification-center">Notifications</div>
	),
}));

vi.mock("@/components/common/GlobalSearchTrigger", () => ({
	GlobalSearchTrigger: () => (
		<button type="button" data-testid="search-trigger">
			Search
		</button>
	),
}));

describe("Header", () => {
	it("shows the brand, the coins, the search and the notifications", () => {
		render(
			<BrowserRouter>
				<Header onSearchOpen={vi.fn()} />
			</BrowserRouter>,
		);

		expect(screen.getAllByText("PobreLingo").length).toBeGreaterThan(0);
		expect(screen.getByTitle("PobreCoins")).toHaveTextContent("42");
		expect(screen.getByTestId("notification-center")).toBeInTheDocument();
		expect(screen.getAllByTestId("search-trigger").length).toBeGreaterThan(0);
		expect(screen.getByRole("button", { name: "Tema" })).toBeInTheDocument();
	});

	it("keeps no page title of its own: each page brings its h1", () => {
		render(
			<BrowserRouter>
				<Header onSearchOpen={vi.fn()} />
			</BrowserRouter>,
		);
		expect(screen.queryByRole("heading", { level: 1 })).toBeNull();
	});
});
