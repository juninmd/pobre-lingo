import { StatTile, type StatTileTone } from "@juninmd/sonido";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export type StatTone = "orange" | "yellow" | "blue" | "green";

/** Os tons antigos viram os tons semânticos do `StatTile` do Sonido. */
const TONES: Record<StatTone, StatTileTone> = {
	orange: "warning",
	yellow: "accent",
	blue: "info",
	green: "success",
};

interface StatCardProps {
	label: string;
	value: number;
	suffix?: string;
	icon: LucideIcon;
	tone: StatTone;
	/** Posição na fileira. Mantido por compatibilidade; o Sonido cuida da entrada. */
	index?: number;
	iconClassName?: string;
	hint?: string;
}

/**
 * Um número do painel no `StatTile` do Sonido. O valor vai direto, sem
 * contagem animada, para o leitor de tela ler o número uma vez só.
 */
export function StatCard({
	label,
	value,
	suffix = "",
	icon: Icon,
	tone,
	iconClassName,
	hint,
}: StatCardProps) {
	return (
		<StatTile
			label={label}
			value={`${value}${suffix}`}
			hint={hint}
			tone={TONES[tone]}
			icon={<Icon aria-hidden="true" className={cn(iconClassName)} />}
		/>
	);
}
