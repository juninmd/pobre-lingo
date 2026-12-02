import { describe, expect, it } from "vitest";
import {
	dayKey,
	formatTimeLeft,
	shiftWeekKey,
	startOfWeek,
	weekLabel,
	weekProgress,
	weekWindow,
} from "./week";

describe("semanas da liga", () => {
	it("começa na segunda-feira, à meia-noite local", () => {
		const wednesday = new Date(2026, 11, 2, 15, 30);
		const start = startOfWeek(wednesday);
		expect(dayKey(start)).toBe("2026-11-30");
		expect(start.getHours()).toBe(0);
		expect(start.getDay()).toBe(1);
	});

	it("domingo ainda pertence à semana que começou na segunda", () => {
		expect(dayKey(startOfWeek(new Date(2026, 11, 6, 23, 59)))).toBe(
			"2026-11-30",
		);
		expect(dayKey(startOfWeek(new Date(2026, 11, 7, 0, 1)))).toBe("2026-12-07");
	});

	it("anda para frente e para trás em semanas", () => {
		expect(shiftWeekKey("2026-11-30", 1)).toBe("2026-12-07");
		expect(shiftWeekKey("2026-11-30", -3)).toBe("2026-11-09");
	});

	it("mede o progresso da semana de 0 a 1", () => {
		const window = weekWindow(new Date(2026, 11, 2, 12));
		expect(weekProgress(window.start, window)).toBe(0);
		expect(weekProgress(window.end, window)).toBe(1);
		const middle = weekProgress(new Date(2026, 11, 3, 12), window);
		expect(middle).toBeGreaterThan(0.4);
		expect(middle).toBeLessThan(0.6);
	});

	it("escreve o tempo restante de forma curta", () => {
		expect(formatTimeLeft(2 * 86_400_000 + 3 * 3_600_000)).toBe("2d 3h");
		expect(formatTimeLeft(5 * 3_600_000 + 7 * 60_000)).toBe("5h 07min");
		expect(formatTimeLeft(9 * 60_000)).toBe("9min");
	});

	it("rotula o intervalo da semana", () => {
		const window = weekWindow(new Date(2026, 11, 2));
		expect(weekLabel(window)).toMatch(/30 de nov/);
		expect(weekLabel(window)).toMatch(/06 de dez/);
	});
});
