/**
 * Quebra uma frase em pedaços comparáveis. Quem reconhece a voz escolhe a
 * grafia ("she's" ou "she is", "$20" ou "twenty dollars"), então o texto é
 * levado a uma forma única antes de comparar.
 */

export type Atom = {
	/** Leituras aceitas: "she's" vale "she is" e "she has". */
	forms: string[];
	/** Posição da palavra que aparece na tela. */
	word: number;
};

const S_HOSTS = new Set(
	"he she it that this there here what who where when why how everyone everybody someone somebody nobody everything something nothing name".split(
		" ",
	),
);
const D_HOSTS = new Set("i you he she it we they who that there".split(" "));

const WHOLE = new Map([
	["can't", "can not"],
	["cannot", "can not"],
	["won't", "will not"],
	["shan't", "shall not"],
	["let's", "let us"],
	["gonna", "going to"],
	["wanna", "want to"],
	["gotta", "got to"],
	["ok", "okay"],
	["mr", "mister"],
	["dr", "doctor"],
	["&", "and"],
	["a.m", "am"],
	["p.m", "pm"],
	["o'clock", "oclock"],
]);

const SUFFIXES: [RegExp, string][] = [
	[/^([a-z]+)n't$/, "not"],
	[/^([a-z]+)'re$/, "are"],
	[/^([a-z]+)'ve$/, "have"],
	[/^([a-z]+)'ll$/, "will"],
	[/^(i)'m$/, "am"],
];

/** "$20", "20%", "7:30pm", "1,000": a parte escrita com símbolo vira palavras. */
function expandDigits(token: string): string[] | null {
	const money = /^([$€£])(\d[\d,.]*)$/.exec(token);
	if (money) return [money[1], money[2].replace(/,/g, "")];
	const percent = /^(\d[\d,.]*)%$/.exec(token);
	if (percent) return [percent[1].replace(/,/g, ""), "percent"];
	const time = /^(\d{1,2})(?::(\d{2}))?(am|pm|a\.m|p\.m)?$/.exec(token);
	if (time && (time[2] || time[3])) {
		const minutes = Number(time[2] ?? 0);
		const parts = [time[1]];
		if (minutes > 0 && minutes < 10) parts.push("oh");
		if (minutes > 0) parts.push(String(minutes));
		if (time[3]) parts.push(time[3].replace(".", ""));
		else if (minutes === 0) parts.push("oclock");
		return parts;
	}
	if (/^\d{1,3}(,\d{3})+$/.test(token)) return [token.replace(/,/g, "")];
	return /^\d+(\.\d+)?$/.test(token) ? [token] : null;
}

function expandToken(token: string): string[][] {
	const whole = WHOLE.get(token);
	if (whole) return whole.split(" ").map((form) => [form]);
	const digits = expandDigits(token);
	if (digits) return digits.map((form) => [form]);
	for (const [pattern, ending] of SUFFIXES) {
		const match = pattern.exec(token);
		if (match) return [[match[1]], [ending]];
	}
	const [host, tail] = token.split("'");
	if (tail === "s" && S_HOSTS.has(host)) return [[host], ["is", "has"]];
	if (tail === "d" && D_HOSTS.has(host)) return [[host], ["would", "had"]];
	return token
		.replace(/'/g, "")
		.split(/[^a-z0-9]+/)
		.filter(Boolean)
		.map((form) => [form]);
}

const EDGES = /^[^\p{L}\p{N}$€£&]+|[^\p{L}\p{N}%&]+$/gu;
const trim = (text: string) => text.replace(EDGES, "");

const plainQuotes = (text: string) => text.replace(/[’‘]/g, "'");

/** "$ 20" e "20 %" são um símbolo só. */
const joinSymbols = (text: string) =>
	text.replace(/([$€£])\s+(?=\d)/g, "$1").replace(/(\d)\s+%/g, "$1%");

/** Contrações do outro texto, pela grafia sem apóstrofo: "shes" → "she's". */
function contractionsOf(text: string): Map<string, string> {
	const found = plainQuotes(text.toLowerCase()).match(/[a-z]+(?:'[a-z]+)+/g);
	return new Map((found ?? []).map((word) => [word.replace(/'/g, ""), word]));
}

/**
 * Palavras como estão escritas (para a tela) e os pedaços de cada uma. `other`
 * é o texto com que vai ser comparado: no ditado, esquecer o apóstrofo de uma
 * contração que está lá não muda a palavra.
 */
export function splitAtoms(
	text: string,
	other = "",
): { words: string[]; atoms: Atom[] } {
	const contractions = contractionsOf(other);
	const words: string[] = [];
	const atoms: Atom[] = [];
	const clean = joinSymbols(plainQuotes(text));
	for (const raw of clean.split(/[\s–—]+/)) {
		const shown = trim(raw);
		// "3.5-inch", "wait...it's": cada parte é lida como se estivesse solta.
		const expanded = shown
			.toLowerCase()
			.split(/\.{2,}|…|[-/]+/)
			.map(trim)
			.filter(Boolean)
			.flatMap((token) => expandToken(contractions.get(token) ?? token));
		if (expanded.length === 0) continue;
		for (const forms of expanded) atoms.push({ forms, word: words.length });
		words.push(shown);
	}
	return { words, atoms };
}
