/**
 * Captura a prateleira de conteúdo para evidência de PR.
 *
 * Uso (com a API e o preview no ar):
 *   VITE_API_URL=http://localhost:5199 pnpm build
 *   pnpm preview --port 5187 &
 *   node scripts/capture-content.mjs http://localhost:5187 docs/pr/content
 */
import { chromium } from "@playwright/test";

const base = process.argv[2] ?? "http://localhost:5187";
const out = process.argv[3] ?? "docs/pr/content";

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
await page.goto(`${base}/content`, { waitUntil: "networkidle" });
await page
	.getByText(/Atualizado pelo servidor/)
	.waitFor({ timeout: 15000 })
	.catch(() => {});
await page.screenshot({ path: `${out}/01-prateleira-desktop.png` });

await page.getByRole("button", { name: "Pronúncia" }).click();
await page.waitForTimeout(400);
await page.screenshot({ path: `${out}/02-prateleira-pronuncia.png` });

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
await phone.goto(`${base}/content`, { waitUntil: "networkidle" });
await phone
	.getByText(/Atualizado pelo servidor/)
	.waitFor({ timeout: 15000 })
	.catch(() => {});
await phone.screenshot({ path: `${out}/03-prateleira-mobile-dark.png` });

await browser.close();
