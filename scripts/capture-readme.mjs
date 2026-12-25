/**
 * Refaz os prints e o tour do README, com dados de exemplo.
 *
 * Uso:
 *   pnpm build && pnpm preview --port 5187 &
 *   node scripts/capture-readme.mjs http://localhost:5187 [pasta]
 *
 * Variáveis: CHROMIUM_PATH (binário do Chromium, se não for o do Playwright).
 * O tour.gif precisa do ffmpeg no PATH; sem ele, só os prints são refeitos.
 */
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium } from "@playwright/test";

const [base, out = "docs/readme"] = process.argv.slice(2);
if (!base) {
	console.error("uso: node scripts/capture-readme.mjs <baseUrl> [pasta]");
	process.exit(2);
}

/** Roda dentro da página, antes do app: quatro semanas de estudo de exemplo. */
function seed(theme) {
	if (localStorage.getItem("pobrelingo_onboarded")) return;
	const daysAgo = (n) => new Date(Date.now() - n * 86_400_000);
	const iso = (n) => daysAgo(n).toISOString();
	const key = (n) => daysAgo(n).toLocaleDateString("sv-SE");
	const save = (name, value) =>
		localStorage.setItem(name, JSON.stringify(value));
	const days = {};
	for (let i = 0; i < 28; i++) {
		if (i % 13 === 12) continue;
		days[key(i)] = {
			reading: 300 + ((i * 137) % 900),
			listening: 200 + ((i * 71) % 700),
			speaking: 100 + ((i * 53) % 400),
			writing: 60 + ((i * 31) % 300),
			study: 400 + ((i * 97) % 1100),
		};
	}
	const cards = [
		["actually", "na verdade", "Actually, I don't work on Fridays."],
		["deadline", "prazo", "The deadline is next Monday."],
		["to figure out", "descobrir, resolver", "I need to figure out this bug."],
		["although", "embora", "Although it was late, we kept going."],
		["to pretend", "fingir", "He pretended to be asleep."],
		["schedule", "agenda, horário", "My schedule is full today."],
	].map(([front, back, hint], i) => ({
		id: `readme-${i}`,
		source: "vocabulary",
		front,
		back,
		hint,
		repetitions: 2,
		easeFactor: 2.5,
		intervalDays: 3,
		dueAt: iso(1),
		lapses: i % 2,
		createdAt: iso(12),
		lastReviewedAt: iso(4),
	}));
	const lessons = [
		"alphabet-pronunciation",
		"classes-de-palavras",
		"verbo-to-be",
	].map((lessonId, i) => ({
		lessonId,
		moduleId: "foundations",
		completed: true,
		completedAt: iso(2 - i),
		xpEarned: 50,
	}));
	// Sem JSON: `public/boot.js` lê estas chaves como texto puro.
	localStorage.setItem("pobrelingo_onboarded", "true");
	localStorage.setItem("vite-ui-theme", theme);
	save("pobrelingo_study_log", { days, wordsRead: 18450 });
	save("pobrelingo_srs_cards", cards);
	save("pobrelingo_curriculum_progress", lessons);
	save("pobrelingo_league_xp", { [key((new Date().getDay() + 6) % 7)]: 420 });
	save("pl_xp", 1240);
	save("pl_gems", 180);
	save("pobrelingo_streak", 12);
	save("pobrelingo_last_activity_date", key(0));
}

const SCREENS = [
	["home", "/"],
	["learn", "/learn"],
	["arcade", "/arcade"],
	["word-wheel", "/games/word-wheel"],
	["coach", "/coach?cenario=job-interview"],
	["story", "/stories/friday-deploy"],
	["review", "/review"],
	["me", "/me"],
];
const TOUR = ["home", "learn", "arcade", "word-wheel", "review", "me"];
const phone = { deviceScaleFactor: 2, isMobile: true, hasTouch: true };
const DEVICES = [
	["d", "light", { viewport: { width: 1280, height: 800 } }],
	["m", "dark", { viewport: { width: 390, height: 800 }, ...phone }],
];

const frames = mkdtempSync(join(tmpdir(), "readme-tour-"));
const browser = await chromium.launch({
	executablePath: process.env.CHROMIUM_PATH || undefined,
});
for (const [prefix, theme, device] of DEVICES) {
	const context = await browser.newContext({
		...device,
		colorScheme: theme,
		reducedMotion: "reduce",
		serviceWorkers: "block",
	});
	await context.addInitScript(seed, theme);
	const page = await context.newPage();
	for (const [name, route] of SCREENS) {
		await page.goto(base + route, { waitUntil: "load" });
		await page.waitForTimeout(2500);
		await page.screenshot({ path: join(out, `${prefix}-${name}.png`) });
		const step = TOUR.indexOf(name);
		if (prefix === "d" && step >= 0)
			await page.screenshot({ path: join(frames, `${step}.png`) });
	}
	await context.close();
}
await browser.close();

const gif = spawnSync("ffmpeg", [
	...["-y", "-loglevel", "error", "-framerate", "1/2"],
	...["-i", join(frames, "%d.png"), "-vf"],
	"scale=640:-1:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse",
	join(out, "tour.gif"),
]);
if (gif.status !== 0) console.warn("tour.gif não foi refeito: falta o ffmpeg?");
rmSync(frames, { recursive: true });
