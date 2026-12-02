import { BookmarkPlus, Check, Volume2 } from "lucide-react";
import { useState } from "react";
import { CefrBadge } from "@/components/common/CefrBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useSrs } from "@/hooks/useSrs";
import { type ContentItem, KIND_LABELS } from "@/lib/contentPacks/types";
import { tts } from "@/lib/tts";

const cardId = (item: ContentItem) => `content-${item.id}`;

export function ContentCard({ item }: { item: ContentItem }) {
	const { addCard } = useSrs();
	const [saved, setSaved] = useState(false);
	const target = item.body.en ?? item.title;

	const save = () => {
		addCard({
			id: cardId(item),
			source: "vocabulary",
			front: target,
			back: item.body.pt,
			hint: item.title,
		});
		setSaved(true);
	};

	return (
		<Card className="glass-card h-full">
			<CardContent className="flex h-full flex-col gap-2 p-4">
				<div className="flex items-start justify-between gap-2">
					<div className="flex flex-wrap items-center gap-2">
						<CefrBadge level={item.level} />
						<Badge variant="secondary">{KIND_LABELS[item.kind]}</Badge>
					</div>
					<button
						type="button"
						onClick={() => tts.speak(target)}
						className="rounded-md p-1 text-muted-foreground hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"
						aria-label={`Ouvir: ${target}`}
					>
						<Volume2 className="h-4 w-4" aria-hidden="true" />
					</button>
				</div>

				<h3 className="font-bold leading-tight">{item.title}</h3>
				<p className="text-sm text-muted-foreground">{item.body.pt}</p>
				<p lang="en" className="rounded-lg bg-muted/60 p-2 text-sm italic">
					{item.body.en ?? item.title}
				</p>
				{item.body.examples && item.body.examples.length > 0 && (
					<ul className="space-y-1 text-xs text-muted-foreground">
						{item.body.examples.slice(0, 3).map((example) => (
							<li key={example} lang="en">
								{example}
							</li>
						))}
					</ul>
				)}

				<Button
					size="sm"
					variant={saved ? "secondary" : "outline"}
					className="mt-auto gap-1.5 self-start"
					disabled={saved}
					onClick={save}
				>
					{saved ? (
						<Check className="h-3.5 w-3.5" aria-hidden="true" />
					) : (
						<BookmarkPlus className="h-3.5 w-3.5" aria-hidden="true" />
					)}
					{saved ? "No caderno" : "Salvar no caderno"}
				</Button>
			</CardContent>
		</Card>
	);
}
