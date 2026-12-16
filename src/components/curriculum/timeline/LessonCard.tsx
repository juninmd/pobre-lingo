import { BookOpen } from "lucide-react";
import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import type { Lesson, Module } from "@/lib/curriculumData";
import { getLessonLink } from "@/lib/lessonLink";
import { cn } from "@/lib/utils";
import { LessonCardContent } from "./LessonCardContent";

interface LessonCardProps {
	module: Module;
	lesson: Lesson;
	status: "locked" | "active" | "completed";
	isFirstActive: boolean;
	/** Jump to this card on mount: only for learners who have a place to return to. */
	autoScroll?: boolean;
}

/** Already on screen: scrolling would only push the page title under the header. */
function isFullyVisible(el: HTMLElement) {
	let parent = el.parentElement;
	while (parent && !/(auto|scroll)/.test(getComputedStyle(parent).overflowY)) {
		parent = parent.parentElement;
	}
	const box = el.getBoundingClientRect();
	const view = parent?.getBoundingClientRect();
	const top = view?.top ?? 0;
	const bottom = view?.bottom ?? window.innerHeight;
	return box.top >= top && box.bottom <= bottom;
}

export function LessonCard({
	module,
	lesson,
	status,
	isFirstActive,
	autoScroll = false,
}: LessonCardProps) {
	const link = getLessonLink(module, lesson);
	const cardRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		if (isFirstActive && autoScroll && cardRef.current) {
			const timer = setTimeout(() => {
				const card = cardRef.current;
				if (!card || isFullyVisible(card)) return;
				const reduceMotion = window.matchMedia(
					"(prefers-reduced-motion: reduce)",
				).matches;
				card.scrollIntoView({
					behavior: reduceMotion ? "auto" : "smooth",
					block: "center",
					inline: "nearest",
				});
			}, 500);
			return () => clearTimeout(timer);
		}
	}, [isFirstActive, autoScroll]);

	const content = (
		<LessonCardContent module={module} lesson={lesson} status={status} />
	);

	const wrapperClass = cn(
		"flex min-w-0 items-center gap-3 rounded-2xl border p-4 transition-colors sm:gap-4",
		status === "locked" && "cursor-not-allowed border-dashed bg-muted/40",
		status === "active" &&
			"sn-card-surface border-primary ring-2 ring-primary/30",
		status === "completed" && "sn-card-surface",
		status !== "locked" && "hover:border-primary/60",
	);

	return (
		<div ref={cardRef} className={cn("group relative py-2 pl-8 md:pl-16")}>
			{/* Onde Parei Indicator */}
			{isFirstActive && (
				<div className="absolute -top-2 left-10 z-20 flex items-center gap-1.5 whitespace-nowrap rounded-full bg-primary px-3 py-0.5 text-[13px] font-semibold text-primary-foreground md:left-14">
					<BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
					Onde parei
				</div>
			)}
			{/* Timeline Connector Dot */}
			<div
				className={cn(
					"absolute left-[14px] top-1/2 z-10 h-3 w-3 -translate-y-1/2 rounded-full border-2 md:left-[30px]",
					status === "completed"
						? "border-[var(--sn-color-success)] bg-[var(--sn-color-success)]"
						: status === "active"
							? "border-primary bg-primary"
							: "border-border bg-muted",
				)}
			/>

			{status === "locked" ? (
				<div className={wrapperClass}>{content}</div>
			) : (
				<Link to={link} className={wrapperClass}>
					{content}
				</Link>
			)}
		</div>
	);
}
