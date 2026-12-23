import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { PageContainer } from "@/components/common/PageContainer";
import { DuelIntro } from "@/components/duel/DuelIntro";
import { DuelQuestionCard } from "@/components/duel/DuelQuestionCard";
import { DuelResult } from "@/components/duel/DuelResult";
import { useGamification } from "@/contexts/GamificationContext";
import { useActivityLog } from "@/hooks/useActivityLog";
import { usePersistentState } from "@/hooks/usePersistentState";
import { fireConfetti } from "@/lib/confetti";
import { dictionaryEntries } from "@/lib/dictionaryData";
import {
	challengePath,
	cleanName,
	duelOutcome,
	duelXp,
	readChallenge,
} from "@/lib/duel/duelLink";
import { buildDuel, newDuelSeed } from "@/lib/duel/duelQuiz";
import { duelShareUrl } from "@/lib/duel/duelShareUrl";

const NEXT_QUESTION_MS = 900;

/** Desafio com amigo: 10 perguntas sorteadas por uma semente que vai no link, placar comparado no fim. */
export default function DuelPage() {
	const [params, setParams] = useSearchParams();
	const challenge = useMemo(() => readChallenge(params), [params]);
	const [seed, setSeed] = useState(() => challenge?.seed ?? newDuelSeed());
	const questions = useMemo(() => buildDuel(seed, dictionaryEntries), [seed]);
	const [name, setName] = usePersistentState("pobrelingo_duel_name", "");
	const [phase, setPhase] = useState<"intro" | "play" | "done">("intro");
	const [index, setIndex] = useState(0);
	const [score, setScore] = useState(0);
	const [picked, setPicked] = useState<string | null>(null);
	const { logActivity } = useActivityLog();
	const { addXp } = useGamification();

	const pick = (option: string) => {
		const question = questions[index];
		if (!question || picked !== null) return;
		setPicked(option);
		const right = option === question.answer;
		const total = score + (right ? 1 : 0);
		setScore(total);
		setTimeout(() => {
			setPicked(null);
			if (index + 1 < questions.length) return setIndex(index + 1);
			setPhase("done");
			logActivity();
			const outcome = duelOutcome(total, challenge?.score ?? null);
			addXp(duelXp(total, outcome));
			if (outcome !== "lose") fireConfetti();
		}, NEXT_QUESTION_MS);
	};

	const restart = () => {
		setParams({});
		setSeed(newDuelSeed());
		setIndex(0);
		setScore(0);
		setPhase("intro");
	};

	const myName = cleanName(name);
	const question = questions[index];
	return (
		<PageContainer className="mx-auto max-w-xl space-y-6 p-4">
			<h1 className="text-2xl font-bold">Desafio com amigo</h1>
			{phase === "intro" && (
				<DuelIntro
					challenge={challenge}
					name={name}
					onName={setName}
					onStart={() => setPhase("play")}
				/>
			)}
			{phase === "play" && question && (
				<DuelQuestionCard
					index={index}
					question={question}
					picked={picked}
					onPick={pick}
				/>
			)}
			{phase === "done" && (
				<DuelResult
					score={score}
					outcome={duelOutcome(score, challenge?.score ?? null)}
					xp={duelXp(score, duelOutcome(score, challenge?.score ?? null))}
					rival={challenge}
					myName={myName}
					shareUrl={duelShareUrl(challengePath({ seed, name: myName, score }))}
					onNewDuel={restart}
				/>
			)}
		</PageContainer>
	);
}
