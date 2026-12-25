import { expect, test } from "@playwright/test";

test.describe("Learning Journey - Interactive Book Interface", () => {
	test.beforeEach(async ({ page }) => {
		// Pula a onboarding modal para interagir com o dashboard direto
		await page.addInitScript(() => {
			window.localStorage.setItem("pobrelingo_onboarded", "true");
		});
	});

	test("shows the four tabs as a rail on desktop", async ({
		page,
		isMobile,
	}) => {
		test.skip(isMobile, "Desktop only layout");
		await page.goto("/");

		const nav = page.getByRole("navigation", { name: "Menu principal" });
		await expect(nav).toBeVisible();
		for (const tab of ["Hoje", "Aprender", "Jogar", "Eu"]) {
			await expect(nav.getByRole("link", { name: tab })).toBeVisible();
		}
		// Tela larga: trilho com rótulos. Entre 768 e 1023 px: só os ícones.
		const wide = await nav.boundingBox();
		expect(wide?.width ?? 999).toBeLessThan(260);
		await page.setViewportSize({ width: 900, height: 720 });
		await expect
			.poll(async () => (await nav.boundingBox())?.width ?? 999)
			.toBeLessThan(120);
		await expect(page.getByRole("button", { name: "Alternar menu" })).toHaveCount(0);
	});

	test("shows the four tabs as a bottom bar on mobile", async ({
		page,
		isMobile,
	}) => {
		test.skip(!isMobile, "Mobile only layout");
		await page.goto("/");

		const nav = page.getByRole("navigation", { name: "Menu principal" });
		const viewport = page.viewportSize();
		const box = await nav.boundingBox();
		// Barra flutuante: 8 px de respiro nas laterais e embaixo, sem sair da tela.
		const gap = 8;
		expect(box?.x).toBeCloseTo(gap, 0);
		expect(box?.width).toBeCloseTo((viewport?.width ?? 0) - 2 * gap, 0);
		expect((box?.y ?? 0) + (box?.height ?? 0)).toBeCloseTo((viewport?.height ?? 0) - gap, 0);

		await nav.getByRole("link", { name: "Aprender" }).click();
		await expect(page).toHaveURL(/\/learn$/);
		await expect(page.getByRole("heading", { name: "Sua Jornada" })).toBeVisible();
	});

	test("should display 'Onde parei' bookmark and navigate to active lesson", async ({
		page,
	}) => {
		await page.goto("/learn");

		await expect(page.getByRole("heading", { name: "Sua Jornada" })).toBeVisible();
		await expect(page.getByText("Onde parei", { exact: true })).toBeVisible();

		// Quem está começando tem uma única lição aberta: a primeira.
		const cardLink = page.getByRole("link", { name: /Começar/ });
		await expect(cardLink).toHaveCount(1);
		const href = (await cardLink.getAttribute("href")) ?? "sem-endereco";
		await cardLink.click();

		await expect(page).toHaveURL((url) => url.pathname + url.search === href);
		await expect(
			page.getByRole("heading", { name: "Alfabeto e Pronúncia" }).first(),
		).toBeVisible();
	});
});
