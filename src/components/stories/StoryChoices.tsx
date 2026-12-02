import { ChevronRight } from "lucide-react";
import type { StoryChoice } from "@/lib/stories/types";

type StoryChoicesProps = {
	choices: StoryChoice[];
	onPick: (choiceId: string) => void;
};

export function StoryChoices({ choices, onPick }: StoryChoicesProps) {
	return (
		<div className="space-y-2">
			<p className="text-sm font-semibold">O que você diz?</p>
			<div className="grid gap-2">
				{choices.map((choice) => (
					<button
						key={choice.id}
						type="button"
						onClick={() => onPick(choice.id)}
						className="flex items-start gap-3 rounded-xl border p-3 text-left hover:border-primary/60 hover:bg-primary/5 focus-visible:outline-2 focus-visible:outline-primary"
					>
						<span className="min-w-0 flex-1">
							<span lang="en" className="block text-sm font-medium">
								{choice.en}
							</span>
							<span className="block text-xs text-muted-foreground">
								{choice.pt}
							</span>
						</span>
						<ChevronRight
							className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground"
							aria-hidden="true"
						/>
					</button>
				))}
			</div>
		</div>
	);
}
