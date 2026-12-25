import { describe, expect, it } from "vitest";
import { duelShareUrl, PUBLIC_APP_URL } from "./duelShareUrl";

describe("duelShareUrl", () => {
	it("no desktop aponta para o site público", () => {
		expect(duelShareUrl("games/duel?d=1", true)).toBe(
			`${PUBLIC_APP_URL}games/duel?d=1`,
		);
	});

	it("no site usa a origem e a base atuais", () => {
		expect(duelShareUrl("games/duel?d=1", false)).toBe(
			`${window.location.origin}${import.meta.env.BASE_URL}games/duel?d=1`,
		);
	});
});
