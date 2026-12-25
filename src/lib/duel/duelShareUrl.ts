import { joinBase } from "@/lib/baseUrl";
import { IS_DESKTOP } from "@/lib/platform";

/** Site público: o app de desktop não tem endereço que um amigo consiga abrir. */
export const PUBLIC_APP_URL = "https://juninmd.github.io/pobre-lingo/";

/** Link completo do desafio, que abre no navegador de quem recebe. */
export function duelShareUrl(path: string, desktop = IS_DESKTOP): string {
	if (desktop) return joinBase(PUBLIC_APP_URL, path);
	return `${window.location.origin}${joinBase(import.meta.env.BASE_URL, path)}`;
}
