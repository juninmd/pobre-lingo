/**
 * Captura as telas das histórias interativas para evidência de PR.
 *
 * Uso:
 *   pnpm build && pnpm preview --port 5187 &
 *   node scripts/capture-stories.mjs http://localhost:5187 docs/pr/stories
 */
import { chromium } from "@playwright/test";

const base = process.argv[2] ?? "http://localhost:5187";
const out = process.argv[3] ?? "docs/pr/stories";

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
await page.goto(`${base}/stories`, { waitUntil: "networkidle" });
await page.waitForTimeout(600);
await page.screenshot({ path: `${out}/01-lista.png` });

await page.locator("main").getByRole("link", { name: "Jogar" }).first().click();
await page.waitForTimeout(400);
await page.screenshot({ path: `${out}/02-cena.png` });

await page
	.getByRole("button", { name: /Excuse me, I think that's my umbrella/ })
	.click();
await page.waitForTimeout(300);
await page.screenshot({ path: `${out}/03-escolha.png` });

await page.getByRole("button", { name: /Mine has a red handle/ }).click();
await page.getByRole("button", { name: /No problem. It happens/ }).click();
await page.waitForTimeout(400);
await page.evaluate(() => {
	const el = document.getElementById("main-content");
	if (el) el.scrollTop = el.scrollHeight;
});
await page.waitForTimeout(500);
await page.screenshot({ path: `${out}/04-final.png` });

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
await phone.goto(`${base}/stories`, { waitUntil: "networkidle" });
await phone.waitForTimeout(600);
await phone.screenshot({ path: `${out}/05-lista-mobile-dark.png` });

await browser.close();
