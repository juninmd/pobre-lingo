import { describe, expect, it } from "vitest";
import { curriculumData } from "./curriculumData";
import { LESSON_TYPE_LABEL } from "./lessonTypeLabel";

describe("LESSON_TYPE_LABEL", () => {
	it("dá um nome em português a todo tipo usado na trilha", () => {
		for (const module of curriculumData.modules)
			for (const lesson of module.lessons)
				expect(LESSON_TYPE_LABEL[lesson.type]).toBeTruthy();
	});
});
