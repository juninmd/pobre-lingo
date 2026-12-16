import { Coins, Lightbulb, RefreshCw } from "lucide-react";
import { useState } from "react";
import { CoachSpotlight } from "@/components/coach/CoachSpotlight";
import { CalmPracticeCard } from "@/components/dashboard/CalmPracticeCard";
import { CertificationPlanCard } from "@/components/dashboard/CertificationPlanCard";
import { DailyQuestsWidget } from "@/components/dashboard/DailyQuestsWidget";
import { SmartReviewWidget } from "@/components/dashboard/SmartReviewWidget";
import { WeeklyGoalWidget } from "@/components/dashboard/WeeklyGoalWidget";
import { WordOfTheDayWidget } from "@/components/dashboard/WordOfTheDayWidget";
import { LeagueWidget } from "@/components/league/LeagueWidget";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useGamification } from "@/contexts/GamificationContext";
import { localDay } from "@/lib/localDay";
import { TIPS } from "@/lib/tips";

export function RightColumnWidgets() {
	const { addGem } = useGamification();

	const [currentTip, setCurrentTip] = useState(() => {
		const dayOfYear = Math.floor(
			(Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) /
				1000 /
				60 /
				60 /
				24,
		);
		return TIPS[dayOfYear % TIPS.length];
	});

	const [claimedTipReward, setClaimedTipReward] = useState(() => {
		const todayStr = localDay();
		return localStorage.getItem("daily_tip_reward_claimed") === todayStr;
	});

	const refreshTip = () => {
		const randomTip = TIPS[Math.floor(Math.random() * TIPS.length)];
		setCurrentTip(randomTip);
	};

	const claimTipReward = () => {
		if (!claimedTipReward) {
			addGem(5);
			setClaimedTipReward(true);
			const todayStr = localDay();
			localStorage.setItem("daily_tip_reward_claimed", todayStr);
		}
	};

	return (
		<>
			{/* Right Column: Quests & Tips */}
			<div className="min-w-0 space-y-4">
				{/* Aula de conversa (Cambly solo) */}
				<CoachSpotlight />

				{/* Smart Review */}
				<SmartReviewWidget />

				{/* Liga semanal */}
				<LeagueWidget />

				{/* Daily Quests */}
				<DailyQuestsWidget />

				{/* Weekly Goal */}
				<WeeklyGoalWidget />

				{/* Word of the Day - Microlearning */}
				<WordOfTheDayWidget />
				<CalmPracticeCard />

				<details className="group rounded-xl border border-border p-3">
					<summary className="cursor-pointer text-sm font-semibold text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring">
						Explorar mais
					</summary>
					<div className="mt-3 space-y-3 sm:space-y-4">
						<CertificationPlanCard />
					</div>
				</details>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="flex items-center gap-2 font-display text-lg font-bold">
							<Lightbulb className="h-5 w-5 text-primary" aria-hidden="true" />
							Dica do dia
						</CardTitle>
						<Button
							variant="ghost"
							size="icon"
							aria-label="Nova dica"
							onClick={refreshTip}
						>
							<RefreshCw className="h-4 w-4" aria-hidden="true" />
						</Button>
					</CardHeader>
					<CardContent className="space-y-4 pt-0">
						<p className="text-sm leading-relaxed" key={currentTip}>
							"{currentTip}"
						</p>
						<Button
							variant={claimedTipReward ? "secondary" : "default"}
							size="sm"
							className="w-full"
							disabled={claimedTipReward}
							onClick={claimTipReward}
						>
							{claimedTipReward ? (
								"Resgatado!"
							) : (
								<>
									<Coins className="h-4 w-4" aria-hidden="true" />
									Entendi! +5 PobreCoins
								</>
							)}
						</Button>
					</CardContent>
				</Card>
			</div>
		</>
	);
}
