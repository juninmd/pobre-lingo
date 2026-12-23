import { beforeEach, describe, expect, it } from "vitest";
import {
	GRACE_DAYS,
	LAST_ACTIVITY_KEY,
	readStreak,
	recordStreakActivity,
	STREAK_KEY,
} from "@/lib/streak";
import {
	checkPurchase,
	MAX_SHIELDS,
	readLastShieldUse,
	readShields,
	SHIELD_KEY,
	SHIELD_PRICE,
	shieldsNeeded,
	writeShields,
} from "@/lib/streakShield";

const lastStudied = new Date(2026, 9, 1, 12, 0);
const daysAfter = (days: number) => new Date(2026, 9, 1 + days, 12, 0);

function seed(streak: number, shields = 0) {
	localStorage.setItem(STREAK_KEY, JSON.stringify(streak));
	localStorage.setItem(
		LAST_ACTIVITY_KEY,
		JSON.stringify(lastStudied.toISOString()),
	);
	writeShields(shields);
}

describe("checkPurchase", () => {
	it("troca PobreCoins por um protetor", () => {
		expect(checkPurchase(SHIELD_PRICE + 5, 0)).toEqual({
			ok: true,
			shields: 1,
			gems: 5,
		});
	});

	it("diz quantas moedas faltam", () => {
		expect(checkPurchase(SHIELD_PRICE - 20, 0)).toEqual({
			ok: false,
			reason: "coins",
			missing: 20,
		});
	});

	it("não passa do estoque máximo, mesmo com moedas", () => {
		expect(checkPurchase(10_000, MAX_SHIELDS)).toMatchObject({
			ok: false,
			reason: "max",
		});
	});
});

describe("shieldsNeeded", () => {
	it("a folga gratuita cobre o primeiro dia perdido", () => {
		expect(shieldsNeeded(1, GRACE_DAYS)).toBe(0);
		expect(shieldsNeeded(GRACE_DAYS + 1, GRACE_DAYS)).toBe(0);
		expect(shieldsNeeded(GRACE_DAYS + 2, GRACE_DAYS)).toBe(1);
		expect(shieldsNeeded(GRACE_DAYS + 3, GRACE_DAYS)).toBe(2);
	});
});

describe("ofensiva com protetor", () => {
	beforeEach(() => localStorage.clear());

	it("um protetor segura a ofensiva um dia além da folga e é gasto na volta", () => {
		seed(9, 1);
		const back = daysAfter(GRACE_DAYS + 2);
		expect(readStreak(back)).toBe(9);
		expect(readShields()).toBe(1); // ler não gasta
		expect(recordStreakActivity(back)).toBe(10);
		expect(readShields()).toBe(0);
		expect(readLastShieldUse()).toEqual({
			day: "2026-10-04",
			used: 1,
			streak: 9,
		});
	});

	it("dois protetores cobrem dois dias extras", () => {
		seed(5, 2);
		expect(recordStreakActivity(daysAfter(GRACE_DAYS + 3))).toBe(6);
		expect(readShields()).toBe(0);
	});

	it("buraco maior que os protetores zera e não gasta nenhum", () => {
		seed(5, 1);
		const back = daysAfter(GRACE_DAYS + 3);
		expect(readStreak(back)).toBe(0);
		expect(recordStreakActivity(back)).toBe(1);
		expect(readShields()).toBe(1);
		expect(readLastShieldUse()).toBeNull();
	});

	it("dentro da folga o protetor fica guardado", () => {
		seed(3, 1);
		expect(recordStreakActivity(daysAfter(GRACE_DAYS + 1))).toBe(4);
		expect(readShields()).toBe(1);
	});

	it("ignora um estoque adulterado no armazenamento", () => {
		localStorage.setItem(SHIELD_KEY, JSON.stringify(99));
		expect(readShields()).toBe(MAX_SHIELDS);
		localStorage.setItem(SHIELD_KEY, JSON.stringify("muitos"));
		expect(readShields()).toBe(0);
	});
});
