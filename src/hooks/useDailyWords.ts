import { useEffect, useState } from "react";
import type { CEFRLevel } from "@/lib/cefr";
import { type HandsFreeWord, pickDailyWords } from "@/lib/handsFree";
import { localDayNumber } from "@/lib/localDay";

/**
 * Palavras do nível para hoje. O vocabulário (~450 kB) vem sob demanda, como
 * na palavra do dia. `undefined` = carregando; lista vazia = sem palavras.
 */
export function useDailyWords(level: CEFRLevel): HandsFreeWord[] | undefined {
	const [words, setWords] = useState<HandsFreeWord[] | undefined>(undefined);

	useEffect(() => {
		let active = true;
		setWords(undefined);
		import("@/lib/coreVocabulary")
			.then(({ getWordsByLevel }) => {
				if (active)
					setWords(pickDailyWords(getWordsByLevel(level), localDayNumber()));
			})
			.catch(() => {
				if (active) setWords([]);
			});
		return () => {
			active = false;
		};
	}, [level]);

	return words;
}
