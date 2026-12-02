/**
 * Captura as telas da liga semanal para evidência de PR.
 *
 * Uso:
 *   pnpm build && pnpm preview --port 5187 &
 *   node scripts/capture-league.mjs http://localhost:5187 docs/pr/league
 */
import { chromium } from "@playwright/test";

const base = process.argv[2] ?? "http://localhost:5187";
const out = process.argv[3] ?? "docs/pr/league";

const pad = (value) => String(value).padStart(2, "0");
const dayKey = (date) =>
	`${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
const monday = (date) => {
	const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
	start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
	return start;
};
const shift = (key, weeks) => {
	const [year, month, day] = key.split("-").map(Number);
	const date = new Date(year, month - 1, day);
	date.setDate(date.getDate() + weeks * 7);
	return dayKey(date);
};

const current = dayKey(monday(new Date()));
const last = shift(current, -1);
const before = shift(current, -2);

const seed = ({ current, last, before }) => {
	localStorage.setItem("pobrelingo_onboarded", "true");
	localStorage.setItem(
		"pobrelingo_league_xp",
		JSON.stringify({ [current]: 380, [last]: 420 }),
	);
	localStorage.setItem(
		"pobrelingo_league_state",
		JSON.stringify({
			divisionId: "ouro",
			weekKey: current,
			history: [
				{
					weekKey: last,
					divisionId: "prata",
					rank: 2,
					xp: 420,
					promoted: true,
					demoted: false,
				},
				{
					weekKey: before,
					divisionId: "bronze",
					rank: 1,
					xp: 310,
					promoted: true,
					demoted: false,
				},
			],
		}),
	);
};

const browser = await chromium.launch();
const desktop = await browser.newContext({
	viewport: { width: 1440, height: 900 },
	colorScheme: "light",
	serviceWorkers: "block",
});
await desktop.addInitScript(seed, { current, last, before });
await desktop.addInitScript(() =>
	localStorage.setItem("vite-ui-theme", "light"),
);
const page = await desktop.newPage();

await page.goto(`${base}/`, { waitUntil: "networkidle" });
await page.waitForTimeout(700);
await page.screenshot({ path: `${out}/01-hoje-com-liga.png` });

await page.goto(`${base}/league`, { waitUntil: "networkidle" });
await page.waitForTimeout(700);
await page.screenshot({ path: `${out}/02-liga-desktop.png` });
await page.evaluate(() => {
	const el = document.getElementById("main-content");
	if (el) el.scrollTop = 620;
});
await page.waitForTimeout(300);
await page.screenshot({ path: `${out}/03-liga-classificacao.png` });
await page.evaluate(() => {
	const el = document.getElementById("main-content");
	if (el) el.scrollTop = el.scrollHeight;
});
await page.waitForTimeout(300);
await page.screenshot({ path: `${out}/04-liga-historico.png` });

const mobile = await browser.newContext({
	viewport: { width: 390, height: 844 },
	deviceScaleFactor: 2,
	isMobile: true,
	hasTouch: true,
	colorScheme: "dark",
	serviceWorkers: "block",
});
await mobile.addInitScript(seed, { current, last, before });
await mobile.addInitScript(() => localStorage.setItem("vite-ui-theme", "dark"));
const phone = await mobile.newPage();
await phone.goto(`${base}/league`, { waitUntil: "networkidle" });
await phone.waitForTimeout(700);
await phone.screenshot({ path: `${out}/05-liga-mobile-dark.png` });

await browser.close();
