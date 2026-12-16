import { Button, Kbd } from "@juninmd/sonido";
import { Search } from "lucide-react";

interface GlobalSearchTriggerProps {
	onClick: () => void;
	/** Só a lupa, para o topo do celular. */
	compact?: boolean;
}

/** A única porta da busca ⌘K: mora no topo do app. */
export function GlobalSearchTrigger({
	onClick,
	compact,
}: GlobalSearchTriggerProps) {
	if (compact) {
		return (
			<Button
				variant="ghost"
				size="icon"
				onClick={onClick}
				aria-label="Pesquisar"
				aria-keyshortcuts="Control+K Meta+K"
			>
				<Search className="h-5 w-5" aria-hidden="true" />
			</Button>
		);
	}
	return (
		<Button
			variant="secondary"
			onClick={onClick}
			aria-keyshortcuts="Control+K Meta+K"
			className="w-full justify-start"
		>
			<Search className="h-4 w-4" aria-hidden="true" />
			<span className="flex-1 text-left">Pesquisar</span>
			<Kbd aria-hidden="true">⌘K</Kbd>
		</Button>
	);
}
