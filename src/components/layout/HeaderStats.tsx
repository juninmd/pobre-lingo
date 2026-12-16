import { Badge } from "@juninmd/sonido";
import { Coins } from "lucide-react";

/** PobreCoins no topo. Nível e sequência moram em Hoje e em Eu. */
export function HeaderStats({ gems }: { gems: number }) {
	return (
		<Badge
			tone="gold"
			icon={<Coins className="h-4 w-4" aria-hidden="true" />}
			title="PobreCoins"
		>
			{gems}
			<span className="sr-only"> PobreCoins</span>
		</Badge>
	);
}
