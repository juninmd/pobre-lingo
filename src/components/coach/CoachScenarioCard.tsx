import { ArrowRight, Clock, MessageSquareQuote, Target } from "lucide-react";
import { CefrBadge } from "@/components/common/CefrBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { scenarioMinutes } from "@/lib/coach/scenarios";
import type { CoachScenario } from "@/lib/coach/types";

type CoachScenarioCardProps = {
	scenario: CoachScenario;
	recommended?: boolean;
	onStart: (scenario: CoachScenario) => void;
};

export function CoachScenarioCard({
	scenario,
	recommended = false,
	onStart,
}: CoachScenarioCardProps) {
	return (
		<Card className="glass-card h-full flex flex-col">
			<CardContent className="p-4 sm:p-5 flex flex-col gap-3 flex-1">
				<div className="flex items-start justify-between gap-2">
					<div className="min-w-0">
						<div className="flex flex-wrap items-center gap-2">
							<CefrBadge level={scenario.level} />
							<Badge variant="secondary" className="gap-1">
								<Clock className="h-3 w-3" aria-hidden="true" />
								{scenarioMinutes(scenario)}
							</Badge>
							{recommended && (
								<Badge tone="accent" className="shrink-0">
									Para o seu nível
								</Badge>
							)}
						</div>
						<h3 className="mt-2 font-bold text-base leading-tight">
							{scenario.titlePt}
						</h3>
						<p className="text-xs text-muted-foreground" lang="en">
							{scenario.titleEn}
						</p>
					</div>
				</div>

				<p className="text-sm text-muted-foreground flex gap-2">
					<Target
						className="h-4 w-4 mt-0.5 shrink-0 text-brand-aqua"
						aria-hidden="true"
					/>
					<span>{scenario.goalPt}</span>
				</p>

				<p className="text-sm rounded-lg bg-muted/50 p-2.5 flex gap-2">
					<MessageSquareQuote
						className="h-4 w-4 mt-0.5 shrink-0 text-primary"
						aria-hidden="true"
					/>
					<span lang="en" className="italic">
						“{scenario.phrases[0].en}”
					</span>
				</p>

				<Button
					className="mt-auto gap-2"
					onClick={() => onStart(scenario)}
					aria-label={`Começar a aula: ${scenario.titlePt}`}
				>
					Começar aula
					<ArrowRight className="h-4 w-4" aria-hidden="true" />
				</Button>
			</CardContent>
		</Card>
	);
}
