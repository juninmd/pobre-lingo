import { CheckCircle2, XCircle } from "lucide-react";
import type { DictionaryEntry } from "@/lib/dictionaryData";
import { cn } from "@/lib/utils";

export function DictationFeedback({
	entry,
	correct,
}: {
	entry: DictionaryEntry;
	correct: boolean;
}) {
	return (
		<div
			role="status"
			aria-live="polite"
			className={cn(
				"rounded-xl border p-4 space-y-1",
				correct
					? "border-primary/40 bg-primary/5"
					: "border-destructive/40 bg-destructive/5",
			)}
		>
			<p
				className={cn(
					"flex items-center gap-2 text-sm font-semibold",
					correct ? "text-primary" : "text-destructive",
				)}
			>
				{correct ? (
					<CheckCircle2 className="h-4 w-4" aria-hidden="true" />
				) : (
					<XCircle className="h-4 w-4" aria-hidden="true" />
				)}
				{correct ? "Isso mesmo!" : `Quase! A grafia certa é "${entry.word}".`}
			</p>
			<p className="text-xs text-muted-foreground">
				Significado: {entry.translation_pt}
				{entry.phonetic_transcription_en
					? ` · ${entry.phonetic_transcription_en}`
					: ""}
			</p>
		</div>
	);
}
