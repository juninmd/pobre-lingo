import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { DictionaryEntry } from "./dictionaryData";
import {
	buildNotebookCsv,
	csvField,
	downloadNotebookCsv,
	notebookCsvFilename,
} from "./notebookExport";

const entry: DictionaryEntry = {
	id: "dict1",
	word: "hello",
	phonetic_transcription_en: "/həˈloʊ/",
	meaning_en: "A greeting or salutation.",
	translation_pt: "olá",
	example_sentence_en: "She said hello.",
};

describe("csvField", () => {
	it("deixa texto simples sem aspas", () => {
		expect(csvField("olá")).toBe("olá");
	});

	it("coloca aspas em vírgula, aspas e quebra de linha", () => {
		expect(csvField("one, two")).toBe('"one, two"');
		expect(csvField('say "hi"')).toBe('"say ""hi"""');
		expect(csvField("line 1\nline 2")).toBe('"line 1\nline 2"');
	});
});

describe("buildNotebookCsv", () => {
	it("monta cabeçalho e uma linha por palavra", () => {
		const csv = buildNotebookCsv([entry]);
		const lines = csv.split("\r\n");
		expect(lines).toHaveLength(2);
		expect(lines[0]).toBe("Front,Back,Phonetic,Meaning,Example,Tags");
		expect(lines[1]).toBe(
			"hello,olá,/həˈloʊ/,A greeting or salutation.,She said hello.,pobrelingo caderninho",
		);
	});

	it("deixa campos opcionais vazios e escapa conteúdo especial", () => {
		const csv = buildNotebookCsv([
			{
				id: "x",
				word: "ice cream",
				translation_pt: "sorvete",
				meaning_en: 'Frozen dessert, "cold" and sweet.',
			},
		]);
		expect(csv).toContain(
			'ice cream,sorvete,,"Frozen dessert, ""cold"" and sweet.",,pobrelingo caderninho',
		);
	});

	it("sem palavras mantém só o cabeçalho", () => {
		expect(buildNotebookCsv([])).toBe(
			"Front,Back,Phonetic,Meaning,Example,Tags",
		);
	});
});

describe("downloadNotebookCsv", () => {
	beforeEach(() => {
		URL.createObjectURL = vi.fn(() => "blob:caderninho");
		URL.revokeObjectURL = vi.fn();
		vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
	});
	afterEach(() => vi.restoreAllMocks());

	it("nomeia o arquivo com a data local", () => {
		expect(notebookCsvFilename(new Date(2026, 11, 24, 18))).toBe(
			"pobrelingo-caderninho-2026-12-24.csv",
		);
	});

	it("baixa CSV e revoga a URL", () => {
		expect(downloadNotebookCsv([entry], new Date(2026, 11, 24))).toBe(true);
		expect(URL.createObjectURL).toHaveBeenCalledTimes(1);
		const blob = vi.mocked(URL.createObjectURL).mock.calls[0]?.[0];
		expect(blob).toBeInstanceOf(Blob);
		expect(blob instanceof Blob ? blob.type : "").toBe(
			"text/csv;charset=utf-8",
		);
		expect(HTMLAnchorElement.prototype.click).toHaveBeenCalledTimes(1);
		expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:caderninho");
	});

	it("não gera arquivo quando o caderninho está vazio", () => {
		expect(downloadNotebookCsv([])).toBe(false);
		expect(URL.createObjectURL).not.toHaveBeenCalled();
		expect(HTMLAnchorElement.prototype.click).not.toHaveBeenCalled();
	});
});
