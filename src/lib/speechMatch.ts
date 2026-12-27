import { type SpeechToken, tokenizeSpeech } from "@/lib/speech/tokens";

/**
 * Pontuação de fala: compara o que o reconhecimento de voz ouviu com a frase
 * alvo, palavra a palavra e na ordem (maior subsequência comum). Assim, falar
 * só uma palavra ou embaralhar a frase não conta como acerto. Contrações e números são comparados
 * pelo que dizem, não pela grafia ("she's"/"she is", "$20"/"twenty dollars").
 */

export const PASS_THRESHOLD = 70;

export type WordMatch = { word: string; heard: boolean };

export type SpeechScore = {
	score: number;
	passed: boolean;
	words: WordMatch[];
};

const matches = (a: SpeechToken, b: SpeechToken) =>
	a.forms.some((form) => b.forms.includes(form));

/** Marca, para cada palavra alvo, se ela aparece na fala na ordem certa. */
function alignWords(target: SpeechToken[], spoken: SpeechToken[]): boolean[] {
	const rows = target.length + 1;
	const cols = spoken.length + 1;
	const lcs: number[][] = Array.from({ length: rows }, () =>
		new Array<number>(cols).fill(0),
	);
	for (let i = 1; i < rows; i++) {
		for (let j = 1; j < cols; j++) {
			lcs[i][j] = matches(target[i - 1], spoken[j - 1])
				? lcs[i - 1][j - 1] + target[i - 1].weight
				: Math.max(lcs[i - 1][j], lcs[i][j - 1]);
		}
	}
	const heard = new Array<boolean>(target.length).fill(false);
	let i = target.length;
	let j = spoken.length;
	while (i > 0 && j > 0) {
		if (matches(target[i - 1], spoken[j - 1])) {
			heard[i - 1] = true;
			i--;
			j--;
		} else if (lcs[i - 1][j] >= lcs[i][j - 1]) {
			i--;
		} else {
			j--;
		}
	}
	return heard;
}

/** Palavra da tela conta como ouvida só se tudo o que ela diz foi ouvido. */
function markWords(
	words: string[],
	tokens: SpeechToken[],
	heard: boolean[],
): WordMatch[] {
	return words.map((word, index) => ({
		word,
		heard: tokens.every(
			(token, t) => index < token.from || index > token.to || heard[t],
		),
	}));
}

export function scoreSpeech(target: string, transcript: string): SpeechScore {
	const { words, tokens } = tokenizeSpeech(target, transcript);
	const spoken = tokenizeSpeech(transcript, target).tokens;
	const heard = alignWords(tokens, spoken);
	const total = (list: SpeechToken[]) =>
		list.reduce((sum, token) => sum + token.weight, 0);
	const matched = total(tokens.filter((_, index) => heard[index]));
	// Palavras extras também pesam, para "falar tudo e mais um pouco" não passar.
	const longest = Math.max(total(tokens), total(spoken));
	const score = longest === 0 ? 0 : Math.round((matched / longest) * 100);
	return {
		score,
		passed: score >= PASS_THRESHOLD,
		words: markWords(words, tokens, heard),
	};
}
