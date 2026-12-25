import { ArrowRight, BookOpen, Clock, PartyPopper, Star } from "lucide-react";
import { useMemo } from "react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useCurriculumProgress } from "@/hooks/useCurriculumProgress";
import { curriculumData, type Lesson, type Module } from "@/lib/curriculumData";
import { getIcon } from "@/lib/iconMap";
import { getLessonLink } from "@/lib/lessonLink";
import { cn } from "@/lib/utils";

interface NextLesson {
	module: Module;
	lesson: Lesson;
	link: string;
}

export function ContinueLearningCard() {
	const { isLessonCompleted } = useCurriculumProgress();

	const next = useMemo((): NextLesson | null => {
		for (const module of [...curriculumData.modules].sort(
			(a, b) => a.order - b.order,
		)) {
			for (const lesson of [...module.lessons].sort(
				(a, b) => a.order - b.order,
			)) {
				if (!isLessonCompleted(module.id, lesson.id)) {
					return { module, lesson, link: getLessonLink(module, lesson) };
				}
			}
		}
		return null;
	}, [isLessonCompleted]);

	if (!next) {
		return (
			<Card>
				<CardContent className="flex items-center gap-4 p-5">
					<span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-muted text-primary">
						<PartyPopper className="h-6 w-6" aria-hidden="true" />
					</span>
					<div className="min-w-0">
						<h2 className="font-display text-lg font-bold">Curso completo!</h2>
						<p className="text-sm text-muted-foreground">
							Você completou toda a jornada. Parabéns!
						</p>
					</div>
				</CardContent>
			</Card>
		);
	}

	const { module, lesson, link } = next;
	const ModuleIcon = getIcon(module.icon, BookOpen);

	return (
		<Card className="next-step @container">
			<CardContent className="flex flex-col gap-4 p-5 @2xl:flex-row @2xl:items-center @2xl:gap-6 sm:p-6">
				<div className="flex min-w-0 flex-1 items-center gap-4">
					<span
						className={cn(
							"grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-white",
							module.color,
						)}
					>
						<ModuleIcon className="h-7 w-7" aria-hidden="true" />
					</span>
					<div className="min-w-0 flex-1">
						<p className="truncate text-[13px] font-semibold text-muted-foreground">
							Próximo passo · {module.title_pt}
						</p>
						<h2 className="font-display text-xl font-bold leading-tight sm:text-2xl">
							{lesson.title_pt}
						</h2>
						<div className="mt-2 flex flex-wrap gap-2">
							<Badge tone="accent" variant="secondary">
								<Clock className="h-3.5 w-3.5" aria-hidden="true" />
								{lesson.estimatedMinutes} min
							</Badge>
							<Badge tone="gold" variant="secondary">
								<Star className="h-3.5 w-3.5" aria-hidden="true" />+
								{lesson.xpReward} XP
							</Badge>
						</div>
					</div>
				</div>
				<Button asChild size="lg" className="w-full shrink-0 @2xl:w-auto">
					<Link
						to={link}
						aria-label={`Continuar de onde parei: ${lesson.title_pt}`}
					>
						Continuar de onde parei
						<ArrowRight className="h-5 w-5" aria-hidden="true" />
					</Link>
				</Button>
			</CardContent>
		</Card>
	);
}
