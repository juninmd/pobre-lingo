/**
 * Captura as telas de artigos para evidência de PR.
 *
 * Uso:
 *   pnpm build && pnpm preview --port 5187 &
 *   node scripts/capture-articles.mjs http://localhost:5187 docs/pr/articles
 */
import { chromium } from "@playwright/test";

const base = process.argv[2] ?? "http://localhost:5187";
const out = process.argv[3] ?? "docs/pr/articles";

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
const scrollToEnd = async () => {
	await page.evaluate(() => {
		const el = document.getElementById("main-content");
		if (el) el.scrollTop = el.scrollHeight;
	});
	await page.waitForTimeout(400);
};

await page.goto(`${base}/articles`, { waitUntil: "networkidle" });
await page.waitForTimeout(700);
await page.screenshot({ path: `${out}/01-lista.png` });

await page.goto(`${base}/articles/why-we-yawn`, { waitUntil: "networkidle" });
await page.waitForTimeout(700);
await page.screenshot({ path: `${out}/02-leitor.png` });

await page.getByRole("button", { name: /Mostrar tradução/ }).click();
await page.waitForTimeout(400);
await page.screenshot({ path: `${out}/03-traducao.png` });

for (const [index, answer] of [
	"You usually yawn too.",
	"To cool the brain.",
	"Dogs, cats, and fish",
	"They do not know the exact reason.",
].entries()) {
	await page.getByRole("button", { name: answer }).click();
	await page.getByRole("button", { name: "Conferir" }).click();
	await page
		.getByRole("button", {
			name: index < 3 ? "Próxima" : "Ver resultado",
		})
		.click();
	await page.waitForTimeout(250);
}
await scrollToEnd();
await page.screenshot({ path: `${out}/04-resultado.png` });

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
await phone.goto(`${base}/articles`, { waitUntil: "networkidle" });
await phone.waitForTimeout(700);
await phone.screenshot({ path: `${out}/05-lista-mobile-dark.png` });

await browser.close();
