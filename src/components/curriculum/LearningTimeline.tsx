import { Sparkles } from "lucide-react";
import React from "react";
import { useCurriculumProgress } from "@/hooks/useCurriculumProgress";
import { useIdleReady } from "@/hooks/useIdleReady";
import { curriculumData } from "@/lib/curriculumData";

const UnitGroup = React.lazy(() =>
	import("./timeline/UnitGroup").then((m) => ({ default: m.UnitGroup })),
);

const EAGER_UNITS_AHEAD = 1;

export function LearningTimeline() {
	const { completedLessons } = useCurriculumProgress();
	const idle = useIdleReady();

	// Create a Set of completed "moduleId:lessonId" strings for O(1) lookup
	const completedLessonsSet = React.useMemo(() => {
		return new Set(completedLessons.map((l) => `${l.moduleId}:${l.lessonId}`));
	}, [completedLessons]);

	// Primeira lição não concluída (a "ativa") e a posição da unidade dela.
	const firstIncomplete = React.useMemo(() => {
		for (const [unitIndex, unit] of curriculumData.units.entries()) {
			const unitModules = curriculumData.modules.filter(
				(m) => m.unitId === unit.id,
			);
			for (const module of unitModules) {
				for (const lesson of module.lessons) {
					const id = `${module.id}:${lesson.id}`;
					if (!completedLessonsSet.has(id)) return { id, unitIndex };
				}
			}
		}
		return null; // Tudo concluído.
	}, [completedLessonsSet]);
	const firstIncompleteLessonId = firstIncomplete?.id ?? null;

	const unitsWithModules = curriculumData.units.map((unit) => ({
		...unit,
		modules: curriculumData.modules.filter((m) => m.unitId === unit.id),
	}));
	// Primeira pintura só até a unidade seguinte à ativa; o resto (fora da
	// tela) monta quando o navegador fica ocioso, em vez de travar a abertura.
	const eagerUnits = (firstIncomplete?.unitIndex ?? 0) + EAGER_UNITS_AHEAD + 1;
	const shownUnits = idle
		? unitsWithModules
		: unitsWithModules.slice(0, eagerUnits);

	return (
		<div className="relative flex w-full max-w-3xl flex-col gap-6">
			<header className="space-y-1">
				<h2 className="font-display text-2xl font-bold">Sua jornada</h2>
				<p className="text-sm text-muted-foreground">
					Complete os capítulos para desbloquear o próximo nível de inglês.
				</p>
			</header>

			{shownUnits.map((unit) => (
				// Unidades fora da tela não entram em estilo, layout nem pintura até a
				// rolagem chegar perto. A margem negativa dá espaço ao cabeçalho da
				// unidade, que sangra para os lados e seria cortado pela contenção.
				<div key={unit.id} className="defer-render -mx-4 px-4">
					<React.Suspense
						fallback={
							<div className="h-32 mb-12 animate-pulse bg-muted/40 rounded-2xl w-full max-w-2xl mx-auto border border-border/40" />
						}
					>
						<UnitGroup
							unit={unit}
							modules={unit.modules}
							completedLessonsSet={completedLessonsSet}
							firstIncompleteLessonId={firstIncompleteLessonId}
						/>
					</React.Suspense>
				</div>
			))}

			{/* End of Journey */}
			<div className="py-8 text-center text-muted-foreground">
				<Sparkles className="mx-auto mb-3 h-8 w-8" aria-hidden="true" />
				<p className="text-sm font-medium">Novos capítulos em breve.</p>
			</div>
		</div>
	);
}
