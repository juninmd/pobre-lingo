/**
 * Captura as telas da aula de conversa para evidência de PR.
 *
 * Uso:
 *   pnpm build && pnpm preview --port 5187 &
 *   node scripts/capture-coach.mjs http://localhost:5187 docs/pr/coach
 *
 * Faz a aula inteira no modo roteiro (sem depender da IA), abre o relatório e
 * salva desktop claro + mobile escuro.
 */
import { chromium } from "@playwright/test";

const base = process.argv[2] ?? "http://localhost:5187";
const out = process.argv[3] ?? "docs/pr/coach";
const answers = [
	"I have 5 years of experience in customer support. I worked in a big company and I learn very fast.",
	"I apply because I want to grow and I like very much to help people. He say the team is good.",
	"I am proud of a project where I reduced the response time. I didn't went to the meeting, but I solve it by email.",
	"I am good in pressure. When the deadline is short, I explain me clearly and I go yesterday to the client.",
	"Could you tell me more about the team and how much people work here?",
];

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
const shot = async (name) => {
	await page.waitForTimeout(700);
	await page.screenshot({ path: `${out}/${name}.png` });
};
const scrollMain = (top) =>
	page.evaluate((value) => {
		const el = document.getElementById("main-content");
		if (el) el.scrollTop = value === "end" ? el.scrollHeight : value;
	}, top);

await page.goto(`${base}/`, { waitUntil: "networkidle" });
await shot("01-hoje-desktop");
await page.goto(`${base}/coach`, { waitUntil: "networkidle" });
await shot("02-aulas-desktop");

await page
	.getByRole("button", { name: /Começar a aula: Entrevista de emprego/ })
	.click();
await page.waitForTimeout(400);
await shot("03-aula-em-andamento");

const box = page.getByLabel("Sua resposta em inglês");
const waitReady = async () => {
	for (let i = 0; i < 80; i++) {
		if (await box.isEnabled()) return;
		await page.waitForTimeout(250);
	}
	throw new Error("o campo não voltou a ficar habilitado");
};
for (const answer of answers) {
	await waitReady();
	await box.fill(answer);
	await box.press("Enter");
	await page.waitForTimeout(200);
}
await page.getByRole("button", { name: /Ver relatório/ }).click();
await page.waitForTimeout(900);
await shot("04-relatorio-desktop");
await scrollMain(760);
await shot("05-relatorio-correcoes");
await scrollMain(1500);
await shot("06-relatorio-transcricao");
await page.goto(`${base}/coach`, { waitUntil: "networkidle" });
await scrollMain("end");
await shot("07-historico");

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
await phone.goto(`${base}/coach`, { waitUntil: "networkidle" });
await phone.waitForTimeout(600);
await phone.screenshot({ path: `${out}/08-aulas-mobile-dark.png` });
await phone
	.getByRole("button", { name: /Começar a aula: Check-in no hotel/ })
	.click();
await phone.waitForTimeout(400);
const phoneBox = phone.getByLabel("Sua resposta em inglês");
await phoneBox.fill("I have a reservation under Silva.");
await phoneBox.press("Enter");
await phone.waitForTimeout(1500);
await phone.screenshot({ path: `${out}/09-aula-mobile-dark.png` });

await browser.close();
