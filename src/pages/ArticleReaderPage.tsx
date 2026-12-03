import { Newspaper } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { ArticleReader } from "@/components/articles/ArticleReader";
import { PageContainer } from "@/components/common/PageContainer";
import { PageHeader } from "@/components/common/PageHeader";
import { SEO } from "@/components/common/SEO";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getArticle } from "@/lib/articles";

export default function ArticleReaderPage() {
	const { articleId } = useParams();
	const article = getArticle(articleId);

	if (!article) {
		return (
			<PageContainer className="mx-auto max-w-2xl">
				<Card>
					<CardContent className="space-y-3 p-6">
						<h1 className="text-lg font-bold">Artigo não encontrado</h1>
						<p className="text-sm text-muted-foreground">
							O link pode estar desatualizado. Veja os artigos disponíveis.
						</p>
						<Button asChild>
							<Link to="/articles">Ver artigos</Link>
						</Button>
					</CardContent>
				</Card>
			</PageContainer>
		);
	}

	return (
		<PageContainer className="mx-auto max-w-3xl space-y-5">
			<SEO title={article.title} description={article.summaryPt} />
			<PageHeader
				title={article.title}
				description={article.summaryPt}
				icon={Newspaper}
				iconClassName="text-brand-aqua"
				backLink="/articles"
				backLabel="Artigos"
				cefrLevel={article.level}
			/>
			<ArticleReader key={article.id} article={article} />
		</PageContainer>
	);
}
