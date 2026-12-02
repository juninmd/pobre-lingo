/**
 * Captura as telas da integração (plano do dia + radar do Sonido).
 *
 * Uso:
 *   pnpm build && pnpm preview --port 5187 &
 *   node scripts/capture-integration.mjs http://localhost:5187 docs/pr/integration
 */
import { chromium } from "@playwright/test";

const base = process.argv[2] ?? "http://localhost:5187";
const out = process.argv[3] ?? "docs/pr/integration";

const browser = await chromium.launch();
const context = await browser.newContext({
	viewport: { width: 1440, height: 900 },
	colorScheme: "light",
	serviceWorkers: "block",
});
await context.addInitScript(() => {
	localStorage.setItem("pobrelingo_onboarded", "true");
	localStorage.setItem("vite-ui-theme", "light");
});
const page = await context.newPage();

await page.goto(`${base}/`, { waitUntil: "networkidle" });
await page.waitForTimeout(800);
await page.screenshot({ path: `${out}/01-plano-do-dia.png` });

await page.goto(`${base}/coach?cenario=job-interview`, {
	waitUntil: "networkidle",
});
const box = page.getByLabel("Sua resposta em inglês");
for (const answer of [
	"I have five years of experience in customer support. He say I am good in pressure.",
	"I am proud of a project where I reduced the response time. I didn't went to the meeting.",
	"Could you tell me more about the team and how much people work here?",
]) {
	for (let i = 0; i < 60; i++) {
		if (await box.isEnabled()) break;
		await page.waitForTimeout(200);
	}
	await box.fill(answer);
	await box.press("Enter");
	await page.waitForTimeout(300);
}
await page.getByRole("button", { name: /Ver relatório/ }).click();
await page.waitForTimeout(900);
await page.screenshot({ path: `${out}/02-relatorio-radar-sonido.png` });

const mobile = await browser.newContext({
	viewport: { width: 390, height: 844 },
	deviceScaleFactor: 2,
	isMobile: true,
	hasTouch: true,
	colorScheme: "dark",
	serviceWorkers: "block",
});
await mobile.addInitScript(() => {
	localStorage.setItem("pobrelingo_onboarded", "true");
	localStorage.setItem("vite-ui-theme", "dark");
});
const phone = await mobile.newPage();
await phone.goto(`${base}/`, { waitUntil: "networkidle" });
await phone.waitForTimeout(800);
await phone.evaluate(() => {
	const heading = [...document.querySelectorAll("h2")].find((node) =>
		node.textContent?.includes("Plano do dia"),
	);
	const container = document.getElementById("main-content");
	if (heading && container) {
		const offset =
			heading.getBoundingClientRect().top -
			container.getBoundingClientRect().top +
			container.scrollTop -
			130;
		container.scrollTop = offset;
	}
});
await phone.waitForTimeout(500);
await phone.screenshot({ path: `${out}/03-plano-mobile-dark.png` });

await browser.close();
