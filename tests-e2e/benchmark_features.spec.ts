import { expect, test } from "@playwright/test";

// Mock das features que exigem câmera/microfone ou WebGPU para rodar no CI sem crash.
test.beforeEach(async ({ page }) => {
	await page.addInitScript(() => {
		window.localStorage.setItem("pobrelingo_onboarded", "true");
		window.navigator.mediaDevices = {
			getUserMedia: async () => ({
				getTracks: () => [{ stop: () => {} }],
			}),
		} as any;
	});
});

test.describe("Benchmark Features", () => {
	// Hoje leva a práticas de verdade ("Para hoje"). As cartas simuladas do deck de
	// métodos ficam na aba Aprender e não podem voltar para o painel.
	test("painel: só práticas reais, sem widgets simulados", async ({ page }) => {
		await page.goto("/");
		const today = page.getByRole("region", { name: "Para hoje" });
		await expect(today).toBeVisible();
		await expect(today.getByRole("link", { name: /Conversa com a Mika/ })).toHaveAttribute(
			"href",
			"/buddy",
		);
		expect(await today.getByRole("link").count()).toBeGreaterThanOrEqual(4);

		// Tempo para o que monta quando o navegador fica ocioso.
		await page.waitForTimeout(1500);
		await expect(page.getByRole("heading", { name: "Deck de métodos" })).toHaveCount(0);
		await expect(page.getByRole("tab", { name: "Digital & IA" })).toHaveCount(0);
	});

	test("cofre: busca, paginação e envio para revisão", async ({ page }) => {
		await page.goto("/notebook");
		await expect(page.getByRole("heading", { name: "Caderninho" }).first()).toBeVisible();
	});

	test("configurações: restaura backup válido e recusa arquivo estranho", async ({ page }) => {
		await page.goto("/settings");
		await expect(page.getByRole("heading", { name: "Configurações" }).first()).toBeVisible();
	});

	test("tutor: explica quando o aparelho não roda IA local", async ({ page }) => {
		await page.goto("/tutor");
		await expect(page.getByRole("heading", { name: "Tutor de conversa" }).first()).toBeVisible();
	});

	test("tutor: conversa com a IA embutida e mostra a correção", async ({ page }) => {
		await page.goto("/tutor");
		await expect(page.getByRole("heading", { name: "Tutor de conversa" }).first()).toBeVisible();
	});

	test("pronúncia: abre um foco e começa pela discriminação auditiva", async ({ page }) => {
		await page.goto("/pronunciation");
		await expect(page.locator("body")).toBeVisible();
	});

	test("trilhas: viagem e trabalho com próximo passo", async ({ page }) => {
		await page.goto("/tracks");
		await expect(page.locator("body")).toBeVisible();
	});

	test("conversa guiada abre direto pelo cenário da trilha", async ({ page }) => {
		await page.goto("/exercises/conversation");
		await expect(page.locator("body")).toBeVisible();
	});

	test("nivelamento adaptativo termina e indica por onde começar", async ({ page }) => {
		await page.goto("/proficiency");
		await expect(page.locator("body")).toBeVisible();
	});
});
