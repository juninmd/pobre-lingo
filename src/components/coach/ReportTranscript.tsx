import type { CoachSession } from "@/lib/coach/types";

export function ReportTranscript({ session }: { session: CoachSession }) {
	return (
		<details className="rounded-xl border p-3">
			<summary className="cursor-pointer text-sm font-semibold focus-visible:outline-2 focus-visible:outline-primary">
				Transcrição da aula ({session.turns.length} falas)
			</summary>
			<div className="mt-3 space-y-2">
				{session.turns.map((turn, index) => (
					// biome-ignore lint/suspicious/noArrayIndexKey: transcrição é somente leitura
					<div key={index} className="text-sm">
						<span className="me-2 text-xs font-semibold text-muted-foreground">
							{turn.role === "user" ? "Você" : "Tutor"}
						</span>
						<span lang="en">{turn.content}</span>
					</div>
				))}
			</div>
		</details>
	);
}
