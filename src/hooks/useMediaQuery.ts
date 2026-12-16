import { useSyncExternalStore } from "react";

/** `true` enquanto a media query casa. No servidor e nos testes sem matchMedia, `false`. */
export function useMediaQuery(query: string): boolean {
	return useSyncExternalStore(
		(onChange) => {
			if (typeof window.matchMedia !== "function") return () => {};
			const mql = window.matchMedia(query);
			mql.addEventListener("change", onChange);
			return () => mql.removeEventListener("change", onChange);
		},
		() =>
			typeof window.matchMedia === "function" &&
			window.matchMedia(query).matches,
		() => false,
	);
}
