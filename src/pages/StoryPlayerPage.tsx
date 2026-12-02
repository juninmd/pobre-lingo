import { BookOpenCheck } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { PageContainer } from "@/components/common/PageContainer";
import { PageHeader } from "@/components/common/PageHeader";
import { SEO } from "@/components/common/SEO";
import { StoryRunner } from "@/components/stories/StoryRunner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getStory } from "@/lib/stories";

export default function StoryPlayerPage() {
	const { storyId } = useParams();
	const story = getStory(storyId);

	if (!story) {
		return (
			<PageContainer className="mx-auto max-w-2xl">
				<Card>
					<CardContent className="space-y-3 p-6">
						<h1 className="text-lg font-bold">História não encontrada</h1>
						<p className="text-sm text-muted-foreground">
							O link pode estar desatualizado. Veja as histórias disponíveis.
						</p>
						<Button asChild>
							<Link to="/stories">Ver histórias</Link>
						</Button>
					</CardContent>
				</Card>
			</PageContainer>
		);
	}

	return (
		<PageContainer className="mx-auto max-w-2xl space-y-5">
			<SEO title={story.titlePt} description={story.descriptionPt} />
			<PageHeader
				title={`${story.emoji} ${story.titlePt}`}
				description={story.descriptionPt}
				icon={BookOpenCheck}
				iconClassName="text-brand-aqua"
				backLink="/stories"
				backLabel="Histórias"
				cefrLevel={story.level}
			/>
			<StoryRunner key={story.id} story={story} />
		</PageContainer>
	);
}
