import { Send } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { CoachPhase } from "@/hooks/useCoachSession";

type CoachComposerProps = {
	phase: CoachPhase;
	onSend: (text: string) => void;
};

export function CoachComposer({ phase, onSend }: CoachComposerProps) {
	const [draft, setDraft] = useState("");
	const finished = phase === "finished";
	const busy = phase !== "ready";

	const submit = () => {
		if (!draft.trim() || busy) return;
		onSend(draft);
		setDraft("");
	};

	return (
		<div className="border-t p-3 sm:p-4">
			<label htmlFor="coach-answer" className="sr-only">
				Sua resposta em inglês
			</label>
			<div className="flex items-end gap-2 pe-16 sm:pe-0">
				<textarea
					id="coach-answer"
					value={draft}
					onChange={(event) => setDraft(event.target.value)}
					onKeyDown={(event) => {
						if (event.key === "Enter" && !event.shiftKey) {
							event.preventDefault();
							submit();
						}
					}}
					rows={2}
					disabled={busy}
					placeholder={
						finished
							? "Aula encerrada"
							: busy
								? "Aguardando o tutor responder…"
								: "Responda em inglês. Enter envia."
					}
					className="min-h-[3rem] w-full resize-none rounded-xl border bg-background px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-60"
				/>
				<Button
					onClick={submit}
					disabled={busy || !draft.trim()}
					aria-label="Enviar resposta"
				>
					<Send className="h-4 w-4" aria-hidden="true" />
				</Button>
			</div>
		</div>
	);
}
