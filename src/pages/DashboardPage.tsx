import { PageContainer } from "@/components/common/PageContainer";
import { SEO } from "@/components/common/SEO";
import { ContinueLearningCard } from "@/components/dashboard/ContinueLearningCard";
import { RightColumnWidgets } from "@/components/dashboard/RightColumnWidgets";
import { MascotGreeting } from "@/components/mascot/MascotGreeting";
import { OnboardingModal } from "@/components/onboarding/OnboardingModal";
import { DailySessionCard } from "@/components/today/DailySessionCard";
import { StreakShieldCard } from "@/components/today/StreakShieldCard";
import { TodayQueue } from "@/components/today/TodayQueue";
import { WeekVsLastCard } from "@/components/today/WeekVsLastCard";

/**
 * Aba Hoje: o mascote narra, o próximo passo vem primeiro, a ofensiva mostra a
 * semana e o protetor, uma lista só ("Para hoje") muda a cada dia e "Sua
 * semana" compara com a semana passada até o mesmo dia. Cada tela
 * aparece uma vez: nada de liga ou aula de conversa repetidas.
 */
export default function DashboardPage() {
	return (
		<PageContainer className="space-y-6">
			<h1 className="sr-only">Hoje</h1>
			<SEO
				title="Hoje"
				description="Seu próximo passo, a ofensiva e o que fazer hoje no PobreLingo."
			/>
			<OnboardingModal />

			<MascotGreeting />
			<ContinueLearningCard />

			<div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
				<div className="min-w-0 space-y-6 lg:col-span-2">
					<StreakShieldCard />
					<TodayQueue />
					<DailySessionCard />
					<WeekVsLastCard />
				</div>
				<RightColumnWidgets />
			</div>
		</PageContainer>
	);
}
