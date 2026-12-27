import { collectBackupData, parseBackup, restoreBackup } from "@/lib/backup";
import { setLocalStorageItem } from "@/lib/localStorage";
import { saveBase } from "./ancestor";
import type { RemoteProgress } from "./client";
import { SYNC_RECEIVED_STORAGE } from "./config";
import { mergeSnapshots, type Snapshot } from "./merge";
import { hashData, saveMeta } from "./meta";
import { type CloudCopy, openCloud, withoutReceipts } from "./receipts";

export const isEmpty = (data: Snapshot) => Object.keys(data).length === 0;
export const same = (a: Snapshot, b: Snapshot) => hashData(a) === hashData(b);
/** O progresso guardado neste aparelho agora. */
export const collect = (): Snapshot => withoutReceipts(collectBackupData());

/** Dados da nuvem passam pela mesma validação de um arquivo de backup. */
export function readCloud(
	remote: RemoteProgress,
	local: Snapshot,
): CloudCopy | null {
	const cloud = openCloud(remote);
	const parsed = parseBackup(JSON.stringify(cloud.data));
	if (!parsed.ok) return null;
	const data = { ...parsed.entries };
	// Valor corrompido na nuvem: fica o deste aparelho.
	for (const key of parsed.skipped) {
		if (local[key] !== undefined) data[key] = local[key];
	}
	return { ...cloud, data };
}

/**
 * Aplica o resultado aqui e registra a versão. `sent` é o que este aparelho
 * tinha quando a troca começou: o que foi estudado durante a espera pela rede
 * entra por cima e sobe na próxima vez. Falha ao gravar deixa tudo como estava.
 */
export function settle(
	sent: Snapshot,
	result: Snapshot,
	version: number,
): boolean {
	const now = collect();
	const next = same(now, sent)
		? result
		: (mergeSnapshots(sent, now, result) ?? { ...result, ...now });
	const received = !same(next, now);
	if (received && !restoreBackup(next).ok) return false;
	saveMeta({ version, hash: hashData(result) });
	saveBase(version, result);
	// Outra aba aberta precisa recarregar antes de gravar por cima (useBackgroundSync).
	if (received) setLocalStorageItem(SYNC_RECEIVED_STORAGE, version);
	return true;
}
