import { useCallback, useEffect, useRef, useState } from "react";
import { selectProvider } from "@/lib/ai/selectProvider";
import type { AiProvider, ChatMessage } from "@/lib/ai/types";

export type BrowserAiPhase =
	| "detecting"
	| "unavailable"
	| "ready"
	| "loading"
	| "error";

/**
 * Ciclo de vida da IA do navegador: detecta o provedor (Chrome embutido ou
 * WebLLM), carrega o modelo uma vez com o prompt de sistema e responde.
 * Nenhuma chamada sai do aparelho.
 */
export function useBrowserAi(systemPrompt: string) {
	const providerRef = useRef<AiProvider | null>(null);
	const readyRef = useRef<Promise<void>>(Promise.resolve());
	const loadedRef = useRef(false);
	const promptRef = useRef(systemPrompt);
	promptRef.current = systemPrompt;
	const [phase, setPhase] = useState<BrowserAiPhase>("detecting");
	const [progress, setProgress] = useState(0);
	const [label, setLabel] = useState<string | null>(null);

	useEffect(() => {
		let alive = true;
		readyRef.current = selectProvider()
			.then(({ provider }) => {
				if (!alive) {
					provider?.dispose();
					return;
				}
				providerRef.current = provider;
				setLabel(provider?.label ?? null);
				setPhase(provider ? "ready" : "unavailable");
			})
			.catch(() => {
				if (alive) setPhase("error");
			});
		return () => {
			alive = false;
			readyRef.current = Promise.resolve();
			providerRef.current?.dispose();
			providerRef.current = null;
		};
	}, []);

	const ask = useCallback(
		async (
			history: ChatMessage[],
			onText?: (text: string) => void,
		): Promise<string> => {
			await readyRef.current;
			const provider = providerRef.current;
			if (!provider) throw new Error("IA local indisponível neste navegador.");
			if (!loadedRef.current) {
				setPhase("loading");
				setProgress(0);
				try {
					await provider.load(promptRef.current, (value) => setProgress(value));
					loadedRef.current = true;
					setPhase("ready");
				} catch (cause) {
					setPhase("error");
					throw cause;
				}
			}
			return provider.reply(history, onText);
		},
		[],
	);

	return { phase, progress, label, ask };
}
