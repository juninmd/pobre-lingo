import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { DictionaryEntry } from "@/lib/dictionaryData";
import { ExportNotebookButton } from "./ExportNotebookButton";

const { downloadNotebookCsv } = vi.hoisted(() => ({
	downloadNotebookCsv: vi.fn(() => true),
}));

vi.mock("@/lib/notebookExport", () => ({ downloadNotebookCsv }));

const entry: DictionaryEntry = {
	id: "dict1",
	word: "hello",
	translation_pt: "olá",
	meaning_en: "A greeting.",
};

describe("ExportNotebookButton", () => {
	it("exporta as palavras salvas e confirma na tela", () => {
		render(<ExportNotebookButton entries={[entry]} />);
		fireEvent.click(
			screen.getByRole("button", { name: "Exportar CSV para Anki" }),
		);
		expect(downloadNotebookCsv).toHaveBeenCalledWith([entry]);
		expect(screen.getByRole("status")).toHaveTextContent(
			"CSV com 1 palavra baixado",
		);
	});

	it("usa plural para mais de uma palavra", () => {
		render(
			<ExportNotebookButton entries={[entry, { ...entry, id: "dict2" }]} />,
		);
		fireEvent.click(
			screen.getByRole("button", { name: "Exportar CSV para Anki" }),
		);
		expect(screen.getByRole("status")).toHaveTextContent(
			"CSV com 2 palavras baixado",
		);
	});
});
