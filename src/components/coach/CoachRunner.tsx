import { useNavigate } from "react-router-dom";
import { CoachChat } from "@/components/coach/CoachChat";
import { CoachSidePanel } from "@/components/coach/CoachSidePanel";
import { useCoachSession } from "@/hooks/useCoachSession";
import type { CEFRLevel } from "@/lib/cefr";
import type { CoachScenario } from "@/lib/coach/types";

type CoachRunnerProps = {
	scenario: CoachScenario;
	level: CEFRLevel;
};

export function CoachRunner({ scenario, level }: CoachRunnerProps) {
	const navigate = useNavigate();
	const coach = useCoachSession(scenario, level);

	const openReport = () => {
		const session = coach.finishSession();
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
				onSend={coach.send}
				onFinish={openReport}
			/>
			<CoachSidePanel scenario={scenario} mode={coach.mode} />
		</div>
	);
}
