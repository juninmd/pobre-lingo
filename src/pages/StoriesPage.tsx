import { BookOpenCheck } from "lucide-react";
import { PageContainer } from "@/components/common/PageContainer";
import { PageHeader } from "@/components/common/PageHeader";
import { SEO } from "@/components/common/SEO";
import { StoryCard } from "@/components/stories/StoryCard";
import { STORIES } from "@/lib/stories";

export default function StoriesPage() {
	return (
		<PageContainer className="max-w-5xl mx-auto space-y-5">
			<SEO
				title="Histórias interativas"
				description="Histórias curtas em inglês com escolhas de verdade: cada decisão muda o final e ensina o efeito pragmático da fala."
			/>
			<PageHeader
				title="Histórias interativas"
				description="Escolha o que dizer em cada cena. O final mostra o efeito das suas escolhas — e as frases que valem guardar."
				icon={BookOpenCheck}
				iconClassName="text-brand-aqua"
			/>

			<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
				{STORIES.map((story) => (
					<StoryCard key={story.id} story={story} />
				))}
			</div>

			<p className="rounded-xl border p-4 text-sm text-muted-foreground">
				As histórias treinam escolha de registro, não só gramática: a mesma
				ideia pode soar educada ou agressiva. Cada uma tem de dois a quatro
				finais, e você pode voltar para descobrir os outros.
			</p>
		</PageContainer>
	);
}
