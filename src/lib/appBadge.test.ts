import { describe, expect, it, vi } from "vitest";
import { MAX_BADGE, syncAppBadge } from "./appBadge";

const makeNav = () => ({
	setAppBadge: vi.fn().mockResolvedValue(undefined),
	clearAppBadge: vi.fn().mockResolvedValue(undefined),
});

describe("syncAppBadge", () => {
	it("mostra o número de revisões vencidas", async () => {
		const nav = makeNav();
		expect(await syncAppBadge(7, nav)).toBe("set");
		expect(nav.setAppBadge).toHaveBeenCalledWith(7);
		expect(nav.clearAppBadge).not.toHaveBeenCalled();
	});

	it("limpa o selo quando não há revisões", async () => {
		const nav = makeNav();
		expect(await syncAppBadge(0, nav)).toBe("cleared");
		expect(nav.clearAppBadge).toHaveBeenCalledOnce();
		expect(nav.setAppBadge).not.toHaveBeenCalled();
	});

	it("usa setAppBadge(0) quando não existe clearAppBadge", async () => {
		const nav = { setAppBadge: vi.fn().mockResolvedValue(undefined) };
		expect(await syncAppBadge(0, nav)).toBe("cleared");
		expect(nav.setAppBadge).toHaveBeenCalledWith(0);
	});

	it("limita o número exibido", async () => {
		const nav = makeNav();
		await syncAppBadge(450, nav);
		expect(nav.setAppBadge).toHaveBeenCalledWith(MAX_BADGE);
	});

	it("trata valores inválidos como zero", async () => {
		const nav = makeNav();
		expect(await syncAppBadge(Number.NaN, nav)).toBe("cleared");
		expect(await syncAppBadge(-3, nav)).toBe("cleared");
	});

	it("não faz nada sem suporte à Badging API", async () => {
		expect(await syncAppBadge(3, {})).toBe("unsupported");
		expect(await syncAppBadge(3, undefined)).toBe("unsupported");
	});

	it("engole a recusa do navegador", async () => {
		const nav = { setAppBadge: vi.fn().mockRejectedValue(new Error("no")) };
		expect(await syncAppBadge(2, nav)).toBe("failed");
	});
});
