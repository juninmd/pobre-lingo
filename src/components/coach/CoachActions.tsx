import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import type { CoachAction } from "@/lib/coach/types";

export function CoachActions({ actions }: { actions: CoachAction[] }) {
	return (
		<ul className="space-y-2">
			{actions.map((action) => (
				<li key={action.href}>
					<Link
						to={action.href}
						className="group flex items-start gap-3 rounded-xl border p-3 hover:border-primary/60 hover:bg-primary/5 focus-visible:outline-2 focus-visible:outline-primary"
					>
						<span className="min-w-0 flex-1">
							<span className="block text-sm font-semibold">
								{action.titlePt}
							</span>
							<span className="block text-xs text-muted-foreground">
								{action.whyPt}
							</span>
						</span>
						<ArrowRight
							className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground group-hover:text-primary"
							aria-hidden="true"
						/>
					</Link>
				</li>
			))}
		</ul>
	);
}
