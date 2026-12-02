import { MessageCircleHeart } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { CoachHistoryList } from "@/components/coach/CoachHistoryList";
import { CoachPicker } from "@/components/coach/CoachPicker";
import { CoachRunner } from "@/components/coach/CoachRunner";
import { PageContainer } from "@/components/common/PageContainer";
import { PageHeader } from "@/components/common/PageHeader";
import { SEO } from "@/components/common/SEO";
import { COACH_SCENARIOS } from "@/lib/coach/scenarios";
import { loadProficiencyResult } from "@/lib/proficiency";

export default function CoachPage() {
	const [params, setParams] = useSearchParams();
	const scenario =
		COACH_SCENARIOS.find((item) => item.id === params.get("cenario")) ?? null;
	const level = loadProficiencyResult()?.level ?? "A2";

	return (
		<PageContainer className="max-w-5xl mx-auto space-y-5">
			<SEO
				title="Aula de conversa"
				description="Aulas curtas de conversa em inglês por situação, com relatório de erros, vocabulário e próximos passos. Funciona sem IA."
			/>
			<PageHeader
				title={scenario ? scenario.titlePt : "Aula de conversa"}
				description={
					scenario
						? scenario.goalPt
						: "Escolha uma situação real, converse por 5 a 10 minutos e receba um relatório com correções e próximos passos."
				}
				icon={MessageCircleHeart}
				iconClassName="text-brand-aqua"
				backLink={scenario ? "/coach" : undefined}
				backLabel="Trocar situação"
			/>

			{scenario ? (
				<CoachRunner key={scenario.id} scenario={scenario} level={level} />
			) : (
				<>
					<CoachPicker
						level={level}
						onStart={(picked) => setParams({ cenario: picked.id })}
					/>
					<CoachHistoryList />
				</>
			)}
		</PageContainer>
	);
}
