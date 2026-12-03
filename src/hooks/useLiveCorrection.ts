import { useEffect, useState } from "react";
import { isMeaningfulChange } from "@/lib/buddy/diff";
import { findIssues } from "@/lib/coach/errors";

const DEBOUNCE_MS = 250;
const MIN_CHARS = 3;

export type Correction = { corrected: string; note: string };

export type LiveCorrection = {
	checking: boolean;
	result: (Correction & { source: string }) | null;
};

/**
 * Corrige o rascunho enquanto o aluno digita usando as regras locais de
 * interferência do português — sem IA, sem rede e sem espera.
 */
export function useLiveCorrection(
	text: string,
	enabled = true,
): LiveCorrection {
	const [state, setState] = useState<LiveCorrection>({
		checking: false,
		result: null,
	});

	useEffect(() => {
		const source = text.trim();
		if (!enabled || source.length < MIN_CHARS) {
			setState({ checking: false, result: null });
			return;
		}
		const timer = setTimeout(() => {
			const { corrected, findings } = findIssues(source);
			const changed = isMeaningfulChange(source, corrected);
			setState({
				checking: false,
				result: changed
					? { corrected, note: findings[0]?.whyPt ?? "", source }
					: null,
			});
		}, DEBOUNCE_MS);
		return () => clearTimeout(timer);
	}, [text, enabled]);

	return state;
}
