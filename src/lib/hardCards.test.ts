import { describe, expect, it } from "vitest";
import { drillMessage, hardCards } from "@/lib/hardCards";
import type { ReviewCard } from "@/lib/srsTypes";

const card = (
	id: string,
	lapses: number,
	lastReviewedAt?: string,
): ReviewCard => ({
	id,
	source: "vocabulary",
	front: id,
	back: `${id}-pt`,
	repetitions: 0,
	easeFactor: 2.5,
	intervalDays: 0,
	dueAt: "2026-12-30T00:00:00.000Z",
	lapses,
	createdAt: "2026-12-01T00:00:00.000Z",
	lastReviewedAt,
});

describe("hardCards", () => {
	it("keeps only cards missed twice or more, most missed first", () => {
		const list = [card("a", 1), card("b", 4), card("c", 2), card("d", 0)];
		expect(hardCards(list).map((c) => c.id)).toEqual(["b", "c"]);
	});

	it("breaks ties by the most recent review and caps the list", () => {
		const list = [
			card("old", 2, "2026-12-01T10:00:00.000Z"),
			card("new", 2, "2026-12-20T10:00:00.000Z"),
			card("never", 2),
		];
		expect(hardCards(list).map((c) => c.id)).toEqual(["new", "old", "never"]);
		expect(hardCards(list, 1)).toHaveLength(1);
	});

	it("does not touch the stored cards", () => {
		const list = [card("a", 2), card("b", 3)];
		hardCards(list);
		expect(list.map((c) => c.id)).toEqual(["a", "b"]);
	});
});

describe("drillMessage", () => {
	it("celebrates, encourages or counts", () => {
		expect(drillMessage({ remembered: 3, total: 3 })).toMatch(/Todas/);
		expect(drillMessage({ remembered: 0, total: 3 })).toMatch(/Nenhuma/);
		expect(drillMessage({ remembered: 1, total: 3 })).toBe(
			"Você lembrou 1 de 3. Amanhã tente de novo.",
		);
	});
});
