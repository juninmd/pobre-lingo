import { useState } from "react";
import { useGamification } from "@/contexts/GamificationContext";
import { usePersistentState } from "@/hooks/usePersistentState";
import { triggerConfetti } from "@/lib/confetti";
import type { DictionaryEntry } from "@/lib/dictionaryData";
import { tts } from "@/lib/tts";
import {
	DICTATION_ROUND_SIZE,
	dictationAccuracy,
	dictationEntries,
	EMPTY_DICTATION_BEST,
	isDictationBest,
	isDictationCorrect,
	nextDictationBest,
	sampleDictationRound,
} from "@/lib/wordDictation";
import { DictationPrompt } from "./DictationPrompt";
import { DictationSummary } from "./DictationSummary";

const XP_PER_HIT = 5;

export function WordDictation({ entries }: { entries: DictionaryEntry[] }) {
	const { addXp } = useGamification();
	const [best, setBest] = usePersistentState(
		"pobrelingo_dictation_best",
		EMPTY_DICTATION_BEST,
		isDictationBest,
	);
	const [round, setRound] = useState(() =>
		sampleDictationRound(
			dictationEntries(entries),
			Math.random,
			DICTATION_ROUND_SIZE,
		),
	);
	const [index, setIndex] = useState(0);
	const [answer, setAnswer] = useState("");
	const [checked, setChecked] = useState(false);
	const [results, setResults] = useState<boolean[]>([]);
	const [finished, setFinished] = useState(false);
	const [isNewBest, setIsNewBest] = useState(false);

	const current = round[index];
	if (!current) return null;

	const hits = results.filter(Boolean).length;
	const lastCorrect = results.at(-1) ?? false;
	const accuracy = dictationAccuracy(hits, round.length);
	const progress = ((index + (checked ? 1 : 0)) / round.length) * 100;

	const restart = () => {
		setRound(
			sampleDictationRound(
				dictationEntries(entries),
				Math.random,
				DICTATION_ROUND_SIZE,
			),
		);
		setIndex(0);
		setAnswer("");
		setChecked(false);
		setResults([]);
		setFinished(false);
		setIsNewBest(false);
	};

	const check = () => {
		if (checked || !answer.trim()) return;
		setResults((prev) => [...prev, isDictationCorrect(answer, current.word)]);
		setChecked(true);
	};

	const next = () => {
		if (index >= round.length - 1) {
			const roundAccuracy = dictationAccuracy(hits, round.length);
			const xp = hits * XP_PER_HIT;
			const improved =
				hits > 0 &&
				(best.total === 0 ||
					roundAccuracy > best.accuracy ||
					(roundAccuracy === best.accuracy && round.length > best.total));
			setBest(nextDictationBest(best, roundAccuracy, round.length));
			setIsNewBest(improved);
			if (xp > 0) addXp(xp);
			if (hits === round.length) triggerConfetti();
			setFinished(true);
			return;
		}
		setIndex((value) => value + 1);
		setAnswer("");
		setChecked(false);
	};

	if (finished) {
		return (
			<DictationSummary
				hits={hits}
				total={round.length}
				accuracy={accuracy}
				xpEarned={hits * XP_PER_HIT}
				best={best}
				isNewBest={isNewBest}
				onRestart={restart}
			/>
		);
	}

	return (
		<DictationPrompt
			entry={current}
			index={index}
			total={round.length}
			hits={hits}
			best={best}
			answer={answer}
			checked={checked}
			correct={lastCorrect}
			progress={progress}
			onAnswerChange={setAnswer}
			onCheck={check}
			onNext={next}
			onRestart={restart}
			onListen={(rate) => tts.speak(current.word, "en-US", rate)}
		/>
	);
}
