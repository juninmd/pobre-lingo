/** Lê números por extenso ou em algarismos e devolve uma grafia única. */

const SMALL =
	"zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(
		" ",
	);
const TENS = "twenty thirty forty fifty sixty seventy eighty ninety".split(" ");
const SCALES = new Map([
	["thousand", 1e3],
	["million", 1e6],
	["billion", 1e9],
]);
const IRREGULAR_ORDINALS = new Map([
	["first", 1],
	["second", 2],
	["third", 3],
	["fifth", 5],
	["eighth", 8],
	["ninth", 9],
	["twelfth", 12],
]);

const small = (word: string) => SMALL.indexOf(word);
const tens = (word: string) => (TENS.indexOf(word) + 2) * 10;
const isTens = (word: string) => TENS.includes(word);

function ordinal(word: string): number {
	const irregular = IRREGULAR_ORDINALS.get(word);
	if (irregular) return irregular;
	if (word.endsWith("tieth")) {
		const base = word.replace(/ieth$/, "y");
		return isTens(base) ? tens(base) : -1;
	}
	return word.endsWith("th") ? small(word.slice(0, -2)) : -1;
}

/** 0.99 + 1.01 e 8.2 * 1e6 não podem virar 8199999.999. */
export const tidy = (value: number) => Number(value.toFixed(4));

export type ReadNumber = { text: string; value: number; next: number };

/** Lê o número que começa em `start`, ou null se ali não há número. */
export function readNumber(words: string[], start: number): ReadNumber | null {
	const first = words[start] ?? "";
	const digitOrdinal = /^(\d+)(st|nd|rd|th)$/.exec(first);
	if (digitOrdinal) {
		const value = Number(digitOrdinal[1]);
		return { text: `${value}th`, value, next: start + 1 };
	}
	let total = 0;
	let group = -1; // -1: nada lido neste grupo
	let room = 100; // o próximo pedaço precisa ser menor que isto
	let lastScale = Number.POSITIVE_INFINITY;
	let i = start;
	if (
		first === "a" &&
		(words[i + 1] === "hundred" || SCALES.has(words[i + 1]))
	) {
		group = 1;
		room = 0;
		i++;
	} else if (first === "a" && /^(100|1000)$/.test(words[i + 1])) {
		i++; // "a 1,000-mile trip" se lê "a thousand"
	}
	for (; i < words.length; i++) {
		const word = words[i];
		const joins = word === "and" && i > start && room === 100;
		const piece = joins ? (words[i + 1] ?? "") : word;
		const nth = ordinal(piece);
		if (nth > 0 && nth < room) {
			const value = total + Math.max(group, 0) + nth;
			return { text: `${value}th`, value, next: i + (joins ? 2 : 1) };
		}
		const isDigits = /^\d+(\.\d+)?$/.test(piece);
		const value = isDigits
			? Number(piece)
			: isTens(piece)
				? tens(piece)
				: small(piece);
		if (isDigits ? group < 0 : value >= (group < 0 ? 0 : 1) && value < room) {
			// Unidade e algarismos não se completam; dezena aceita de um a nove.
			group = Math.max(group, 0) + value;
			room = !isDigits && isTens(piece) ? 10 : 0;
			// "a 30-second video" soa igual a "thirty-second", lido como ordinal.
			if (isDigits && words[i + 1] === "second" && /^[2-9]0$/.test(piece)) {
				return { text: `${value + 2}th`, value: value + 2, next: i + 2 };
			}
			if (joins) i++;
		} else if (word === "hundred" && group > 0 && group < 100) {
			group *= 100;
			room = 100;
		} else if (group > 0 && (SCALES.get(word) ?? lastScale) < lastScale) {
			lastScale = SCALES.get(word) as number;
			total += group * lastScale;
			group = -1;
			room = 100;
		} else break;
	}
	if (group < 0 && total === 0) return null;
	const value = tidy(total + Math.max(group, 0));
	return readDecimal(words, i, value) ?? { text: `${value}`, value, next: i };
}

/** "three point five" → 3.5; "three point five million" → 3500000 */
function readDecimal(
	words: string[],
	point: number,
	whole: number,
): ReadNumber | null {
	if (words[point] !== "point") return null;
	let decimals = "";
	let next = point + 1;
	for (; next < words.length; next++) {
		const word = words[next];
		const digit = /^\d+$/.test(word) ? word : word === "oh" ? 0 : small(word);
		if (typeof digit === "number" && (digit < 0 || digit > 9)) break;
		decimals += digit;
	}
	if (!decimals) return null;
	const scale = SCALES.get(words[next]);
	const value = tidy(Number(`${whole}.${decimals}`) * (scale ?? 1));
	return { text: `${value}`, value, next: scale ? next + 1 : next };
}
