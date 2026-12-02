/**
 * Captura as telas do teste de vocabulário para evidência de PR.
 *
 * Uso:
 *   pnpm build && pnpm preview --port 5187 &
 *   node scripts/capture-word-test.mjs http://localhost:5187 docs/pr/word-test
 */
import { chromium } from "@playwright/test";

const base = process.argv[2] ?? "http://localhost:5187";
const out = process.argv[3] ?? "docs/pr/word-test";

const saved = {
	estimate: 2700,
	low: 2100,
	high: 3300,
	level: "A2",
	date: "2026-12-01T10:00:00.000Z",
	questions: 50,
	correct: 27,
	perBand: [
		{ band: 1, sample: 10, known: 8, rate: 0.8, estimate: 800, low: 590, high: 930 },
		{ band: 2, sample: 10, known: 7, rate: 0.7, estimate: 700, low: 480, high: 860 },
		{ band: 3, sample: 10, known: 5, rate: 0.5, estimate: 500, low: 290, high: 710 },
		{ band: 4, sample: 10, known: 4, rate: 0.4, estimate: 400, low: 200, high: 620 },
		{ band: 5, sample: 10, known: 3, rate: 0.3, estimate: 300, low: 130, high: 510 },
	],
};

const browser = await chromium.launch();

const desktop = await browser.newContext({
	viewport: { width: 1440, height: 900 },
	colorScheme: "light",
	serviceWorkers: "block",
});
await desktop.addInitScript(() => {
	localStorage.setItem("pobrelingo_onboarded", "true");
	localStorage.setItem("vite-ui-theme", "light");
});
const page = await desktop.newPage();
await page.goto(`${base}/word-test`, { waitUntil: "networkidle" });
await page.waitForTimeout(600);
await page.screenshot({ path: `${out}/01-intro.png` });

await page.getByRole("button", { name: "Começar o teste" }).click();
await page.waitForTimeout(400);
await page.screenshot({ path: `${out}/02-pergunta.png` });

const withHistory = await browser.newContext({
	viewport: { width: 1440, height: 900 },
	colorScheme: "light",
	serviceWorkers: "block",
});
await withHistory.addInitScript((data) => {
	localStorage.setItem("pobrelingo_onboarded", "true");
	localStorage.setItem("vite-ui-theme", "light");
	localStorage.setItem("pobrelingo_vocab_estimate", JSON.stringify(data));
}, saved);
const result = await withHistory.newPage();
await result.goto(`${base}/word-test`, { waitUntil: "networkidle" });
await result.waitForTimeout(600);
await result.screenshot({ path: `${out}/03-resultado.png` });

const mobile = await browser.newContext({
	viewport: { width: 390, height: 844 },
	deviceScaleFactor: 2,
	isMobile: true,
	hasTouch: true,
	colorScheme: "dark",
	serviceWorkers: "block",
});
await mobile.addInitScript((data) => {
	localStorage.setItem("pobrelingo_onboarded", "true");
	localStorage.setItem("vite-ui-theme", "dark");
	localStorage.setItem("pobrelingo_vocab_estimate", JSON.stringify(data));
}, saved);
const phone = await mobile.newPage();
await phone.goto(`${base}/word-test`, { waitUntil: "networkidle" });
await phone.waitForTimeout(600);
await phone.screenshot({ path: `${out}/04-resultado-mobile-dark.png` });

await browser.close();
