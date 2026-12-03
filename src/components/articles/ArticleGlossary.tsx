import { BookmarkPlus, Check, Volume2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useSrs } from "@/hooks/useSrs";
import type { Article } from "@/lib/articles/types";
import { tts } from "@/lib/tts";

export function ArticleGlossary({ article }: { article: Article }) {
	const { addCard } = useSrs();
	const [saved, setSaved] = useState<string[]>([]);

	const save = (term: string, pt: string, example: string) => {
		addCard({
			id: `article-${article.id}-${term.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
			source: "vocabulary",
			front: term,
			back: pt,
			hint: example,
		});
		setSaved((items) => [...items, term]);
	};

	return (
		<Card>
			<CardHeader className="p-4 pb-2">
				<CardTitle className="text-sm">Glossário do artigo</CardTitle>
			</CardHeader>
			<CardContent className="grid gap-3 p-4 pt-0 sm:grid-cols-2">
				{article.glossary.map((item) => {
					const isSaved = saved.includes(item.term);
					return (
						<div key={item.term} className="rounded-lg border p-3">
							<div className="flex items-start justify-between gap-2">
								<div className="min-w-0">
									<p lang="en" className="text-sm font-semibold">
										{item.term}
									</p>
									<p className="text-xs text-muted-foreground">{item.pt}</p>
								</div>
								<button
									type="button"
									onClick={() => tts.speak(item.term)}
									className="rounded-md p-1 text-muted-foreground hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"
									aria-label={`Ouvir: ${item.term}`}
								>
									<Volume2 className="h-4 w-4" aria-hidden="true" />
								</button>
							</div>
							<p
								lang="en"
								className="mt-1 text-xs italic text-muted-foreground"
							>
								{item.example}
							</p>
							<Button
								size="sm"
								variant={isSaved ? "secondary" : "ghost"}
								disabled={isSaved}
								className="mt-1 h-auto gap-1 px-0"
								onClick={() => save(item.term, item.pt, item.example)}
							>
								{isSaved ? (
									<Check className="h-3.5 w-3.5" aria-hidden="true" />
								) : (
									<BookmarkPlus className="h-3.5 w-3.5" aria-hidden="true" />
								)}
								{isSaved ? "No caderno" : "Salvar no caderno"}
							</Button>
						</div>
					);
				})}
			</CardContent>
		</Card>
	);
}
