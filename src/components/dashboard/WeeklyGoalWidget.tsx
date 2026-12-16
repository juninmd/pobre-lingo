import { Calendar, Check, TrendingUp } from "lucide-react";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useCurriculumProgress } from "@/hooks/useCurriculumProgress";

export function WeeklyGoalWidget() {
	const { completedLessons } = useCurriculumProgress();
	const [weeklyCount, setWeeklyCount] = useState(0);
	const WEEKLY_GOAL = 10;

	useEffect(() => {
		// Calculate lessons completed in the last 7 days
		const today = new Date();
		const sevenDaysAgo = new Date(today);
		sevenDaysAgo.setDate(today.getDate() - 7);

		const recentLessons = completedLessons.filter((l) => {
			if (!l.completedAt) return false;
			const completedDate = new Date(l.completedAt);
			return completedDate >= sevenDaysAgo && completedDate <= today;
		});

		setWeeklyCount(recentLessons.length);
	}, [completedLessons]);

	const progressPct = Math.min(
		Math.round((weeklyCount / WEEKLY_GOAL) * 100),
		100,
	);
	const isCompleted = weeklyCount >= WEEKLY_GOAL;

	// Get current day of week (0-6)
	const currentDay = new Date().getDay();
	const days = ["D", "S", "T", "Q", "Q", "S", "S"];

	return (
		<Card>
			<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
				<CardTitle className="flex items-center gap-2 font-display text-lg font-bold">
					<Calendar className="h-5 w-5 text-primary" aria-hidden="true" />
					Meta semanal
				</CardTitle>
				{isCompleted && (
					<Badge tone="success" variant="secondary">
						<Check className="h-3.5 w-3.5" aria-hidden="true" />
						Cumprida
					</Badge>
				)}
			</CardHeader>
			<CardContent className="space-y-4">
				<div className="flex justify-between items-end mb-1">
					<div className="space-y-1">
						<p className="font-display text-2xl font-bold">
							{weeklyCount}{" "}
							<span className="text-sm font-semibold text-muted-foreground">
								/ {WEEKLY_GOAL}
							</span>
						</p>
						<p className="text-[13px] text-muted-foreground">
							Lições concluídas nesta semana
						</p>
					</div>
					<TrendingUp
						className="h-8 w-8 text-muted-foreground"
						aria-hidden="true"
					/>
				</div>

				<div className="space-y-1.5">
					<Progress value={progressPct} aria-label="Meta semanal" />
					<div className="flex justify-between text-[13px] text-muted-foreground">
						<span>Progresso</span>
						<span>{progressPct}%</span>
					</div>
				</div>

				{/* Weekly mini calendar representation */}
				<div className="flex justify-between pt-2" aria-hidden="true">
					{days.map((day, idx) => {
						const dayKey = `calendar-day-${idx}`;
						return (
							<div key={dayKey} className="flex flex-col items-center gap-1">
								<div
									className={`flex h-7 w-7 items-center justify-center rounded-full text-[13px] font-semibold ${
										idx === currentDay
											? "bg-primary text-primary-foreground"
											: idx < currentDay
												? "bg-secondary text-foreground"
												: "bg-muted text-muted-foreground"
									}`}
								>
									{day}
								</div>
							</div>
						);
					})}
				</div>
			</CardContent>
		</Card>
	);
}
