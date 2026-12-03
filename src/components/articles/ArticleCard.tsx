import { ArrowRight, CheckCircle2, Clock } from "lucide-react";
import { Link } from "react-router-dom";
import { CefrBadge } from "@/components/common/CefrBadge";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { articleWordCount } from "@/lib/articles";
import type { ArticleResult } from "@/lib/articles/progress";
import type { Article } from "@/lib/articles/types";

type ArticleCardProps = {
	article: Article;
	result: ArticleResult | null;
};

export function ArticleCard({ article, result }: ArticleCardProps) {
	return (
		<Card className="glass-card h-full transition-all hover:-translate-y-0.5">
			<CardContent className="flex h-full flex-col gap-3 p-4">
				<div className="flex items-start justify-between gap-2">
					<div className="min-w-0">
						<h3 className="font-bold leading-tight">{article.title}</h3>
						<p className="text-xs text-muted-foreground">{article.titlePt}</p>
					</div>
					<CefrBadge level={article.level} showDescriptionOnHover={false} />
				</div>
				<div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
					<Badge variant="secondary">{article.topic}</Badge>
					<span className="inline-flex items-center gap-1">
						<Clock className="h-3 w-3" aria-hidden="true" />
						{article.minutes} min
					</span>
					<span>{articleWordCount(article)} palavras</span>
					{result && (
						<span className="inline-flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400">
							<CheckCircle2 className="h-3 w-3" aria-hidden="true" />
							{result.score}/{result.total}
						</span>
					)}
				</div>
				<p className="text-sm text-muted-foreground">{article.summaryPt}</p>
				<Link
					to={`/articles/${article.id}`}
					className="mt-auto inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-primary"
				>
					{result ? "Ler de novo" : "Ler artigo"}
					<ArrowRight className="h-4 w-4" aria-hidden="true" />
				</Link>
			</CardContent>
		</Card>
	);
}
