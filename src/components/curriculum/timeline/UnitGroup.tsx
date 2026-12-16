import { Check, Trophy } from "lucide-react";
import { CefrBadge } from "@/components/common/CefrBadge";
import { Badge } from "@/components/ui/badge";
import { getCEFRLevel } from "@/lib/cefr";
import type { Module, Unit } from "@/lib/curriculumData";
import { cn } from "@/lib/utils";
import { ModuleSection } from "./ModuleSection";

interface UnitGroupProps {
	unit: Unit;
	modules: Module[];
	completedLessonsSet: Set<string>;
	firstIncompleteLessonId: string | null;
}

export function UnitGroup({
	unit,
	modules,
	completedLessonsSet,
	firstIncompleteLessonId,
}: UnitGroupProps) {
	// Check if any module in this unit has the active lesson
	const isActiveUnit = modules.some((m) =>
		m.lessons.some((l) => `${m.id}:${l.id}` === firstIncompleteLessonId),
	);
	const isCompletedUnit = modules.every((m) =>
		m.lessons.every((l) => completedLessonsSet.has(`${m.id}:${l.id}`)),
	);

	return (
		<div className="mb-10">
			{/* Unit Sticky Header */}
			<div
				className={cn(
					"sticky top-0 z-20 mb-6 rounded-2xl border px-4 py-3",
					isActiveUnit
						? "sn-card-surface border-primary/40"
						: "border-border bg-muted",
				)}
			>
				<div className="flex items-center justify-between gap-3">
					<div className="flex min-w-0 items-center gap-3">
						<div
							className={cn(
								"flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-bold",
								isActiveUnit
									? "bg-primary text-primary-foreground"
									: "bg-background text-muted-foreground border border-border",
							)}
						>
							{unit.order}
						</div>
						<div className="min-w-0">
							<h2 className="flex flex-wrap items-center gap-2 font-display text-base font-bold leading-tight">
								<span>{unit.title}</span>
								<CefrBadge level={getCEFRLevel(unit.id)} />
							</h2>
							<p className="mt-1 line-clamp-1 text-[13px] text-muted-foreground">
								{unit.description}
							</p>
						</div>
					</div>
					{unit.difficulty === "avancado" && (
						<Badge tone="gold" variant="secondary">
							<Trophy className="h-3 w-3" aria-hidden="true" />
							<span className="sr-only sm:not-sr-only">Avançado</span>
						</Badge>
					)}
					{isCompletedUnit && (
						<Badge tone="success" variant="secondary">
							<Check className="h-3.5 w-3.5" aria-hidden="true" />
							Completo
						</Badge>
					)}
				</div>
			</div>

			<div className="relative pl-4 md:pl-0 mt-2">
				{/* Vertical Spine Line */}
				<div className="absolute -top-4 -bottom-4 left-8 z-0 w-1 rounded-full bg-border" />

				<div className="flex flex-col gap-8 relative mt-2">
					{modules.map((module, index) => (
						<ModuleSection
							key={module.id}
							module={module}
							position={index + 1}
							completedLessonsSet={completedLessonsSet}
							firstIncompleteLessonId={firstIncompleteLessonId}
						/>
					))}
				</div>
			</div>
		</div>
	);
}
