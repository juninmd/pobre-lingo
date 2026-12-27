import { getLocalStorageItem, setLocalStorageItem } from "@/lib/localStorage";
import { isRecord } from "@/lib/storageGuards";
import type { RemoteProgress } from "./client";
import { SYNC_DEVICE_STORAGE } from "./config";
import type { Snapshot } from "./merge";

/**
 * Cada envio leva um recibo (aparelho → código do envio) dentro dos próprios
 * dados. Lendo a nuvem, o aparelho descobre se um envio sem resposta chegou,
 * mesmo que outro aparelho já tenha gravado por cima.
 */
export const RECEIPTS_KEY = "pobrelingo_sync_receipts";
const MAX_DEVICES = 20;

type Receipts = Record<string, string>;

/** A cópia da nuvem já sem os recibos, que não são progresso. */
export type CloudCopy = {
	version: number;
	data: Snapshot;
	receipts: Receipts;
	/** Último envio deste aparelho que a nuvem recebeu. */
	receipt: string | null;
};

function parseReceipts(raw: string | undefined): Receipts {
	try {
		const value: unknown = JSON.parse(raw ?? "{}");
		if (!isRecord(value)) return {};
		return Object.fromEntries(
			Object.entries(value).filter(
				(entry): entry is [string, string] => typeof entry[1] === "string",
			),
		);
	} catch {
		return {};
	}
}

const isText = (value: unknown): value is string => typeof value === "string";

function deviceId(): string {
	const saved = getLocalStorageItem<string | null>(
		SYNC_DEVICE_STORAGE,
		null,
		isText,
	);
	if (saved) return saved;
	const id = newReceipt();
	setLocalStorageItem(SYNC_DEVICE_STORAGE, id);
	return id;
}

export const newReceipt = () => crypto.randomUUID();

export function withoutReceipts(data: Snapshot): Snapshot {
	const { [RECEIPTS_KEY]: _receipts, ...progress } = data;
	return progress;
}

export function openCloud(remote: RemoteProgress): CloudCopy {
	const receipts = parseReceipts(remote.data[RECEIPTS_KEY]);
	return {
		version: remote.version,
		data: withoutReceipts(remote.data),
		receipts,
		receipt: receipts[deviceId()] ?? null,
	};
}

/** Dados prontos para o envio, com o recibo deste aparelho por último. */
export function stamp(
	data: Snapshot,
	receipts: Receipts,
	receipt: string,
): Snapshot {
	const id = deviceId();
	const others = Object.entries(receipts)
		.filter(([device]) => device !== id)
		.slice(1 - MAX_DEVICES);
	return {
		...data,
		[RECEIPTS_KEY]: JSON.stringify(
			Object.fromEntries([...others, [id, receipt]]),
		),
	};
}
