import { SONIDO_THEMES } from "@juninmd/sonido";

/** Os temas do app são os do Sonido: `data-theme` no `<html>` troca tudo. */
export type Theme =
	| "dark"
	| "light"
	| "hueco-mundo"
	| "canto"
	| "canto-claro"
	| "dracula"
	| "glass"
	| "aurora";

export const THEMES = SONIDO_THEMES.map((t) => t.id) as Theme[];

/** Tema de quem nunca escolheu: Orvalho, o Canto claro (verde e água). */
export const DEFAULT_THEME: Theme = "canto-claro";

/** Temas claros. Os outros ganham a classe `dark` (variante `dark:` do Tailwind). */
export const LIGHT_THEMES: ReadonlySet<Theme> = new Set([
	"light",
	"canto-claro",
]);

/** Valores salvos pelo app antigo, que tinha só claro, escuro e "pobre-lingo". */
const LEGACY: Record<string, Theme> = {
	"pobre-lingo": "canto",
};

/**
 * Lê o tema salvo sem confiar nele: armazenamento bloqueado, valor editado ou
 * antigo cai no padrão. Mesma regra de `public/boot.js`, que roda antes do React.
 */
export function resolveTheme(stored: string | null, fallback: Theme): Theme {
	if (stored && stored in LEGACY) return LEGACY[stored];
	return THEMES.find((theme) => theme === stored) ?? fallback;
}

/** Aplica o tema no `<html>`: `data-theme` do Sonido e a classe `dark`. */
export function applyTheme(theme: Theme, root = document.documentElement) {
	root.setAttribute("data-theme", theme);
	root.classList.toggle("dark", !LIGHT_THEMES.has(theme));
	root.classList.remove("light", "pobre-lingo");
}
