import { expect, test } from "@playwright/test";

test.describe("Learning Timeline", () => {
	test.beforeEach(async ({ page }) => {
		await page.addInitScript(() => {
			window.localStorage.setItem("pobrelingo_onboarded", "true");
		});
		// Go to home page where the timeline is
		await page.goto("/learn");
	});

	test("should render the timeline structure", async ({ page }) => {
		// Verify "Sua Jornada" or similar title is present
		await expect(
			page
				.getByRole("heading", { name: "My Journey" })
				.or(page.getByRole("heading", { name: "Sua Jornada" })),
		).toBeVisible();

		// Verify at least one Unit title is visible (e.g. Unit 1)
		await expect(page.getByText("Capítulo 1: Primeiros Passos")).toBeVisible();
	});

	test("o cartão da lição cabe na largura da tela", async ({ page }) => {
		const card = page.getByRole("link", { name: /Começar/ });
		await expect(card).toBeVisible();
		const box = await card.boundingBox();
		const width = page.viewportSize()?.width ?? 0;
		expect(box?.x).toBeGreaterThan(0);
		expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThan(width);
		expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
	});

	test("should visually emphasize the active lesson bookmark", async ({
		page,
	}) => {
		// O marcador é um só e fica no cartão da lição aberta, encostado no topo dele.
		const bookmark = page.getByText("Onde parei", { exact: true });
		await expect(bookmark).toHaveCount(1);
		await expect(bookmark).toBeVisible({ timeout: 10000 });
		const activeLesson = page.getByRole("link", { name: /Começar/ });
		const tag = await bookmark.boundingBox();
		const card = await activeLesson.boundingBox();
		expect(Math.abs((tag?.y ?? 0) + (tag?.height ?? 0) - (card?.y ?? 0))).toBeLessThan(24);

		// E o cartão aberto se destaca do bloqueado.
		const border = (el: Element) => getComputedStyle(el).borderColor;
		const locked = page.locator("div.cursor-not-allowed").first();
		expect(await activeLesson.evaluate(border)).not.toBe(await locked.evaluate(border));
	});

	test("should navigate directly to lesson when clicking a lesson link", async ({
		page,
	}) => {
		// Só a trilha: a página também tem atalhos para habilidades e referência.
		const lessonLink = page
			.locator("section")
			.filter({ has: page.getByRole("heading", { name: "Sua Jornada" }) })
			.locator(
				'a[href*="/vocabulary/"], a[href*="/exercises/"], a[href*="/quiz/"], a[href*="/rules"]',
			)
			.first();

		// Wait for lazy loaded elements
		await lessonLink.waitFor({ state: "visible", timeout: 10000 });

		// Lição bloqueada não é link, então o primeiro link da trilha abre a lição.
		const href = await lessonLink.getAttribute("href");
		await lessonLink.click();
		const expectedPath = href!.split("?")[0];
		await expect(page).toHaveURL(new RegExp(expectedPath));
	});
});
