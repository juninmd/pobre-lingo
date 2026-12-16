import { type MouseEvent, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { ROUTER_BASENAME } from "@/lib/baseUrl";
import { IS_DESKTOP } from "@/lib/platform";

/** Rota interna de um link do app, ou `null` se ele sai do app. */
export function routeFromHref(href: string, origin: string): string | null {
	const url = new URL(href, origin);
	if (url.origin !== origin) return null;
	if (IS_DESKTOP) return url.hash.startsWith("#/") ? url.hash.slice(1) : null;
	const base = ROUTER_BASENAME === "/" ? "" : ROUTER_BASENAME;
	if (url.pathname !== base && !url.pathname.startsWith(`${base}/`))
		return null;
	return `${url.pathname.slice(base.length) || "/"}${url.search}${url.hash}`;
}

/**
 * Componentes do Sonido (AppHeader, NavRail) desenham `<a href>` comuns. Este
 * `onClickCapture` troca o clique simples por navegação do React Router, sem
 * recarregar a página; clique do meio, Ctrl e Shift seguem abrindo outra aba.
 */
export function useSpaLinks() {
	const navigate = useNavigate();
	return useCallback(
		(event: MouseEvent<HTMLElement>) => {
			if (event.defaultPrevented || event.button !== 0) return;
			if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
				return;
			const anchor = (event.target as Element).closest("a[href]");
			if (!(anchor instanceof HTMLAnchorElement)) return;
			if (anchor.target || anchor.hasAttribute("download")) return;
			const route = routeFromHref(anchor.href, window.location.origin);
			if (route === null) return;
			event.preventDefault();
			navigate(route);
		},
		[navigate],
	);
}
