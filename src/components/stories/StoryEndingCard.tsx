import { BookmarkPlus, Check, RotateCcw, Sparkles } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useSrs } from "@/hooks/useSrs";
import type { Story, StoryEnding } from "@/lib/stories/types";

type StoryEndingCardProps = {
	story: Story;
	ending: StoryEnding;
	onReplay: () => void;
};

export function StoryEndingCard({
	story,
	ending,
	onReplay,
}: StoryEndingCardProps) {
	const { addCard } = useSrs();
	const [saved, setSaved] = useState(false);

	const savePhrases = () => {
		for (const phrase of story.phrases) {
			addCard({
				id: `story-${story.id}-${phrase.en.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
				source: "exercise",
				front: phrase.en,
				back: phrase.pt,
				hint: story.titlePt,
			});
		}
		setSaved(true);
	};

	return (
		<Card
			className={`border-2 ${
				ending.good ? "border-emerald-500/50" : "border-amber-500/50"
			}`}
		>
			<CardContent className="space-y-3 p-4 sm:p-5">
				<div className="flex flex-wrap items-center justify-between gap-2">
					<h2 className="text-lg font-bold">{ending.titlePt}</h2>
					<Badge tone={ending.good ? "success" : "warning"}>
						{ending.good ? "Final bom" : "Final de aprendizado"}
					</Badge>
				</div>
				<p className="text-sm text-muted-foreground">{ending.summaryPt}</p>

				<div className="space-y-1 rounded-lg bg-muted/50 p-3">
					<p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
						Frases para levar
					</p>
					{story.phrases.map((phrase) => (
						<p key={phrase.en} className="text-sm">
							<span lang="en" className="font-medium">
								{phrase.en}
							</span>
							<span className="text-muted-foreground"> — {phrase.pt}</span>
						</p>
					))}
				</div>

				<div className="flex flex-wrap gap-2">
					<Button
						variant={saved ? "secondary" : "default"}
						disabled={saved}
						onClick={savePhrases}
						className="gap-1.5"
					>
						{saved ? (
							<Check className="h-4 w-4" aria-hidden="true" />
						) : (
							<BookmarkPlus className="h-4 w-4" aria-hidden="true" />
						)}
						{saved ? "No caderno" : "Salvar frases no caderno"}
					</Button>
					<Button variant="outline" onClick={onReplay} className="gap-1.5">
						<RotateCcw className="h-4 w-4" aria-hidden="true" />
						Tentar outro caminho
					</Button>
					<Button variant="ghost" asChild>
						<Link to="/stories">
							<Sparkles className="h-4 w-4" aria-hidden="true" />
							Outras histórias
						</Link>
					</Button>
				</div>
			</CardContent>
		</Card>
	);
}
