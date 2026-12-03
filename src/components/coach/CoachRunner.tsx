import { useRef } from "react";
import { useNavigate } from "react-router-dom";
import { CoachChat } from "@/components/coach/CoachChat";
import { CoachSidePanel } from "@/components/coach/CoachSidePanel";
import { useGamification } from "@/contexts/GamificationContext";
import { useCoachSession } from "@/hooks/useCoachSession";
import type { CEFRLevel } from "@/lib/cefr";
import type { CoachScenario } from "@/lib/coach/types";

const XP_PER_LESSON = 25;

type CoachRunnerProps = {
	scenario: CoachScenario;
	level: CEFRLevel;
};

export function CoachRunner({ scenario, level }: CoachRunnerProps) {
	const navigate = useNavigate();
	const coach = useCoachSession(scenario, level);
	const { addXp } = useGamification();
	// O relatório pode ser aberto mais de uma vez na mesma sessão: XP só uma.
	const rewarded = useRef(false);

	const openReport = () => {
		const session = coach.finishSession();
		if (!rewarded.current && session.report.words > 0) {
			rewarded.current = true;
			addXp(XP_PER_LESSON);
		}
		navigate(`/coach/report/${session.id}`);
	};

	return (
		<div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_19rem] lg:items-start">
			<CoachChat
				scenario={scenario}
				turns={coach.turns}
				phase={coach.phase}
				mode={coach.mode}
				error={coach.error}
				answered={coach.answered}
				limit={coach.limit}
				startedAtMs={coach.startedAtMs}
				loading={coach.phase === "thinking" && coach.aiPhase === "loading"}
				progress={coach.aiProgress}
				aiLabel={coach.aiLabel}
				onSend={coach.send}
				onFinish={openReport}
			/>
			<CoachSidePanel scenario={scenario} mode={coach.mode} />
		</div>
	);
}
