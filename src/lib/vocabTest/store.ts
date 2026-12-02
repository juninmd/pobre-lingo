import { getLocalStorageItem, setLocalStorageItem } from "@/lib/localStorage";
import { isRecord } from "@/lib/storageGuards";
import type { VocabEstimate } from "./estimate";

const KEY = "pobrelingo_vocab_estimate";

export type SavedVocabEstimate = VocabEstimate & {
	date: string;
	questions: number;
	correct: number;
};

const isNumber = (value: unknown): value is number =>
	typeof value === "number" && Number.isFinite(value);

const isBand = (value: unknown): boolean =>
	isRecord(value) &&
	isNumber(value.band) &&
	isNumber(value.sample) &&
	isNumber(value.known) &&
	isNumber(value.rate) &&
	isNumber(value.estimate) &&
	isNumber(value.low) &&
	isNumber(value.high);

const isSaved = (value: unknown): value is SavedVocabEstimate =>
	isRecord(value) &&
	isNumber(value.estimate) &&
	isNumber(value.low) &&
	isNumber(value.high) &&
	typeof value.level === "string" &&
	typeof value.date === "string" &&
	isNumber(value.questions) &&
	isNumber(value.correct) &&
	Array.isArray(value.perBand) &&
	value.perBand.every(isBand);

export function loadVocabEstimate(): SavedVocabEstimate | null {
	const value = getLocalStorageItem<unknown>(KEY, null);
	return isSaved(value) ? value : null;
}

export function saveVocabEstimate(estimate: SavedVocabEstimate): void {
	setLocalStorageItem(KEY, estimate);
}
