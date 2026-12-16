import type { ModuleType } from "./curriculumData";

/** Nome em português de cada tipo de lição, como aparece na trilha. */
export const LESSON_TYPE_LABEL: Record<ModuleType, string> = {
	grammar: "Gramática",
	vocabulary: "Vocabulário",
	exercise: "Exercício",
	reading: "Leitura",
	quiz: "Quiz",
	culture: "Cultura",
	speaking: "Conversação",
};
