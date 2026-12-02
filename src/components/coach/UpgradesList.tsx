import { ArrowRight, Sparkles, Volume2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { CoachUpgrade } from "@/lib/coach/types";
import { tts } from "@/lib/tts";

export function UpgradesList({ upgrades }: { upgrades: CoachUpgrade[] }) {
	return (
		<ul className="space-y-2">
			{upgrades.map((upgrade) => (
				<li
					key={`${upgrade.from}-${upgrade.to}`}
					className="rounded-xl border p-3"
				>
					<div className="flex flex-wrap items-center gap-2">
						<span className="text-sm text-muted-foreground" lang="en">
							{upgrade.from}
						</span>
						<ArrowRight
							className="h-3.5 w-3.5 text-muted-foreground"
							aria-hidden="true"
						/>
						<span className="text-sm font-semibold text-primary" lang="en">
							{upgrade.to}
						</span>
						{upgrade.used && (
							<Badge variant="secondary" className="gap-1 text-[10px]">
								<Sparkles className="h-3 w-3" aria-hidden="true" />
								Você usou
							</Badge>
						)}
						<button
							type="button"
							onClick={() => tts.speak(upgrade.to)}
							className="ms-auto rounded-md p-1 text-muted-foreground hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"
							aria-label={`Ouvir: ${upgrade.to}`}
						>
							<Volume2 className="h-4 w-4" aria-hidden="true" />
						</button>
					</div>
					<p className="mt-1 text-xs text-muted-foreground">{upgrade.whyPt}</p>
				</li>
			))}
		</ul>
	);
}
