import { ArrowRight, PartyPopper } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { nextArticle } from "@/lib/articles";
import type { Article } from "@/lib/articles/types";

type ArticleResultCardProps = {
	article: Article;
	score: number;
	total: number;
	xp: number;
};

export function ArticleResultCard({
	article,
	score,
	total,
	xp,
}: ArticleResultCardProps) {
	const next = nextArticle(article);
	const percent = Math.round((score / total) * 100);
	return (
		<Card className="border-emerald-500/40">
			<CardContent className="space-y-3 p-4 text-center sm:p-5">
				<PartyPopper
					className="mx-auto h-9 w-9 text-emerald-500"
					aria-hidden="true"
				/>
				<p className="text-lg font-bold">
					{score} de {total} ({percent}%)
				</p>
				<p className="text-sm text-muted-foreground">
					Leitura concluída · +{xp} XP na liga
				</p>
				<div className="flex flex-wrap justify-center gap-2">
					<Button asChild className="gap-1.5">
						<Link to={`/articles/${next.id}`}>
							Próximo artigo
							<ArrowRight className="h-4 w-4" aria-hidden="true" />
						</Link>
					</Button>
					<Button asChild variant="outline">
						<Link to="/articles">Voltar aos artigos</Link>
					</Button>
				</div>
			</CardContent>
		</Card>
	);
}
