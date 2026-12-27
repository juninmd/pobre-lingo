import { type Atom, splitAtoms } from "./atoms";
import { type ReadNumber, readNumber, tidy } from "./numbers";
import { weigh } from "./weight";

/** Um pedaço comparável e as palavras da tela (de `from` a `to`) que ele cobre. */
export type SpeechToken = {
	forms: string[];
	/** Quanto o pedaço pesa na nota. */
	weight: number;
	from: number;
	to: number;
};

const SYMBOLS = new Set(["$", "£", "€"]);
const UNITS = new Map([
	["dollar", "$"],
	["dollars", "$"],
	["buck", "$"],
	["bucks", "$"],
	["pound", "£"],
	["pounds", "£"],
	["euro", "€"],
	["euros", "€"],
	["cent", "c"],
	["cents", "c"],
	["percent", "%"],
]);

const isPair = (value: number) =>
	Number.isInteger(value) && value >= 10 && value <= 99;
const isOrdinal = (read: ReadNumber) => read.text.endsWith("th");
const hasUnit = (words: string[], at: number) =>
	UNITS.has(words[at]) || (words[at] === "per" && words[at + 1] === "cent");

type Quantity = { form: string; next: number };

/** "three dollars and fifty cents", "three dollars fifty" → 3.5$ */
function readMoney(
	words: string[],
	whole: ReadNumber,
	unit: string,
	next: number,
): Quantity {
	const start = words[next] === "and" ? next + 1 : next;
	const cents = readNumber(words, start);
	const spelled = cents && UNITS.get(words[cents.next]) === "c";
	const bare = cents && start === next && cents.next === words.length;
	if (cents && (spelled || (bare && isPair(cents.value)))) {
		const value = tidy(whole.value + cents.value / 100);
		return { form: `${value}${unit}`, next: cents.next + (spelled ? 1 : 0) };
	}
	return { form: `${whole.value}${unit}`, next };
}

/** "nineteen ninety" é 1990, "nineteen oh five" é 1905, "seven thirty" é 7:30. */
function readPair(words: string[], head: ReadNumber): Quantity | null {
	if (!Number.isInteger(head.value) || head.value < 1 || head.value > 99) {
		return null;
	}
	const oh = words[head.next] === "oh";
	const tail = readNumber(words, oh ? head.next + 1 : head.next);
	if (!tail || isOrdinal(tail)) return null;
	if (!(oh ? tail.value < 10 : isPair(tail.value))) return null;
	// Em "two twenty dollar bills" o vinte é do dinheiro.
	if (hasUnit(words, tail.next)) return null;
	return { form: `${head.value * 100 + tail.value}`, next: tail.next };
}

/** Número com o que vem colado nele: moeda, centavos, por cento, ano ou hora. */
function readQuantity(words: string[], start: number): Quantity | null {
	const symbol = SYMBOLS.has(words[start]) ? words[start] : null;
	const read = readNumber(words, symbol ? start + 1 : start);
	if (!read) return null;
	if (isOrdinal(read)) return { form: read.text, next: read.next };
	if (symbol) return readMoney(words, read, symbol, read.next);
	const unit = UNITS.get(words[read.next]);
	if (unit === "c") {
		return { form: `${tidy(read.value / 100)}$`, next: read.next + 1 };
	}
	if (unit === "%") return { form: `${read.text}%`, next: read.next + 1 };
	if (unit) return readMoney(words, read, unit, read.next + 1);
	if (hasUnit(words, read.next)) {
		return { form: `${read.text}%`, next: read.next + 2 };
	}
	return readPair(words, read) ?? { form: read.text, next: read.next };
}

/** "7:00 a.m." se lê "seven a.m.", sem o "o'clock". */
const withoutSilentOclock = (atoms: Atom[]) =>
	atoms.filter(
		({ forms }, i) =>
			forms[0] !== "oclock" || !/^[ap]m$/.test(atoms[i + 1]?.forms[0] ?? ""),
	);

export function tokenizeSpeech(
	text: string,
	other = "",
): { words: string[]; tokens: SpeechToken[] } {
	const { words, atoms: all } = splitAtoms(text, other);
	const atoms = withoutSilentOclock(all);
	const plain = atoms.map((atom) => atom.forms[0]);
	const tokens: SpeechToken[] = [];
	for (let i = 0; i < atoms.length; ) {
		const quantity = readQuantity(plain, i);
		const next = quantity?.next ?? i + 1;
		tokens.push({
			forms: quantity ? [quantity.form] : atoms[i].forms,
			weight: weigh(quantity?.form ?? plain[i], !!quantity),
			from: atoms[i].word,
			to: atoms[next - 1].word,
		});
		i = next;
	}
	return { words, tokens };
}
