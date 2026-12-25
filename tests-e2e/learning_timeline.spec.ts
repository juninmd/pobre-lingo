import { expect, test } from "@playwright/test";

test.describe("Learning Timeline (Journey Book)", () => {
	test.beforeEach(async ({ page }) => {
		await page.addInitScript(() => {
			window.localStorage.setItem("pobrelingo_onboarded", "true");
		});
	});

	test("should render timeline on the Aprender tab", async ({ page }) => {
		await page.goto("/learn");

		await expect(page.getByRole("heading", { name: "Capítulo 1: Primeiros Passos" })).toBeVisible();
		await expect(page.getByRole("heading", { name: "Sua Jornada" })).toBeVisible();
	});

	test("should show the 'Onde parei' bookmark on the active lesson", async ({ page }) => {
		await page.goto("/learn");

		await expect(page.getByRole("heading", { name: "Sua Jornada" })).toBeVisible();

		// The active lesson should have the 'Onde parei' bookmark
		const bookmark = page.getByText("Onde parei", { exact: true });
		await expect(bookmark).toBeVisible();
	});

	test("reaches the journey from the Aprender tab", async ({ page }) => {
		await page.goto("/");
		await page
			.getByRole("navigation", { name: "Menu principal" })
			.getByRole("link", { name: "Aprender" })
			.click();
		await expect(page.getByRole("heading", { name: "Sua Jornada" })).toBeVisible();
	});

	test("mostra os estados das lições: Bloqueada, Começar e Concluída", async ({ page, isMobile }) => {
		// Primeira lição feita: a segunda abre e as outras seguem bloqueadas.
		await page.addInitScript(() => {
			window.localStorage.setItem(
				"pobrelingo_curriculum_progress",
				JSON.stringify([
					{
						moduleId: "foundations",
						lessonId: "alphabet-pronunciation",
						completed: true,
						completedAt: new Date().toISOString(),
						xpEarned: 50,
					},
				]),
			);
		});
		await page.goto("/learn");

		const done = page.getByRole("link", { name: /Concluída/ });
		await expect(done).toHaveCount(1);
		await expect(done).toContainText("Alfabeto e Pronúncia");

		const active = page.getByRole("link", { name: /Começar/ });
		await expect(active).toHaveCount(1);
		await expect(active).toContainText("O que é cada palavra?");

		// Bloqueada mostra o estado e não é link.
		await expect(page.getByText("Bloqueada", { exact: true }).first()).toBeAttached();
		await expect(page.getByRole("link", { name: /Bloqueada/ })).toHaveCount(0);
		if (!isMobile) {
			await expect(page.getByText("Bloqueada", { exact: true }).first()).toBeVisible();
		}
	});

	test("should navigate to the active lesson upon clicking the bookmark lesson", async ({ page }) => {
		await page.goto("/learn");

		await expect(page.getByRole("heading", { name: "Sua Jornada" })).toBeVisible();
		await page.getByRole("link", { name: /Começar/ }).click();

		await expect(page).toHaveURL(/\/vocabulary\/foundations\/alphabet-pronunciation$/);
	});
});
