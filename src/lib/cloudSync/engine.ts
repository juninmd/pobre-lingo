import { collectBackupData, parseBackup, restoreBackup } from "@/lib/backup";
import { ApiError, type RemoteProgress, type SyncClient } from "./client";
import { hashData, loadMeta, saveMeta } from "./meta";

export type SyncOutcome =
	| { status: "synced" }
	| { status: "pushed" }
	| { status: "pulled" }
	| { status: "conflict"; remote: RemoteProgress }
	| { status: "error"; offline: boolean };

const isEmpty = (data: Record<string, string>) =>
	Object.keys(data).length === 0;

/** Maior campo numérico (`updatedAt`, depois XP) decide; sem critério, null. */
function pickNewer(local: string, remote: string): string | null {
	let a: unknown, b: unknown;
	try {
		a = JSON.parse(local);
		b = JSON.parse(remote);
	} catch {
		return null;
	}
	if (!a || typeof a !== "object" || !b || typeof b !== "object") return null;
	const ao = a as Record<string, unknown>;
	const bo = b as Record<string, unknown>;
	for (const field of ["updatedAt", "xp", "totalXp"]) {
		const av = ao[field];
		const bv = bo[field];
		if (typeof av === "number" && typeof bv === "number" && av !== bv) {
			return av > bv ? local : remote;
		}
	}
	return null;
}

/**
 * Merge conservador por chave (#285): união das chaves; mesma chave com
 * valores diferentes só é resolvida quando dá para comparar `updatedAt`/XP.
 * Qualquer ambiguidade devolve null e o chamador cai no conflito manual
 * (keepLocal/keepRemote) — nunca inventa um vencedor.
 */
export function mergeProgressData(
	local: Record<string, string>,
	remote: Record<string, string>,
): Record<string, string> | null {
	const merged: Record<string, string> = {};
	for (const key of new Set([...Object.keys(local), ...Object.keys(remote)])) {
		const l = local[key];
		const r = remote[key];
		if (l === undefined) merged[key] = r as string;
		else if (r === undefined || l === r) merged[key] = l;
		else {
			const picked = pickNewer(l, r);
			if (picked === null) return null;
			merged[key] = picked;
		}
	}
	return merged;
}

/** Aplica o resultado do merge ao localStorage pela mesma via do pull. */
function applyMerged(merged: Record<string, string>): boolean {
	if (hashData(collectBackupData()) === hashData(merged)) return true;
	const parsed = parseBackup(JSON.stringify(merged));
	if (!parsed.ok) return false;
	return restoreBackup(parsed.entries, localStorage, parsed.skipped).ok;
}

/** Envia o merge contra a versão remota, repetindo até 3 vezes em novo 409. */
async function pushWithMerge(
	client: SyncClient,
	local: Record<string, string>,
	remote: RemoteProgress,
): Promise<SyncOutcome> {
	let candidate = local;
	let base = remote;
	for (let attempt = 0; attempt < 3; attempt++) {
		const merged = mergeProgressData(candidate, base.data);
		if (!merged) return { status: "conflict", remote: base };
		const result = await client.put(merged, base.version);
		if (result.ok) {
			saveMeta({ version: result.version, hash: hashData(merged) });
			if (!applyMerged(merged)) return { status: "error", offline: false };
			return { status: "pushed" };
		}
		if (!result.current) return push(client, merged, 0);
		base = result.current;
		candidate = merged;
	}
	return { status: "conflict", remote: base };
}

async function push(
	client: SyncClient,
	data: Record<string, string>,
	baseVersion: number,
): Promise<SyncOutcome> {
	const result = await client.put(data, baseVersion);
	if (!result.ok) {
		// Outro aparelho gravou entre a leitura e a escrita.
		if (result.current) return { status: "conflict", remote: result.current };
		return push(client, data, 0);
	}
	saveMeta({ version: result.version, hash: hashData(data) });
	return { status: "pushed" };
}

function pull(remote: RemoteProgress): SyncOutcome {
	// Dados da nuvem passam pela mesma validação de um arquivo de backup.
	const parsed = parseBackup(JSON.stringify(remote.data));
	if (!parsed.ok) return { status: "error", offline: false };
	const restored = restoreBackup(parsed.entries, localStorage, parsed.skipped);
	if (!restored.ok) return { status: "error", offline: false };
	saveMeta({ version: remote.version, hash: hashData(collectBackupData()) });
	return { status: "pulled" };
}

async function reconcile(client: SyncClient): Promise<SyncOutcome> {
	const local = collectBackupData();
	const meta = loadMeta();
	const remote = await client.get();

	if (!remote) {
		return isEmpty(local) ? { status: "synced" } : push(client, local, 0);
	}
	if (!meta) {
		// Primeira conexão deste aparelho: sem dados locais, só baixa;
		// com dados nos dois lados, tenta o merge conservador (#285).
		return isEmpty(local) ? pull(remote) : pushWithMerge(client, local, remote);
	}
	const localChanged = hashData(local) !== meta.hash;
	if (remote.version !== meta.version) {
		return localChanged ? pushWithMerge(client, local, remote) : pull(remote);
	}
	// Nunca sobe um estado vazio (ex.: logo após apagar o progresso).
	if (!localChanged || isEmpty(local)) return { status: "synced" };
	return push(client, local, remote.version);
}

/** Reconcilia local e nuvem; erros de rede viram `error`, nunca exceção. */
export async function syncNow(client: SyncClient): Promise<SyncOutcome> {
	try {
		return await reconcile(client);
	} catch (error) {
		const offline = !(error instanceof ApiError);
		return { status: "error", offline };
	}
}

/** Resolve um conflito mantendo os dados deste aparelho. */
export async function keepLocal(
	client: SyncClient,
	remote: RemoteProgress,
): Promise<SyncOutcome> {
	try {
		const local = collectBackupData();
		if (isEmpty(local)) return { status: "error", offline: false };
		return await push(client, local, remote.version);
	} catch (error) {
		return { status: "error", offline: !(error instanceof ApiError) };
	}
}

/** Resolve um conflito trazendo os dados da nuvem. */
export const keepRemote = (remote: RemoteProgress): SyncOutcome => pull(remote);
