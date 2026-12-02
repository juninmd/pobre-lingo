import { BookmarkPlus, Check, Volume2 } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useSrs } from "@/hooks/useSrs";
import type { CoachFinding } from "@/lib/coach/types";
import { tts } from "@/lib/tts";

type FindingsListProps = {
	findings: CoachFinding[];
	onSaved?: (ids: string[]) => void;
};

const cardId = (finding: CoachFinding) =>
	`coach-${finding.id}-${finding.original
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, "-")
		.slice(0, 40)}`;

const CATEGORY_LABEL: Record<CoachFinding["category"], string> = {
	grammar: "Gramática",
	vocabulary: "Vocabulário",
	usage: "Uso",
};

export function FindingsList({ findings, onSaved }: FindingsListProps) {
	const { addCard } = useSrs();
	const [saved, setSaved] = useState<string[]>([]);

	if (findings.length === 0) {
		return (
			<p className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm">
				Nenhum erro conhecido apareceu nesta aula. Continue assim e suba o
				desafio do cenário.
			</p>
		);
	}

	const save = (finding: CoachFinding) => {
		const id = cardId(finding);
		addCard({
			id,
			source: "coach",
			front: finding.sentence,
			back: finding.corrected,
			hint: finding.whyPt,
			href: finding.ruleHref,
		});
		const next = [...saved, id];
		setSaved(next);
		onSaved?.(next);
	};

	return (
		<ul className="space-y-3">
			{findings.map((finding) => {
				const id = cardId(finding);
				const isSaved = saved.includes(id);
				return (
					<li
						key={`${finding.id}-${finding.original}`}
						className="rounded-xl border p-3 sm:p-4"
					>
						<div className="flex items-center justify-between gap-2">
							<span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-semibold text-muted-foreground">
								{CATEGORY_LABEL[finding.category]}
							</span>
							<button
								type="button"
								onClick={() => tts.speak(finding.corrected)}
								className="rounded-md p-1 text-muted-foreground hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"
								aria-label={`Ouvir a correção: ${finding.corrected}`}
							>
								<Volume2 className="h-4 w-4" aria-hidden="true" />
							</button>
						</div>
						<p className="mt-2 text-sm">
							<span className="text-destructive line-through" lang="en">
								{finding.original}
							</span>{" "}
							<span
								className="font-semibold text-emerald-600 dark:text-emerald-400"
								lang="en"
							>
								{finding.corrected}
							</span>
						</p>
						<p className="mt-1 text-xs text-muted-foreground">
							{finding.whyPt}
						</p>
						<div className="mt-2 flex flex-wrap gap-2">
							<Button
								size="sm"
								variant={isSaved ? "secondary" : "outline"}
								disabled={isSaved}
								onClick={() => save(finding)}
								className="gap-1.5"
							>
								{isSaved ? (
									<Check className="h-3.5 w-3.5" aria-hidden="true" />
								) : (
									<BookmarkPlus className="h-3.5 w-3.5" aria-hidden="true" />
								)}
								{isSaved ? "No caderno" : "Salvar no caderno"}
							</Button>
							{finding.ruleHref && (
								<Button
									size="sm"
									variant="link"
									className="h-auto px-0"
									asChild
								>
									<Link to={finding.ruleHref}>Ver a regra</Link>
								</Button>
							)}
						</div>
					</li>
				);
			})}
		</ul>
	);
}
