import { Languages, Sparkles, Volume2 } from "lucide-react";
import { useRef, useState } from "react";
import { ArticleGlossary } from "@/components/articles/ArticleGlossary";
import { ArticleQuiz } from "@/components/articles/ArticleQuiz";
import { ArticleResultCard } from "@/components/articles/ArticleResultCard";
import { CefrBadge } from "@/components/common/CefrBadge";
import { LibraryParagraph } from "@/components/library/LibraryParagraph";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useGamification } from "@/contexts/GamificationContext";
import { useWordKnowledge } from "@/hooks/useWordKnowledge";
import { articleWordCount } from "@/lib/articles";
import { getArticleResult, saveArticleResult } from "@/lib/articles/progress";
import type { Article } from "@/lib/articles/types";
import { tts } from "@/lib/tts";

const XP_FIRST = 20;
const XP_REPEAT = 5;

type ArticleReaderProps = { article: Article };

export function ArticleReader({ article }: ArticleReaderProps) {
	const { isKnown, toggleKnown } = useWordKnowledge();
	const { addXp } = useGamification();
	const [showPt, setShowPt] = useState(false);
	const [result, setResult] = useState<{
		score: number;
		total: number;
		xp: number;
	} | null>(null);
	const previous = getArticleResult(article.id);
	const rewarded = useRef(false);

	const finish = (score: number, total: number) => {
		const first = !getArticleResult(article.id);
		saveArticleResult(article.id, score, total);
		const xp = first ? XP_FIRST : XP_REPEAT;
		if (!rewarded.current) {
			rewarded.current = true;
			addXp(xp);
		}
		setResult({ score, total, xp });
	};

	return (
		<div className="space-y-4">
			<Card className="glass-card">
				<CardContent className="space-y-4 p-4 sm:p-5">
					<div className="flex flex-wrap items-center gap-2">
						<CefrBadge level={article.level} />
						<Badge variant="secondary">{article.topic}</Badge>
						<span className="text-xs text-muted-foreground">
							{article.minutes} min · {articleWordCount(article)} palavras
						</span>
						{previous && (
							<span className="ms-auto text-xs text-muted-foreground">
								melhor: {previous.score}/{previous.total}
							</span>
						)}
					</div>

					<div className="flex flex-wrap items-center justify-between gap-2">
						<Button
							size="sm"
							variant={showPt ? "default" : "outline"}
							aria-pressed={showPt}
							className="gap-1.5"
							onClick={() => setShowPt((value) => !value)}
						>
							<Languages className="h-3.5 w-3.5" aria-hidden="true" />
							{showPt ? "Ocultar tradução" : "Mostrar tradução"}
						</Button>
						<Button
							size="sm"
							variant="ghost"
							className="gap-1.5"
							onClick={() =>
								tts.speak(article.paragraphs.map((item) => item.en).join(" "))
							}
						>
							<Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
							Ouvir artigo
						</Button>
					</div>

					<div className="space-y-4" lang="en">
						{article.paragraphs.map((paragraph) => (
							<div key={paragraph.en} className="space-y-1">
								<LibraryParagraph
									text={paragraph.en}
									isKnown={isKnown}
									onToggleKnown={toggleKnown}
								/>
								{showPt && (
									<p
										lang="pt-BR"
										className="border-s-2 border-primary/30 ps-3 text-sm text-muted-foreground"
									>
										{paragraph.pt}
									</p>
								)}
							</div>
						))}
					</div>
				</CardContent>
			</Card>

			<Card>
				<CardContent className="flex items-start gap-2 p-4 text-sm">
					<Sparkles
						className="mt-0.5 h-4 w-4 shrink-0 text-primary"
						aria-hidden="true"
					/>
					<div>
						<p className="font-semibold">Como estudar este artigo</p>
						<p className="text-muted-foreground">{article.studyTipPt}</p>
					</div>
				</CardContent>
			</Card>

			<ArticleGlossary article={article} />

			{result ? (
				<ArticleResultCard
					article={article}
					score={result.score}
					total={result.total}
					xp={result.xp}
				/>
			) : (
				<section className="space-y-2">
					<h2 className="text-base font-bold">Entendeu o texto?</h2>
					<ArticleQuiz article={article} onFinish={finish} />
				</section>
			)}
		</div>
	);
}
