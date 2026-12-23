/**
 * Selo no ícone do app instalado (Badging API) com o número de revisões
 * vencidas. Só existe em PWA instalado em navegadores que suportam
 * `navigator.setAppBadge`; em qualquer outro lugar é um no-op silencioso.
 */
export interface BadgeNavigator {
	setAppBadge?: (contents?: number) => Promise<void>;
	clearAppBadge?: () => Promise<void>;
}

export type BadgeResult = "set" | "cleared" | "unsupported" | "failed";

/** O ícone mostra no máximo "99"; acima disso o número não ajuda. */
export const MAX_BADGE = 99;

export async function syncAppBadge(
	count: number,
	nav: BadgeNavigator | undefined = typeof navigator === "undefined"
		? undefined
		: (navigator as BadgeNavigator),
): Promise<BadgeResult> {
	if (!nav || typeof nav.setAppBadge !== "function") return "unsupported";
	const due = Number.isFinite(count) ? Math.max(0, Math.floor(count)) : 0;
	try {
		if (due === 0) {
			if (typeof nav.clearAppBadge === "function") await nav.clearAppBadge();
			else await nav.setAppBadge(0);
			return "cleared";
		}
		await nav.setAppBadge(Math.min(due, MAX_BADGE));
		return "set";
	} catch {
		// Sem permissão (Android liga o selo às notificações) ou app não instalado.
		return "failed";
	}
}
