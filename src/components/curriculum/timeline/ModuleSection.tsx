import { CefrBadge } from "@/components/common/CefrBadge";
import { getCEFRLevel } from "@/lib/cefr";
import type { Module } from "@/lib/curriculumData";
import { getIcon } from "@/lib/iconMap";
import { cn } from "@/lib/utils";
import { LessonCard } from "./LessonCard";

interface ModuleSectionProps {
	module: Module;
	/** Posição do módulo dentro do capítulo, a partir de 1. */
	position: number;
	completedLessonsSet: Set<string>;
	firstIncompleteLessonId: string | null;
}

export function ModuleSection({
	module,
	position,
	completedLessonsSet,
	firstIncompleteLessonId,
}: ModuleSectionProps) {
	const Icon = getIcon(module.icon);

	return (
		<div className="relative ml-4 flex flex-col gap-4 pb-8 last:pb-0 md:ml-8">
			{/* Chapter Header (Module) */}
			<div className="-ml-10 mb-2 flex items-center gap-4 md:-ml-14">
				<div
					className={cn(
						"z-10 flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border-4 border-background",
						module.color,
						"text-white",
					)}
				>
					<Icon className="h-7 w-7" aria-hidden="true" />
				</div>
				<div className="flex min-w-0 flex-col">
					<div className="flex items-center gap-2 mb-0.5">
						<span className="text-[13px] font-semibold text-muted-foreground">
							Módulo {position}
						</span>
						<CefrBadge
							level={getCEFRLevel(module.unitId)}
							showDescriptionOnHover={false}
							className="px-1.5 py-0"
						/>
					</div>
					<h3 className="font-display text-xl font-bold leading-tight">
						{module.title_pt}
					</h3>
					<p className="text-sm text-muted-foreground hidden md:block">
						{module.description_pt}
					</p>
				</div>
			</div>

			{/* Lessons List */}
			<div className="flex flex-col gap-3">
				{module.lessons.map((lesson, _idx) => {
					const isCompleted = completedLessonsSet.has(
						`${module.id}:${lesson.id}`,
					);

					let status: "locked" | "active" | "completed" = "locked";
					let isFirstActive = false;

					if (isCompleted) {
						status = "completed";
					} else if (`${module.id}:${lesson.id}` === firstIncompleteLessonId) {
						status = "active";
						isFirstActive = true;
					}

					return (
						<LessonCard
							key={lesson.id}
							module={module}
							lesson={lesson}
							status={status}
							isFirstActive={isFirstActive}
							autoScroll={completedLessonsSet.size > 0}
						/>
					);
				})}
			</div>
		</div>
	);
}
