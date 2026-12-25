import { expect, test } from "@playwright/test";

/** O Button do Sonido tem padding e `overflow: hidden`: ícone redondo sem ajuste sai cortado. */
test.describe("botões redondos da casca", () => {
	for (const width of [390, 1280]) {
		test(`selo e mascote inteiros em ${width}px`, async ({ page }) => {
			await page.setViewportSize({ width, height: 800 });
			await page.addInitScript(() =>
				localStorage.setItem("pobrelingo_onboarded", "true"),
			);
			await page.goto("/");

			const bell = page.getByRole("button", { name: /^Notificações, \d+/ });
			await expect(bell).toHaveCSS("overflow", "visible");

			const fab = page.getByRole("button", {
				name: "Abrir assistente Pobrelingo",
			});
			await expect(fab).toBeVisible();
			const { offset, mascot, shine } = await fab.evaluate((button) => {
				const outer = button.getBoundingClientRect();
				const svg = button.querySelector("svg")?.getBoundingClientRect();
				if (!svg) throw new Error("mascote ausente");
				return {
					offset: svg.x + svg.width / 2 - (outer.x + outer.width / 2),
					mascot: svg.width,
					shine: getComputedStyle(button, "::before").display,
				};
			});
			expect(Math.abs(offset)).toBeLessThan(1);
			expect(mascot).toBe(48);
			expect(shine).toBe("none");
		});
	}
});
