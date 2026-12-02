import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { CefrBadge } from "@/components/common/CefrBadge";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { discoveredFor } from "@/lib/stories/discovered";
import { endingsOf } from "@/lib/stories/engine";
import type { Story } from "@/lib/stories/types";

export function StoryCard({ story }: { story: Story }) {
	const total = endingsOf(story).length;
	const found = discoveredFor(story.id).length;
	return (
		<Card className="glass-card flex h-full flex-col">
			<CardContent className="flex flex-1 flex-col gap-3 p-4">
				<div className="flex items-start justify-between gap-2">
					<span className="grid h-11 w-11 place-items-center rounded-full bg-muted text-2xl">
						{story.emoji}
					</span>
					<div className="flex flex-wrap items-center justify-end gap-1.5">
						<CefrBadge level={story.level} />
						<Badge variant="secondary">
							{found}/{total} finais
						</Badge>
					</div>
				</div>
				<div className="min-w-0">
					<h3 className="font-bold leading-tight">{story.titlePt}</h3>
					<p lang="en" className="text-xs text-muted-foreground">
						{story.titleEn}
					</p>
				</div>
				<p className="text-sm text-muted-foreground">{story.descriptionPt}</p>
				<Link
					to={`/stories/${story.id}`}
					className="mt-auto inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-primary"
				>
					{found > 0 ? "Continuar" : "Jogar"}
					<ArrowRight className="h-4 w-4" aria-hidden="true" />
				</Link>
			</CardContent>
		</Card>
	);
}
