import { isRecord } from "@/lib/storageGuards";

/**
 * Junta o mesmo dado de dois aparelhos. `base` é o que os dois tinham na última
 * sincronização; sem ela (undefined) não dá para saber o que cada um somou ou
 * apagou, então nada é apagado e contador fica no maior valor, nunca em dobro.
 */
export type Merge = (base: unknown, local: unknown, remote: unknown) => unknown;

const num = (value: unknown) =>
	typeof value === "number" && Number.isFinite(value) ? value : 0;
const list = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);
const record = (value: unknown): Record<string, unknown> =>
	isRecord(value) ? value : {};
/** Ordem dos campos não é mudança: cada tela regrava o cartão numa ordem. */
const sorted = (_key: string, value: unknown) =>
	isRecord(value)
		? Object.fromEntries(
				Object.entries(value).sort(([a], [b]) => (a < b ? -1 : 1)),
			)
		: value;
export const sameJson = (a: unknown, b: unknown) =>
	JSON.stringify(a, sorted) === JSON.stringify(b, sorted);

/** Soma o que cada aparelho acrescentou desde a base. */
export const counter =
	(max = Number.POSITIVE_INFINITY): Merge =>
	(base, local, remote) => {
		const l = num(local);
		const r = num(remote);
		const sum = base === undefined ? Math.max(l, r) : l + r - num(base);
		return Math.min(max, Math.max(0, sum));
	};

/** Contadores dentro de objetos (dia > vertente > segundos). */
export const counters: Merge = (base, local, remote) => {
	if (!isRecord(local) && !isRecord(remote)) {
		return counter()(base, local, remote);
	}
	const known = base !== undefined;
	const b = record(base);
	const l = record(local);
	const r = record(remote);
	const out: Record<string, unknown> = {};
	for (const key of new Set([...Object.keys(l), ...Object.keys(r)])) {
		// Chave que falta num lado (dia antigo descartado) não é estudo desfeito.
		const side = (value: Record<string, unknown>) =>
			key in value ? value[key] : b[key];
		out[key] = counters(known ? (b[key] ?? 0) : undefined, side(l), side(r));
	}
	return out;
};

/** Conjunto de textos: une os dois lados e respeita o que foi removido. */
export const textSet =
	(keepLast = Number.POSITIVE_INFINITY): Merge =>
	(base, local, remote) => {
		const b = new Set(list(base));
		const l = new Set(list(local));
		const r = new Set(list(remote));
		const kept = [...new Set([...l, ...r])].filter(
			(item) => (l.has(item) && r.has(item)) || !b.has(item),
		);
		return kept.length > keepLast ? kept.slice(-keepLast) : kept;
	};

/** Mesma regra aplicada a cada chave de um objeto. */
export const eachKey =
	(merge: Merge): Merge =>
	(base, local, remote) => {
		const b = record(base);
		const l = record(local);
		const r = record(remote);
		const out: Record<string, unknown> = {};
		for (const key of new Set([...Object.keys(l), ...Object.keys(r)])) {
			const value = mergeValue(merge, b[key], l[key], r[key]);
			if (value !== undefined) out[key] = value;
		}
		return out;
	};

type Item = Record<string, unknown>;
type ItemsOptions = {
	id: (item: Item) => string;
	/** Formato que a tela usa ao ler, para dado antigo não parecer mexido. */
	parse?: (value: unknown) => unknown;
	/** Mudou nos dois lados: qual fica (ou os dois combinados). */
	merge: Merge;
	/** Ordem e limite que a própria tela usa. */
	finish?: (items: Item[]) => Item[];
};

/** Lista de itens com identificador. Apagar vale, a não ser que o outro lado tenha mexido no item depois. */
export const items =
	({
		id,
		merge,
		parse = (v) => v,
		finish = (all) => all,
	}: ItemsOptions): Merge =>
	(base, local, remote) => {
		const index = (value: unknown) =>
			Object.fromEntries(
				list(parse(value))
					.filter(isRecord)
					.map((item) => [id(item), item]),
			);
		const merged = eachKey(merge)(index(base), index(local), index(remote));
		return finish(Object.values(record(merged)).filter(isRecord));
	};

/** Fica o lado com a nota maior; empate mantém este aparelho. */
export const greater =
	(...scores: ((value: unknown) => number | string)[]): Merge =>
	(_base, local, remote) => {
		for (const score of scores) {
			const l = score(local);
			const r = score(remote);
			if (l !== r) return l > r ? local : remote;
		}
		return local;
	};

/**
 * Preferência: quando os dois mudaram, vale a deste aparelho. Aparelho que se
 * conecta agora (sem base) adota a da nuvem em vez de levar para lá o padrão.
 */
export const preference: Merge = (base, local, remote) =>
	base === undefined ? remote : local;

/**
 * Junção de três pontas: só um lado mudou, vale esse lado (inclusive apagar);
 * os dois mudaram, decide a regra do dado.
 */
export function mergeValue(
	merge: Merge,
	base: unknown,
	local: unknown,
	remote: unknown,
): unknown {
	if (sameJson(local, remote)) return local;
	if (base !== undefined) {
		if (sameJson(local, base)) return remote;
		if (sameJson(remote, base)) return local;
	}
	if (local === undefined) return remote;
	if (remote === undefined) return local;
	return merge(base, local, remote);
}
