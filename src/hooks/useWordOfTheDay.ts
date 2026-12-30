import { useEffect, useState } from "react";
import type { CEFRLevel } from "@/lib/cefr";
import type { CoreWord } from "@/lib/coreVocabularyTypes";
import { localDayNumber } from "@/lib/localDay";

/**
 * Palavra do dia para o nível. O vocabulário (~450 kB) é importado sob
 * demanda: o painel pinta antes e o cartão se completa quando o chunk chega.
 * `undefined` = carregando; `null` = nível sem palavras.
 */
export function useWordOfTheDay(level: CEFRLevel): CoreWord | null | undefined {
	const [word, setWord] = useState<CoreWord | null | undefined>(undefined);

	useEffect(() => {
		let active = true;
		const load = () => {
			import("@/lib/coreVocabulary")
				.then(({ getWordsByLevel }) => {
					if (!active) return;
					const words = getWordsByLevel(level);
					setWord(words[localDayNumber() % words.length] ?? null);
				})
				.catch(() => {
					if (active) setWord(null);
				});
		};
		if ("requestIdleCallback" in window) {
			const id = window.requestIdleCallback(load, { timeout: 1500 });
			return () => {
				active = false;
				window.cancelIdleCallback(id);
			};
		}
		const timer = setTimeout(load, 250);
		return () => {
			active = false;
			clearTimeout(timer);
		};
	}, [level]);

	return word;
}
