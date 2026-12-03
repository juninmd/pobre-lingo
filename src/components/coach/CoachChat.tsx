import { Loader2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { CoachChatHeader } from "@/components/coach/CoachChatHeader";
import { CoachComposer } from "@/components/coach/CoachComposer";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { CoachMode, CoachPhase } from "@/hooks/useCoachSession";
import type { CoachScenario, CoachTurn } from "@/lib/coach/types";

type CoachChatProps = {
	scenario: CoachScenario;
	turns: CoachTurn[];
	phase: CoachPhase;
	mode: CoachMode;
	error: string | null;
	answered: number;
	limit: number;
	startedAtMs: number;
	loading: boolean;
	progress: number;
	aiLabel: string | null;
	onSend: (text: string) => void;
	onFinish: () => void;
};

export function CoachChat({
	scenario,
	turns,
	phase,
	mode,
	error,
	answered,
	limit,
	startedAtMs,
	loading,
	progress,
	aiLabel,
	onSend,
	onFinish,
}: CoachChatProps) {
	const [now, setNow] = useState(() => Date.now());
	const endRef = useRef<HTMLDivElement | null>(null);
	const finished = phase === "finished";

	useEffect(() => {
		const timer = setInterval(() => setNow(Date.now()), 1000);
		return () => clearInterval(timer);
	}, []);

	useEffect(() => {
		if (turns.length <= 1) return;
		endRef.current?.scrollIntoView({ block: "nearest" });
	}, [turns]);

	return (
		<Card className="glass-card flex min-h-[26rem] flex-col">
			<CoachChatHeader
				scenario={scenario}
				answered={answered}
				limit={limit}
				phase={phase}
				mode={mode}
				startedAtMs={startedAtMs}
				now={now}
				loading={loading}
				aiLabel={aiLabel}
				onFinish={onFinish}
			/>
			<Progress
				value={Math.min(answered, limit)}
				max={limit}
				aria-label="Progresso da aula"
				className="h-1.5"
			/>

			<CardContent className="max-h-[55vh] flex-1 space-y-3 overflow-y-auto p-3 sm:p-4">
				<div role="log" aria-live="polite" aria-label="Conversa da aula">
					{turns.map((turn, index) => (
						<div
							// biome-ignore lint/suspicious/noArrayIndexKey: as falas só crescem nesta ordem
							key={index}
							className={`mb-3 flex ${
								turn.role === "user" ? "justify-end" : "justify-start"
							}`}
						>
							<p
								lang="en"
								className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
									turn.role === "user"
										? "rounded-br-sm bg-primary text-primary-foreground"
										: "rounded-bl-sm bg-muted"
								}`}
							>
								{turn.content}
							</p>
						</div>
					))}
					{phase === "thinking" && !loading && (
						<p className="flex items-center gap-2 text-sm text-muted-foreground">
							<Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />O
							tutor está respondendo…
						</p>
					)}
					{loading && (
						<div
							role="status"
							className="space-y-1 text-sm text-muted-foreground"
						>
							<p className="flex items-center gap-2">
								<Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
								Baixando o modelo local (só na primeira vez)…{" "}
								{Math.round(progress * 100)}%
							</p>
							<Progress
								value={Math.round(progress * 100)}
								aria-label="Download da IA local"
								className="h-1.5"
							/>
						</div>
					)}
					<div ref={endRef} />
				</div>
				{error && (
					<p
						role="status"
						className="text-xs text-amber-600 dark:text-amber-400"
					>
						{error}
					</p>
				)}
				{finished && (
					<p className="rounded-lg bg-primary/10 p-3 text-sm">
						Aula encerrada. Abra o relatório para ver suas notas, correções e
						próximos passos.
					</p>
				)}
			</CardContent>

			<CoachComposer phase={phase} onSend={onSend} />
		</Card>
	);
}
