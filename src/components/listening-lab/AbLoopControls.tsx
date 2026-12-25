import { Flag, Repeat, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { type AbLoopState, describeAbLoop, isAbLoopActive } from "@/lib/abLoop";
import { cn } from "@/lib/utils";

type AbLoopControlsProps = {
	loop: AbLoopState;
	onMarkStart: () => void;
	onMarkEnd: () => void;
	onClear: () => void;
};

/** Marca início e fim de um trecho e mostra o loop ativo. */
export function AbLoopControls({
	loop,
	onMarkStart,
	onMarkEnd,
	onClear,
}: AbLoopControlsProps) {
	const active = isAbLoopActive(loop);
	const hasAny = loop.a !== null || loop.b !== null;

	return (
		<fieldset
			aria-label="Loop A–B"
			className={cn(
				"flex flex-wrap items-center gap-2 rounded-xl border p-2",
				active ? "border-primary/60 bg-primary/5" : "border-border bg-muted/30",
			)}
		>
			<span className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
				<Repeat className="h-4 w-4" aria-hidden="true" />
				Loop A–B
			</span>
			<Button type="button" size="sm" variant="outline" onClick={onMarkStart}>
				<Flag className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
				Marcar A
			</Button>
			<Button
				type="button"
				size="sm"
				variant="outline"
				onClick={onMarkEnd}
				disabled={loop.a === null}
				title={
					loop.a === null
						? "Marque A primeiro"
						: "Marcar o fim do trecho no tempo atual"
				}
			>
				Marcar B
			</Button>
			<Button
				type="button"
				size="sm"
				variant="ghost"
				onClick={onClear}
				disabled={!hasAny}
			>
				<X className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
				Limpar
			</Button>
			<span
				aria-live="polite"
				className={cn(
					"text-xs",
					active ? "font-medium text-primary" : "text-muted-foreground",
				)}
			>
				{describeAbLoop(loop)}
			</span>
		</fieldset>
	);
}
