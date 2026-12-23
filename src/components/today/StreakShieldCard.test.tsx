import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { readShields, SHIELD_PRICE, writeShields } from "@/lib/streakShield";
import { StreakShieldCard } from "./StreakShieldCard";

const game = vi.hoisted(() => ({ gems: 0, streak: 4, setGems: vi.fn() }));
const toast = vi.hoisted(() => vi.fn());

vi.mock("@/contexts/GamificationContext", () => ({
	useGamification: () => game,
}));
vi.mock("@/hooks/useToast", () => ({ useToast: () => ({ toast }) }));

describe("StreakShieldCard", () => {
	beforeEach(() => {
		localStorage.clear();
		game.setGems.mockClear();
		toast.mockClear();
	});

	it("mostra a ofensiva e quantas moedas faltam para o protetor", () => {
		game.gems = SHIELD_PRICE - 15;
		render(<StreakShieldCard />);
		expect(
			screen.getByRole("heading", { name: "4 dias seguidos" }),
		).toBeVisible();
		expect(
			screen.getByRole("button", { name: /Faltam 15 PobreCoins/ }),
		).toBeDisabled();
	});

	it("compra um protetor e desconta as moedas", () => {
		game.gems = SHIELD_PRICE * 2;
		render(<StreakShieldCard />);
		fireEvent.click(screen.getByRole("button", { name: /Comprar por/ }));
		expect(readShields()).toBe(1);
		expect(game.setGems).toHaveBeenCalledTimes(1);
		const update = game.setGems.mock.calls[0][0] as (n: number) => number;
		expect(update(SHIELD_PRICE * 2)).toBe(SHIELD_PRICE);
		expect(screen.getByText("1 de 2 protetores")).toBeVisible();
		expect(toast).toHaveBeenCalled();
	});

	it("trava a compra com o estoque cheio", () => {
		game.gems = 10_000;
		writeShields(2);
		render(<StreakShieldCard />);
		expect(
			screen.getByRole("button", { name: /Estoque cheio/ }),
		).toBeDisabled();
	});
});
