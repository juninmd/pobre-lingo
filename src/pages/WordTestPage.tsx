import { Gauge, ListChecks } from "lucide-react";
import { useRef, useState } from "react";
import { PageContainer } from "@/components/common/PageContainer";
import { PageHeader } from "@/components/common/PageHeader";
import { SEO } from "@/components/common/SEO";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { WordQuestionCard } from "@/components/vocabTest/WordQuestionCard";
import {
	type TestAnswer,
	WordTestResult,
} from "@/components/vocabTest/WordTestResult";
import { useGamification } from "@/contexts/GamificationContext";
import {
	estimateVocabulary,
	type VocabEstimate,
} from "@/lib/vocabTest/estimate";
import {
	buildQuestions,
	WORDS_PER_BAND,
	type WordQuestion,
} from "@/lib/vocabTest/sampler";
import { loadVocabEstimate, saveVocabEstimate } from "@/lib/vocabTest/store";

const randomSeed = () => Math.floor(Math.random() * 2 ** 31);
const XP_PER_TEST = 25;

export default function WordTestPage() {
	const [questions, setQuestions] = useState<WordQuestion[] | null>(null);
	const [answers, setAnswers] = useState<TestAnswer[]>([]);
	const [index, setIndex] = useState(0);
	const [estimate, setEstimate] = useState<VocabEstimate | null>(null);
	const [saved] = useState(() => loadVocabEstimate());
	const { addXp } = useGamification();
	const rewarded = useRef(false);

	const start = (seed = randomSeed()) => {
		rewarded.current = false;
		setQuestions(buildQuestions(seed));
		setAnswers([]);
		setIndex(0);
		setEstimate(null);
	};

	const answer = (correct: boolean) => {
		if (!questions) return;
		const all = [...answers, { question: questions[index], correct }];
		setAnswers(all);
		if (index + 1 < questions.length) {
			setIndex(index + 1);
			return;
		}
		const result = estimateVocabulary(
			all.map((item) => ({
				band: item.question.word.band,
				correct: item.correct,
			})),
		);
		setEstimate(result);
		saveVocabEstimate({
			...result,
			date: new Date().toISOString(),
			questions: all.length,
			correct: all.filter((item) => item.correct).length,
		});
		if (!rewarded.current) {
			rewarded.current = true;
			addXp(XP_PER_TEST);
		}
	};

	return (
		<PageContainer className="mx-auto max-w-2xl space-y-5">
			<SEO
				title="Teste de vocabulário"
				description="Estime quantas palavras de inglês você reconhece, por faixa de frequência, em cinco minutos."
			/>
			<PageHeader
				title="Quanto vocabulário você tem?"
				description="Um teste rápido por faixas de frequência (1k a 5k) estima quantas palavras você reconhece — e mostra onde apertar."
				icon={Gauge}
				iconClassName="text-brand-aqua"
			/>

			{estimate ? (
				<WordTestResult
					estimate={estimate}
					answers={answers}
					xp={XP_PER_TEST}
					onRetry={() => start()}
				/>
			) : questions ? (
				<WordQuestionCard
					key={index}
					question={questions[index]}
					index={index}
					total={questions.length}
					onAnswer={answer}
				/>
			) : saved ? (
				<div className="space-y-3">
					<p className="text-xs text-muted-foreground">
						Último teste em {new Date(saved.date).toLocaleDateString("pt-BR")}.
						Refaça quando quiser comparar.
					</p>
					<WordTestResult estimate={saved} onRetry={() => start()} />
				</div>
			) : (
				<Card className="glass-card">
					<CardContent className="space-y-4 p-4 sm:p-6">
						<h2 className="flex items-center gap-2 text-lg font-bold">
							<ListChecks className="h-5 w-5 text-primary" aria-hidden="true" />
							{5 * WORDS_PER_BAND} palavras, cerca de 4 minutos
						</h2>
						<ul className="list-disc space-y-1 ps-5 text-sm text-muted-foreground">
							<li>Cada palavra vem com 4 significados; só um está certo.</li>
							<li>
								Não chute por eliminação: "não sei" também é resposta útil.
							</li>
							<li>
								A estimativa usa amostras por faixa (1k a 5k) e mostra o
								intervalo de confiança.
							</li>
							<li>
								O resultado não é um exame: serve para acompanhar evolução.
							</li>
						</ul>
						<Button onClick={() => start()} className="w-full sm:w-auto">
							Começar o teste
						</Button>
					</CardContent>
				</Card>
			)}
		</PageContainer>
	);
}
