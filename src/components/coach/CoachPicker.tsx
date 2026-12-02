import { GraduationCap } from "lucide-react";
import { useMemo, useState } from "react";
import { CoachScenarioCard } from "@/components/coach/CoachScenarioCard";
import { Button } from "@/components/ui/button";
import { CEFR_LEVELS, type CEFRLevel } from "@/lib/cefr";
import { COACH_SCENARIOS, scenariosForLevel } from "@/lib/coach/scenarios";
import type { CoachScenario } from "@/lib/coach/types";

type CoachPickerProps = {
	level: CEFRLevel;
	onStart: (scenario: CoachScenario) => void;
};

type Filter = "proximo" | CEFRLevel;

export function CoachPicker({ level, onStart }: CoachPickerProps) {
	const [filter, setFilter] = useState<Filter>("proximo");
	const scenarios = useMemo(() => {
		if (filter === "proximo") return scenariosForLevel(level);
		return COACH_SCENARIOS.filter((scenario) => scenario.level === filter);
	}, [filter, level]);

	return (
		<section className="space-y-3">
			<div className="flex flex-wrap items-center gap-2">
				<span className="flex items-center gap-1.5 text-sm font-semibold text-muted-foreground">
					<GraduationCap className="h-4 w-4" aria-hidden="true" />
					Situação
				</span>
				<Button
					size="sm"
					variant={filter === "proximo" ? "default" : "outline"}
					aria-pressed={filter === "proximo"}
					onClick={() => setFilter("proximo")}
				>
					Perto de {level}
				</Button>
				{CEFR_LEVELS.filter((item) => item !== "C2").map((item) => (
					<Button
						key={item}
						size="sm"
						variant={filter === item ? "default" : "outline"}
						aria-pressed={filter === item}
						onClick={() => setFilter(item)}
					>
						{item}
					</Button>
				))}
			</div>

			<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
				{scenarios.map((scenario) => (
					<CoachScenarioCard
						key={scenario.id}
						scenario={scenario}
						recommended={filter === "proximo" && scenario.level === level}
						onStart={onStart}
					/>
				))}
			</div>
		</section>
	);
}
