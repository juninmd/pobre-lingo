/**
 * Captura a IA somente no navegador: detecção e fallback sem IA.
 *
 * Uso:
 *   pnpm build && pnpm preview --port 5187 &
 *   node scripts/capture-browser-ai.mjs http://localhost:5187 docs/pr/browser-ai
 */
import { chromium } from "@playwright/test";

const base = process.argv[2] ?? "http://localhost:5187";
const out = process.argv[3] ?? "docs/pr/browser-ai";

const browser = await chromium.launch();
const seed = () => {
	localStorage.setItem("pobrelingo_onboarded", "true");
	localStorage.setItem("vite-ui-theme", "light");
};

const context = await browser.newContext({
	viewport: { width: 1440, height: 900 },
	colorScheme: "light",
	serviceWorkers: "block",
});
await context.addInitScript(seed);
const page = await context.newPage();

await page.goto(`${base}/coach?cenario=cafe-order`, { waitUntil: "networkidle" });
await page.waitForTimeout(700);
await page.screenshot({ path: `${out}/01-coach-inicio.png` });

const box = page.getByLabel("Sua resposta em inglês");
await box.fill("A latte, please.");
await box.press("Enter");
await page.waitForTimeout(4000);
await page.screenshot({ path: `${out}/02-coach-ia-local.png` });

// Navegador sem Prompt API e sem WebGPU: exercita o modo roteiro.
const fallback = await browser.newContext({
	viewport: { width: 1440, height: 900 },
	colorScheme: "light",
	serviceWorkers: "block",
});
await fallback.addInitScript(seed);
await fallback.addInitScript(() => {
	Object.defineProperty(window, "LanguageModel", {
		value: undefined,
		configurable: true,
	});
	Object.defineProperty(navigator, "gpu", {
		value: undefined,
		configurable: true,
	});
});
const plain = await fallback.newPage();
await plain.goto(`${base}/coach?cenario=cafe-order`, { waitUntil: "networkidle" });
const plainBox = plain.getByLabel("Sua resposta em inglês");
await plainBox.fill("A latte, please.");
await plainBox.press("Enter");
await plain.waitForTimeout(1200);
await plain.screenshot({ path: `${out}/03-coach-modo-roteiro.png` });

await plain.goto(`${base}/buddy`, { waitUntil: "networkidle" });
await plain.waitForTimeout(1500);
await plain.screenshot({ path: `${out}/04-mika-sem-ia.png` });

await page.goto(`${base}/tutor`, { waitUntil: "networkidle" });
await page.waitForTimeout(2000);
await page.screenshot({ path: `${out}/05-tutor-motor-local.png` });

await browser.close();
