/**
 * Protetor de ofensiva: compra com PobreCoins e cobre um dia perdido além da
 * folga gratuita. O protetor só é gasto quando a pessoa volta a estudar e ele
 * de fato salvou a sequência; um buraco grande demais zera a ofensiva e
 * devolve nada, porque nenhum protetor foi usado.
 */

import { getLocalStorageItem, setLocalStorageItem } from "@/lib/localStorage";
import { isNonNegativeNumber, isRecord } from "@/lib/storageGuards";

export const SHIELD_KEY = "pobrelingo_streak_shields";
export const SHIELD_LAST_USE_KEY = "pobrelingo_streak_shield_last_use";
/** Preço em PobreCoins: cinco dias da recompensa diária de estudo. */
export const SHIELD_PRICE = 50;
/** Limite de protetores guardados, para não comprar uma ofensiva eterna. */
export const MAX_SHIELDS = 2;

export interface ShieldUse {
	/** Dia local (yyyy-mm-dd) em que a volta ao estudo gastou os protetores. */
	day: string;
	used: number;
	/** Ofensiva que os protetores salvaram. */
	streak: number;
}

export function readShields(): number {
	const value = getLocalStorageItem<unknown>(SHIELD_KEY, 0);
	return isNonNegativeNumber(value)
		? Math.min(Math.floor(value), MAX_SHIELDS)
		: 0;
}

export function writeShields(count: number): void {
	setLocalStorageItem(SHIELD_KEY, Math.max(0, Math.min(count, MAX_SHIELDS)));
}

/**
 * Protetores necessários para atravessar `gap` dias de calendário desde o
 * último estudo, dado que `graceDays` dias perdidos já são perdoados.
 */
export function shieldsNeeded(gap: number, graceDays: number): number {
	return Math.max(0, gap - 1 - graceDays);
}

export type BuyResult =
	| { ok: true; shields: number; gems: number }
	| { ok: false; reason: "max" | "coins"; missing: number };

/** Regra de compra, sem efeito colateral: quem chama grava moedas e protetores. */
export function checkPurchase(gems: number, shields: number): BuyResult {
	if (shields >= MAX_SHIELDS) return { ok: false, reason: "max", missing: 0 };
	if (gems < SHIELD_PRICE)
		return { ok: false, reason: "coins", missing: SHIELD_PRICE - gems };
	return { ok: true, shields: shields + 1, gems: gems - SHIELD_PRICE };
}

export function recordShieldUse(use: ShieldUse): void {
	setLocalStorageItem(SHIELD_LAST_USE_KEY, use);
}

export function readLastShieldUse(): ShieldUse | null {
	const value = getLocalStorageItem<unknown>(SHIELD_LAST_USE_KEY, null);
	if (!isRecord(value)) return null;
	const { day, used, streak } = value;
	if (typeof day !== "string" || !isNonNegativeNumber(used)) return null;
	if (!isNonNegativeNumber(streak)) return null;
	return { day, used, streak };
}
