import { hasValidShape } from "@/lib/backupSchema";
import { mergeLessonXp } from "./lessons";
import { type Merge, mergeValue } from "./primitives";
import { isCounted, ruleFor } from "./rules";
import { mergeStreak } from "./streak";

/** Retrato do progresso: chave do localStorage → texto gravado. */
export type Snapshot = Record<string, string>;

/** Nem tudo é JSON (as missões do dia gravam a data pura): sem JSON, vale o texto. */
function decode(raw: string | undefined): unknown {
	if (raw === undefined) return undefined;
	try {
		return JSON.parse(raw);
	} catch {
		return raw;
	}
}

function mergeRaw(
	merge: Merge,
	base: string | undefined,
	local: string,
	remote: string,
	counted: boolean,
): string {
	const l = decode(local);
	const r = decode(remote);
	const value = counted
		? merge(decode(base), l, r)
		: mergeValue(merge, decode(base), l, r);
	// Devolve o texto original quando um lado venceu inteiro.
	if (value === l) return local;
	return value === r ? remote : JSON.stringify(value);
}

/** Uma chave: só um lado mudou, vale ele (inclusive apagar); senão, a regra dela. */
function mergeKey(
	key: string,
	base: Snapshot | null,
	l: string | undefined,
	r: string | undefined,
): string | undefined | typeof UNKNOWN {
	const counted = isCounted(key);
	if (l === r && !(counted && base)) return r;
	if (base && l === base[key]) return r;
	if (base && r === base[key]) return l;
	if (l === undefined || r === undefined) return l ?? r;
	if (!hasValidShape(key, r)) return l;
	if (!hasValidShape(key, l)) return r;
	const rule = ruleFor(key);
	// "null": a base é conhecida e a chave não existia nela, então parte do zero.
	return rule
		? mergeRaw(rule, base ? (base[key] ?? "null") : undefined, l, r, counted)
		: UNKNOWN;
}
const UNKNOWN = Symbol("sem regra");

/**
 * Junta o progresso de dois aparelhos a partir do que eles tinham em comum
 * (`base`, null quando não se sabe). Devolve null só se os dois mudaram uma
 * chave sem regra em rules.ts: aí a pessoa escolhe um lado.
 */
export function mergeSnapshots(
	base: Snapshot | null,
	local: Snapshot,
	remote: Snapshot,
): Snapshot | null {
	const merged: Snapshot = {};
	for (const key of new Set([...Object.keys(local), ...Object.keys(remote)])) {
		const value = mergeKey(key, base, local[key], remote[key]);
		if (value === UNKNOWN) return null;
		if (value !== undefined) merged[key] = value;
	}
	Object.assign(merged, mergeStreak(base, local, remote));
	Object.assign(merged, mergeLessonXp(base, local, remote, merged));
	return merged;
}
