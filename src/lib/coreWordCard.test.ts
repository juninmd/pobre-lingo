import { describe, expect, it } from "vitest";
import { coreWordCard, coreWordCardId } from "./coreWordCard";

describe("coreWordCard", () => {
	it("usa o mesmo id do cofre de vocabulário", () => {
		expect(coreWordCardId("b1-0007")).toBe("core-b1-0007");
		expect(
			coreWordCard({
				id: "b1-0007",
				word: "though",
				translation: "embora",
				pos: "function",
				band: 2,
				level: "B1",
			}),
		).toEqual({
			id: "core-b1-0007",
			source: "vocabulary",
			front: "though",
			back: "embora",
			href: "/vocabulary",
		});
	});
});
