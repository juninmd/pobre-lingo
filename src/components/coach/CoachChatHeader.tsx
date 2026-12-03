import { Bot, CheckCircle2, Clock3, Square } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { CoachMode, CoachPhase } from "@/hooks/useCoachSession";
import type { CoachScenario } from "@/lib/coach/types";

const formatTime = (ms: number) => {
	const total = Math.floor(ms / 1000);
	return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(
		total % 60,
	).padStart(2, "0")}`;
};

type CoachChatHeaderProps = {
	scenario: CoachScenario;
	answered: number;
	limit: number;
	phase: CoachPhase;
	mode: CoachMode;
	startedAtMs: number;
	now: number;
	loading: boolean;
	aiLabel: string | null;
	onFinish: () => void;
};

export function CoachChatHeader({
	scenario,
	answered,
	limit,
	phase,
	mode,
	startedAtMs,
	now,
	loading,
	aiLabel,
	onFinish,
}: CoachChatHeaderProps) {
	const finished = phase === "finished";
	return (
		<div className="flex flex-wrap items-center justify-between gap-2 border-b p-3 sm:p-4">
			<div className="flex min-w-0 items-center gap-2">
				<span className="grid h-9 w-9 place-items-center rounded-full bg-primary/15 text-primary">
					<Bot className="h-5 w-5" aria-hidden="true" />
				</span>
				<div className="min-w-0">
					<p className="truncate font-bold leading-tight">{scenario.titlePt}</p>
					<p className="flex items-center gap-2 text-xs text-muted-foreground">
						<Clock3 className="h-3 w-3" aria-hidden="true" />
						{formatTime(Math.max(0, now - startedAtMs))}
						<span aria-hidden="true">·</span>
						{answered === 0
							? "Pronto para começar"
							: loading
								? "Preparando IA local…"
								: mode === "ai"
									? (aiLabel ?? "IA local")
									: "Modo roteiro (sem IA)"}
					</p>
				</div>
			</div>
			<div className="flex items-center gap-2">
				<Badge variant="secondary">
					{Math.min(answered, limit)}/{limit} respostas
				</Badge>
				<Button
					size="sm"
					variant={finished ? "default" : "outline"}
					onClick={onFinish}
				>
					{finished ? (
						<CheckCircle2 className="h-4 w-4" aria-hidden="true" />
					) : (
						<Square className="h-3.5 w-3.5" aria-hidden="true" />
					)}
					Ver relatório
				</Button>
			</div>
		</div>
	);
}
