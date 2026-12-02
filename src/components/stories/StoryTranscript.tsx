import { Volume2 } from "lucide-react";
import type { StoryRun } from "@/lib/stories/engine";
import { nodeById } from "@/lib/stories/engine";
import type { Story } from "@/lib/stories/types";
import { tts } from "@/lib/tts";

type StoryTranscriptProps = {
	story: Story;
	run: StoryRun;
};

export function StoryTranscript({ story, run }: StoryTranscriptProps) {
	return (
		<div
			className="space-y-4"
			role="log"
			aria-live="polite"
			aria-label="História"
		>
			{run.path.map((nodeId, index) => {
				const node = nodeById(story, nodeId);
				if (!node) return null;
				const pickId = run.picks[index];
				const picked = node.choices?.find((choice) => choice.id === pickId);
				return (
					<div key={nodeId} className="space-y-1.5">
						<p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
							{node.speaker ?? "Narração"}
						</p>
						<div className="flex items-start gap-2">
							<p
								lang="en"
								className="rounded-2xl rounded-bl-sm bg-muted px-3.5 py-2.5 text-sm leading-relaxed"
							>
								{node.en}
							</p>
							<button
								type="button"
								onClick={() => tts.speak(node.en)}
								className="mt-1 rounded-md p-1 text-muted-foreground hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"
								aria-label="Ouvir esta fala"
							>
								<Volume2 className="h-4 w-4" aria-hidden="true" />
							</button>
						</div>
						<p className="text-xs text-muted-foreground">{node.pt}</p>
						{picked && (
							<div className="ms-4 rounded-lg border-s-2 border-primary/40 ps-3 text-xs">
								<p lang="en" className="font-medium">
									“{picked.en}”
								</p>
								<p className="text-muted-foreground">{picked.feedbackPt}</p>
							</div>
						)}
					</div>
				);
			})}
		</div>
	);
}
