import { useEffect, useRef, useState } from "react";
import { StoryChoices } from "@/components/stories/StoryChoices";
import { StoryEndingCard } from "@/components/stories/StoryEndingCard";
import { StoryTranscript } from "@/components/stories/StoryTranscript";
import { Card, CardContent } from "@/components/ui/card";
import { useGamification } from "@/contexts/GamificationContext";
import { discoverEnding, discoveredFor } from "@/lib/stories/discovered";
import {
	choose,
	currentNode,
	endingOf,
	isFinished,
	type StoryRun,
	startRun,
} from "@/lib/stories/engine";
import type { Story } from "@/lib/stories/types";

const XP_GOOD = 30;
const XP_LEARNING = 15;
const XP_REPEAT = 5;

export function StoryRunner({ story }: { story: Story }) {
	const [run, setRun] = useState<StoryRun>(() => startRun(story));
	const { addXp } = useGamification();
	const rewarded = useRef(false);
	const ending = isFinished(story, run) ? endingOf(story, run) : null;
	const node = currentNode(story, run);

	useEffect(() => {
		if (!ending) return;
		// Farmar o mesmo final não pode inflar a liga: repetição vale menos.
		const firstTime = !discoveredFor(story.id).includes(run.currentId);
		discoverEnding(story.id, run.currentId);
		if (rewarded.current) return;
		rewarded.current = true;
		addXp(firstTime ? (ending.good ? XP_GOOD : XP_LEARNING) : XP_REPEAT);
	}, [ending, story.id, run.currentId, addXp]);

	const pick = (choiceId: string) => {
		const next = choose(story, run, choiceId);
		if (next) setRun(next);
	};

	const replay = () => {
		rewarded.current = false;
		setRun(startRun(story));
		document.getElementById("main-content")?.scrollTo({ top: 0 });
	};

	return (
		<div className="space-y-3">
			<Card className="glass-card">
				<CardContent className="space-y-4 p-4 sm:p-5">
					<div className="flex items-center justify-between text-xs text-muted-foreground">
						<span>Cena {run.path.length}</span>
						<span>{story.titleEn}</span>
					</div>
					<StoryTranscript story={story} run={run} />
					{!ending && node?.choices && (
						<StoryChoices choices={node.choices} onPick={pick} />
					)}
				</CardContent>
			</Card>

			{ending && (
				<StoryEndingCard story={story} ending={ending} onReplay={replay} />
			)}
		</div>
	);
}
