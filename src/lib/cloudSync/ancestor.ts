import { collectBackupData } from "@/lib/backup";
import { getLocalStorageItem, setLocalStorageItem } from "@/lib/localStorage";
import { isRecord } from "@/lib/storageGuards";
import { SYNC_BASE_STORAGE, SYNC_PENDING_STORAGE } from "./config";
import type { Snapshot } from "./merge";
import { hashData, type SyncMeta } from "./meta";
import type { CloudCopy } from "./receipts";

/**
 * Para somar sem contar em dobro é preciso saber o que os dois lados já tinham
 * em comum. Ficam guardados o último retrato trocado com a nuvem (a base) e o
 * retrato de cada envio que ainda não teve resposta.
 */
type Base = { version: number; data: Snapshot };
type Pending = { receipt: string; sent: Snapshot };

/** Envios sem resposta guardados: a rede do celular cai, mas não tantas vezes seguidas. */
const MAX_PENDING = 3;

const isSnapshot = (value: unknown): value is Snapshot =>
	isRecord(value) && Object.values(value).every((v) => typeof v === "string");
const isBase = (value: unknown): value is Base =>
	isRecord(value) && Number.isInteger(value.version) && isSnapshot(value.data);
const isPendingList = (value: unknown): value is Pending[] =>
	Array.isArray(value) &&
	value.every(
		(item) =>
			isRecord(item) &&
			typeof item.receipt === "string" &&
			isSnapshot(item.sent),
	);

const loadPending = () =>
	getLocalStorageItem<Pending[]>(SYNC_PENDING_STORAGE, [], isPendingList);

/**
 * Anota o envio antes de mandar: se a resposta se perder, o recibo na nuvem o
 * acusa. O envio que a nuvem já confirmou (`landed`) nunca é descartado. Devolve
 * false quando não coube no armazenamento; aí é melhor não enviar.
 */
export function rememberSend(
	receipt: string,
	sent: Snapshot,
	landed: string | null,
): boolean {
	const all = loadPending();
	const confirmed = all.filter((p) => p.receipt === landed);
	const waiting = all
		.filter((p) => p.receipt !== landed)
		.slice(1 - MAX_PENDING);
	setLocalStorageItem(SYNC_PENDING_STORAGE, [
		...confirmed,
		...waiting,
		{ receipt, sent },
	]);
	return loadPending().some((p) => p.receipt === receipt);
}

/** A nuvem recusou o envio: com certeza ele não chegou. */
export const forgetSend = (receipt: string) =>
	setLocalStorageItem(
		SYNC_PENDING_STORAGE,
		loadPending().filter((p) => p.receipt !== receipt),
	);

/** Os dois lados estão iguais nesta versão: ela vira a base e os envios se encerram. */
export function saveBase(version: number, data: Snapshot): void {
	setLocalStorageItem(SYNC_BASE_STORAGE, { version, data });
	localStorage.removeItem(SYNC_PENDING_STORAGE);
}

/** O que este aparelho e a nuvem tinham em comum, ou null se não dá para saber. */
export function findAncestor(
	meta: SyncMeta | null,
	local: Snapshot,
	cloud: CloudCopy,
): Snapshot | null {
	// Um envio nosso chegou lá sem que a resposta voltasse: o que ele levou já conta.
	const landed = loadPending().find((p) => p.receipt === cloud.receipt);
	if (landed) return landed.sent;
	if (!meta) return null;
	const base = getLocalStorageItem<Base | null>(
		SYNC_BASE_STORAGE,
		null,
		isBase,
	);
	if (base?.version === meta.version) return base.data;
	// Aparelho que sincronizava antes de existir a base: dá para deduzir quando
	// só um dos lados andou desde então.
	if (cloud.version === meta.version) return cloud.data;
	// A versão anterior do app incluía os recibos na conta do hash.
	const unchanged = [local, collectBackupData()].some(
		(data) => hashData(data) === meta.hash,
	);
	return unchanged ? local : null;
}
