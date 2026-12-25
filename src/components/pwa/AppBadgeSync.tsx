import { useEffect, useState } from "react";
import { useSrs } from "@/hooks/useSrs";
import { syncAppBadge } from "@/lib/appBadge";
import { getDueCards } from "@/lib/srs";

/** Cartões vencem com o tempo: recalcula de tempos em tempos com o app aberto. */
export const BADGE_REFRESH_MS = 10 * 60 * 1000;

/**
 * Mantém o selo do ícone igual ao número de revisões vencidas. Não desenha
 * nada; atualiza quando os cartões mudam, quando o app volta a ficar visível
 * e a cada {@link BADGE_REFRESH_MS}.
 */
export function AppBadgeSync() {
	const { cards } = useSrs();
	const [tick, setTick] = useState(0);

	useEffect(() => {
		const bump = () => setTick((n) => n + 1);
		const onVisible = () => {
			if (document.visibilityState === "visible") bump();
		};
		const timer = window.setInterval(bump, BADGE_REFRESH_MS);
		document.addEventListener("visibilitychange", onVisible);
		return () => {
			window.clearInterval(timer);
			document.removeEventListener("visibilitychange", onVisible);
		};
	}, []);

	useEffect(() => {
		void tick;
		void syncAppBadge(getDueCards(cards).length);
	}, [cards, tick]);

	return null;
}
