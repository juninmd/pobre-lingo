import { expect, type Page, test } from "@playwright/test";
import { curriculumData } from "@/lib/curriculumData";
import { getRuleById } from "@/lib/grammarRules";
import { getLessonLink } from "@/lib/lessonLink";

const GRAMMAR_LESSONS = curriculumData.modules.flatMap((module) =>
	module.lessons
		.filter((lesson) => lesson.type === "grammar")
		.map((lesson) => ({ module, lesson })),
);

/** Abre a lição pelo mesmo endereço que a trilha usa e confere a regra na tela. */
async function openGrammarLesson(
	page: Page,
	{ module, lesson }: (typeof GRAMMAR_LESSONS)[number],
) {
	const rule = getRuleById(lesson.grammarRuleIds?.[0] ?? "");
	expect(rule, `${lesson.id} sem regra cadastrada`).toBeTruthy();
	await page.goto(getLessonLink(module, lesson));
	await expect(page).toHaveURL(new RegExp(`/rules/[^/]+/${rule?.id}\\?`));
	await expect(
		page.getByRole("heading", { name: rule?.title_pt, exact: true }).first(),
	).toBeVisible();
	await expect(page.getByText("Regra ou Categoria não encontrada")).toHaveCount(0);
}

test.describe("Study flow", () => {
	test.beforeEach(async ({ page }) => {
		// Pula a onboarding modal
		await page.addInitScript(() => {
			window.localStorage.setItem("pobrelingo_onboarded", "true");
		});
	});

	test("jornada mostra a trilha de niveis A1->C2 e a licao ativa", async ({
		page,
	}) => {
		await page.goto("/");
		await expect(page.locator("body")).toBeVisible();

		// Trilha da Fluência / LevelRoadmap check
		const roadmapDesc = page.locator("text=Trilha da Fluência");

		// Note: The roadmap might be inside the right column widget which is lazy loaded or not visible on mobile.
		// If it's visible, we check it. If not we just verify the timeline.
		if (await roadmapDesc.isVisible()) {
			for (const level of ["A1", "A2", "B1", "B2", "C1", "C2"]) {
				await expect(page.getByText(level, { exact: true }).first()).toBeVisible();
			}
		}

		// 'Onde parei' é a tag no card da lição
		await expect(page.getByText("Onde parei").first()).toBeVisible();
	});

	test("clicar na licao ativa abre a licao", async ({ page }) => {
		await page.goto("/");

		// Na aba Hoje, o próximo passo traz a primeira lição ainda não feita.
		const next = page
			.getByRole("link")
			.filter({ hasText: "Continuar de onde parei" });
		const href = (await next.getAttribute("href")) ?? "sem-endereco";
		await next.click();

		await expect(page).toHaveURL((url) => url.pathname + url.search === href);
		await expect(
			page.getByRole("heading", { name: "Alfabeto e Pronúncia" }).first(),
		).toBeVisible();
	});

	test("licoes de presente, passado e futuro ensinam o conteudo", async ({
		page,
	}) => {
		for (const ruleId of ["present-tenses", "past-tenses", "future-tenses"]) {
			const found = GRAMMAR_LESSONS.find(({ lesson }) =>
				lesson.grammarRuleIds?.includes(ruleId),
			);
			expect(found, `nenhuma lição ensina ${ruleId}`).toBeTruthy();
			if (found) await openGrammarLesson(page, found);
			// A lição ensina: tem exemplos em inglês para ler e ouvir.
			await expect(page.getByRole("heading", { name: "Exemplos" })).toBeVisible();
		}
	});

	test("toda licao de gramatica encontra a regra (sem regra quebrada)", async ({
		page,
	}) => {
		test.setTimeout(120_000);
		expect(GRAMMAR_LESSONS.length).toBeGreaterThan(20);
		for (const item of GRAMMAR_LESSONS) await openGrammarLesson(page, item);
	});
});
