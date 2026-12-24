import { Check, Download } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { DictionaryEntry } from "@/lib/dictionaryData";
import { downloadNotebookCsv } from "@/lib/notebookExport";

interface ExportNotebookButtonProps {
	entries: DictionaryEntry[];
}

/** Leva o caderninho para o Anki sem depender de conta ou nuvem. */
export function ExportNotebookButton({ entries }: ExportNotebookButtonProps) {
	const [exported, setExported] = useState(false);

	return (
		<div className="flex flex-wrap items-center gap-3">
			<Button
				variant="outline"
				className="gap-2"
				onClick={() => setExported(downloadNotebookCsv(entries))}
			>
				<Download className="h-4 w-4" aria-hidden="true" />
				Exportar CSV para Anki
			</Button>
			{exported && (
				<p role="status" className="text-sm text-muted-foreground">
					<Check
						className="mr-1 inline h-4 w-4 text-emerald-600"
						aria-hidden="true"
					/>
					CSV com {entries.length}{" "}
					{entries.length === 1 ? "palavra" : "palavras"} baixado. No Anki, use
					Arquivo → Importar.
				</p>
			)}
		</div>
	);
}
