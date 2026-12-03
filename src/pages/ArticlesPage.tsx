import { BookOpenCheck, Newspaper } from "lucide-react";
import { useState } from "react";
import { ArticleCard } from "@/components/articles/ArticleCard";
import { PageContainer } from "@/components/common/PageContainer";
import { PageHeader } from "@/components/common/PageHeader";
import { SEO } from "@/components/common/SEO";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ARTICLE_LEVELS, ARTICLES } from "@/lib/articles";
import { loadArticleProgress } from "@/lib/articles/progress";

export default function ArticlesPage() {
	const [level, setLevel] = useState<string>("todos");
	const progress = loadArticleProgress();
	const list =
		level === "todos"
			? ARTICLES
			: ARTICLES.filter((article) => article.level === level);
	const read = Object.keys(progress).length;

	return (
		<PageContainer className="max-w-5xl mx-auto space-y-5">
			<SEO
				title="Artigos"
				description="Leia artigos de não ficção em inglês, com glossário, tradução e quiz de compreensão."
			/>
			<PageHeader
				title="Artigos"
				description="Não ficção em inglês para ler em 2 a 5 minutos, com glossário, tradução e quiz. Cada artigo treina leitura e compreensão de verdade."
				icon={Newspaper}
				iconClassName="text-brand-aqua"
			>
				<Badge variant="secondary" className="gap-1">
					<BookOpenCheck className="h-3 w-3" aria-hidden="true" />
					{read}/{ARTICLES.length} lidos
				</Badge>
			</PageHeader>

			<div className="flex flex-wrap gap-2">
				<Button
					size="sm"
					variant={level === "todos" ? "default" : "outline"}
					aria-pressed={level === "todos"}
					onClick={() => setLevel("todos")}
				>
					Todos
				</Button>
				{ARTICLE_LEVELS.map((item) => (
					<Button
						key={item}
						size="sm"
						variant={level === item ? "default" : "outline"}
						aria-pressed={level === item}
						onClick={() => setLevel(item)}
					>
						{item}
					</Button>
				))}
			</div>

			<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
				{list.map((article) => (
					<ArticleCard
						key={article.id}
						article={article}
						result={progress[article.id] ?? null}
					/>
				))}
			</div>
		</PageContainer>
	);
}
