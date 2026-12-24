import type { DictionaryEntry } from "./dictionaryData";
import { localDay } from "./localDay";

const CSV_HEADER = [
	"Front",
	"Back",
	"Phonetic",
	"Meaning",
	"Example",
	"Tags",
] as const;

const NOTEBOOK_TAG = "pobrelingo caderninho";

/** Campo RFC 4180: aspas quando tem vírgula, aspas ou quebra de linha. */
export function csvField(value: string): string {
	if (/[",\r\n]/.test(value)) {
		return `"${value.replace(/"/g, '""')}"`;
	}
	return value;
}

/** CSV pronto para importar no Anki (Front/Back + campos extras). */
export function buildNotebookCsv(entries: DictionaryEntry[]): string {
	const rows = entries.map((entry) => [
		entry.word,
		entry.translation_pt,
		entry.phonetic_transcription_en ?? "",
		entry.meaning_en,
		entry.example_sentence_en ?? "",
		NOTEBOOK_TAG,
	]);
	return [CSV_HEADER, ...rows]
		.map((row) => row.map(csvField).join(","))
		.join("\r\n");
}

export function notebookCsvFilename(now: Date = new Date()): string {
	return `pobrelingo-caderninho-${localDay(now)}.csv`;
}

/** Baixa o caderninho em CSV; sem palavras salvas não gera arquivo vazio. */
export function downloadNotebookCsv(
	entries: DictionaryEntry[],
	now: Date = new Date(),
): boolean {
	if (entries.length === 0) return false;
	const blob = new Blob([buildNotebookCsv(entries)], {
		type: "text/csv;charset=utf-8",
	});
	const url = URL.createObjectURL(blob);
	const link = document.createElement("a");
	link.href = url;
	link.download = notebookCsvFilename(now);
	link.click();
	URL.revokeObjectURL(url);
	return true;
}
