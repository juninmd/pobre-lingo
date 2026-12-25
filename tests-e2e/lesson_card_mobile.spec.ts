import { expect, test } from "@playwright/test";

/** No celular, a linha "Gramática · 20 min · 100 XP" quebrava no meio e saía torta. */
for (const width of [320, 390]) {
	test(`lição concluída com os dados sem quebra no meio em ${width}px`, async ({
		page,
	}) => {
		await page.setViewportSize({ width, height: 800 });
		await page.addInitScript(() => {
			localStorage.setItem("pobrelingo_onboarded", "true");
			localStorage.setItem(
				"pobrelingo_curriculum_progress",
				JSON.stringify([
					{
						lessonId: "verbo-to-be",
						moduleId: "foundations",
						completed: true,
						completedAt: new Date().toISOString(),
						xpEarned: 100,
					},
				]),
			);
		});
		await page.goto("/learn");

		const card = page.getByRole("link", { name: /Verbo TO BE.*Concluída/s });
		const xp = card.getByText("100 XP");
		await expect(xp).toBeVisible();
		const minutes = card.getByText("20 min");
		const heights = await Promise.all(
			[xp, minutes].map(async (part) => (await part.boundingBox())?.height),
		);
		for (const height of heights) expect(height).toBeLessThan(24);
	});
}
