import { useCallback } from "react";
import { usePersistentState } from "@/hooks/usePersistentState";
import { isStringArray } from "@/lib/storageGuards";

const NOTEBOOK_KEY = "pobrelingo_vocabulary_notebook";
const MAX_WORDS = 200;

export function useVocabularyNotebook() {
	const [savedWords, setSavedWords] = usePersistentState<string[]>(
		NOTEBOOK_KEY,
		[],
		isStringArray,
	);

	const saveWord = useCallback(
		(id: string) => {
			setSavedWords((prev) => {
				if (prev.includes(id)) return prev;
				// Over the cap, the oldest entries leave.
				return [...prev, id].slice(-MAX_WORDS);
			});
		},
		[setSavedWords],
	);

	const removeWord = useCallback(
		(id: string) => setSavedWords((prev) => prev.filter((w) => w !== id)),
		[setSavedWords],
	);

	const isWordSaved = useCallback(
		(id: string): boolean => savedWords.includes(id),
		[savedWords],
	);

	return { savedWords, saveWord, removeWord, isWordSaved };
}
