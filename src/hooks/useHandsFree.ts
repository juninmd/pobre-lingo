import { useCallback, useEffect, useRef, useState } from "react";
import {
	advance,
	type HandsFreeState,
	type HandsFreeWord,
	INITIAL_STATE,
	PAUSE_MS,
	skip,
	speechFallbackMs,
	toggle,
} from "@/lib/handsFree";
import { tts } from "@/lib/tts";

export interface Voice {
	speak: typeof tts.speak;
	cancel: () => void;
}

/** Inglês um pouco mais lento que a fala normal; português no ritmo normal. */
const RATE = { en: 0.85, pt: 1 } as const;

/**
 * Toca a lista sozinho: fala, espera o fim (ou o tempo-limite), pausa e segue.
 * Cada passo tem um token: falas canceladas ou timers antigos não avançam a
 * lista quando o usuário pausa ou pula.
 */
export function useHandsFree(words: HandsFreeWord[], voice: Voice = tts) {
	const [state, setState] = useState<HandsFreeState>(INITIAL_STATE);
	const token = useRef(0);
	const total = words.length;

	useEffect(() => {
		if (!state.playing || total === 0) return;
		const mine = ++token.current;
		const next = () => {
			if (token.current !== mine) return;
			token.current++;
			setState((s) => advance(s, total));
		};
		const word = words[Math.min(state.index, total - 1)];
		let delay: number;
		if (state.phase === "en" || state.phase === "pt") {
			const english = state.phase === "en";
			const text = english ? word.word : word.translation;
			voice.speak(text, english ? "en-US" : "pt-BR", RATE[state.phase], 1, {
				onEnd: next,
			});
			delay = speechFallbackMs(text);
		} else {
			delay = PAUSE_MS[state.phase];
		}
		const timer = window.setTimeout(next, delay);
		return () => {
			token.current++;
			window.clearTimeout(timer);
		};
	}, [state, words, total, voice]);

	useEffect(() => () => voice.cancel(), [voice]);

	const togglePlay = useCallback(() => {
		voice.cancel();
		setState(toggle);
	}, [voice]);

	const go = useCallback(
		(delta: 1 | -1) => {
			voice.cancel();
			setState((s) => skip(s, total, delta));
		},
		[voice, total],
	);

	useEffect(() => {
		void words;
		setState(INITIAL_STATE);
	}, [words]);

	return {
		...state,
		current: words[state.index],
		togglePlay,
		next: () => go(1),
		previous: () => go(-1),
	};
}
