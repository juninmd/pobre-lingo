import { expect, test } from "@playwright/test";

test.describe("SEO Verification", () => {
	test.beforeEach(async ({ page }) => {
		await page.addInitScript(() => {
			window.localStorage.setItem("pobrelingo_onboarded", "true");
		});
	});

	test("Dashboard should have correct title and meta tags", async ({
		page,
	}) => {
		await page.goto("/");
		await expect(page).toHaveTitle("Hoje | PobreLingo");

		const description = page.locator('meta[name="description"]').last();
		await expect(description).toHaveAttribute(
			"content",
			/Seu próximo passo, a ofensiva e o que fazer hoje/,
			{ timeout: 10000 },
		);

		// Open Graph
		await expect(
			page.locator('meta[property="og:title"]').last(),
		).toHaveAttribute("content", "Hoje | PobreLingo");
	});

	test("Curriculum page should have correct title", async ({ page }) => {
		await page.goto("/curriculum");
		// Endereço antigo da jornada: leva à aba Aprender, onde ela mora hoje.
		await expect(page).toHaveURL(/\/learn$/);
		await expect(page).toHaveTitle("Aprender | PobreLingo");
	});
});
