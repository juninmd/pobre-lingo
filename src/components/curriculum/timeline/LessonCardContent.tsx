import { Check, Lock, Play, Star } from "lucide-react";
import { CefrBadge } from "@/components/common/CefrBadge";
import { Badge } from "@/components/ui/badge";
import { getCEFRLevel } from "@/lib/cefr";
import type { Lesson, Module } from "@/lib/curriculumData";
import { LESSON_TYPE_LABEL } from "@/lib/lessonTypeLabel";
import { cn } from "@/lib/utils";

interface LessonCardContentProps {
	module: Module;
	lesson: Lesson;
	status: "locked" | "active" | "completed";
}

export function LessonCardContent({
	module,
	lesson,
	status,
}: LessonCardContentProps) {
	return (
		<>
			{/* Status Icon Area */}
			<div className="flex-shrink-0 relative">
				<div
					className={cn(
						"w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center transition-all duration-300",
						status === "locked"
							? "bg-muted text-muted-foreground/50 border border-muted-foreground/10"
							: status === "completed"
								? "bg-[var(--sn-color-success)] text-[var(--sn-color-on-accent)]"
								: "bg-primary text-primary-foreground",
					)}
				>
					{status === "locked" ? (
						<Lock className="w-4 h-4 md:w-5 md:h-5" />
					) : status === "completed" ? (
						<Check className="w-5 h-5 md:w-6 md:h-6 stroke-[3]" />
					) : (
						<Play className="w-4 h-4 md:w-5 md:h-5 ml-1" /> // Play icon slightly offset for optical balance
					)}
				</div>
			</div>

			{/* Lesson Info Area */}
			<div className="flex-1 min-w-0 py-1">
				<div className="flex items-center gap-2 mb-1">
					<span
						className={cn(
							"text-[13px] font-semibold",
							status === "locked" ? "text-muted-foreground" : "text-primary",
						)}
					>
						{LESSON_TYPE_LABEL[lesson.type]}
					</span>
					{lesson.estimatedMinutes && (
						<span className="text-[13px] text-muted-foreground">
							{lesson.estimatedMinutes} min
						</span>
					)}
					{status === "completed" && (
						<span className="ml-auto flex items-center text-[13px] font-semibold text-brand-gold">
							<Star className="w-3 h-3 mr-0.5 fill-current" />
							{lesson.xpReward} XP
						</span>
					)}
				</div>
				<h4
					className={cn(
						"font-bold text-sm md:text-base leading-tight md:leading-snug line-clamp-2",
						status === "locked" ? "text-muted-foreground" : "text-foreground",
					)}
				>
					{lesson.title_pt}
				</h4>
				<div className="flex items-center gap-2 mt-1">
					<p className="hidden truncate text-[13px] text-muted-foreground md:block">
						{lesson.description_pt}
					</p>
					<CefrBadge
						level={getCEFRLevel(module.unitId)}
						showDescriptionOnHover={false}
						className="px-1 py-0 text-[11px] sm:text-[11px]"
					/>
				</div>
			</div>

			<div className="flex-shrink-0 ml-2">
				{status === "locked" && (
					<Badge tone="neutral" variant="secondary">
						<Lock className="h-3 w-3" aria-hidden="true" />
						<span className="sr-only sm:not-sr-only">Bloqueada</span>
					</Badge>
				)}
				{status === "active" && (
					<Badge tone="accent" appearance="solid">
						<Play className="h-3 w-3 fill-current" aria-hidden="true" />
						<span className="sr-only sm:not-sr-only">Começar</span>
					</Badge>
				)}
				{status === "completed" && (
					<Badge tone="success" variant="secondary">
						<Check className="h-3 w-3 stroke-[3]" aria-hidden="true" />
						<span className="sr-only sm:not-sr-only">Concluída</span>
					</Badge>
				)}
			</div>
		</>
	);
}
