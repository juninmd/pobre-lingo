import { findAncestor, forgetSend, rememberSend } from "./ancestor";
import { ApiError, type RemoteProgress, type SyncClient } from "./client";
import { collect, isEmpty, readCloud, same, settle } from "./device";
import { mergeSnapshots, type Snapshot } from "./merge";
import { loadMeta, loadSyncKey } from "./meta";
import type { SyncOptions, SyncOutcome } from "./outcome";
import { type CloudCopy, newReceipt, openCloud, stamp } from "./receipts";

export type { SyncOptions, SyncOutcome } from "./outcome";

const MAX_ATTEMPTS = 4;
const FAILED: SyncOutcome = { status: "error", offline: false };

type Sent =
	| { ok: true; version: number }
	| { ok: false; current: RemoteProgress | null };

/** Envia com recibo; envio recusado sai da lista dos que esperam resposta. */
async function send(
	client: SyncClient,
	local: Snapshot,
	data: Snapshot,
	cloud: CloudCopy | null,
): Promise<Sent | null> {
	const receipt = newReceipt();
	if (!rememberSend(receipt, local, cloud?.receipt ?? null)) return null;
	try {
		const result = await client.put(
			stamp(data, cloud?.receipts ?? {}, receipt),
			cloud?.version ?? 0,
		);
		if (!result.ok) forgetSend(receipt);
		return result;
	} catch (error) {
		if (error instanceof ApiError && error.status < 500) forgetSend(receipt);
		throw error;
	}
}

async function reconcile(
	client: SyncClient,
	{ quiet = false }: SyncOptions,
): Promise<SyncOutcome> {
	const key = loadSyncKey();
	// Desconectou ou trocou de código durante a espera: esta rodada não vale mais.
	const abandoned = () => loadSyncKey() !== key;
	let remote = await client.get();
	for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
		if (abandoned()) return FAILED;
		const local = collect();
		if (isEmpty(local)) {
			// Nunca sobe um estado vazio (ex.: logo após apagar o progresso).
			const nothingNew = !remote || remote.version === loadMeta()?.version;
			if (nothingNew) return { status: "synced" };
		}
		const cloud = remote && readCloud(remote, local);
		if (remote && !cloud) return FAILED;

		const base =
			cloud && !isEmpty(local) ? findAncestor(loadMeta(), local, cloud) : null;
		const merged = cloud ? mergeSnapshots(base, local, cloud.data) : local;
		if (!merged) {
			return { status: "conflict", remote: remote as RemoteProgress };
		}
		const receives = !same(merged, local);
		if (cloud && same(merged, cloud.data)) {
			if (!settle(local, merged, cloud.version)) return FAILED;
			return { status: receives ? "pulled" : "synced" };
		}
		if (quiet && receives) return { status: "deferred" };

		const result = await send(client, local, merged, cloud);
		if (!result || abandoned()) return FAILED;
		if (result.ok) {
			if (!settle(local, merged, result.version)) return FAILED;
			return { status: receives ? "merged" : "pushed" };
		}
		// Outro aparelho gravou entre a leitura e a escrita: junta de novo.
		remote = result.current;
	}
	return FAILED;
}

async function guarded(run: () => Promise<SyncOutcome>): Promise<SyncOutcome> {
	try {
		return await run();
	} catch (error) {
		return { status: "error", offline: !(error instanceof ApiError) };
	}
}

/** Reconcilia local e nuvem; erros de rede viram `error`, nunca exceção. */
export const syncNow = (client: SyncClient, options: SyncOptions = {}) =>
	guarded(() => reconcile(client, options));

/** Resolve um conflito mantendo os dados deste aparelho. */
export const keepLocal = (client: SyncClient, remote: RemoteProgress) =>
	guarded(async () => {
		const local = collect();
		if (isEmpty(local)) return FAILED;
		const result = await send(client, local, local, openCloud(remote));
		if (!result) return FAILED;
		if (!result.ok) {
			return result.current
				? { status: "conflict", remote: result.current }
				: FAILED;
		}
		return settle(local, local, result.version) ? { status: "pushed" } : FAILED;
	});

/** Resolve um conflito trazendo os dados da nuvem. */
export function keepRemote(remote: RemoteProgress): SyncOutcome {
	const local = collect();
	const cloud = readCloud(remote, local);
	if (!cloud || !settle(local, cloud.data, cloud.version)) return FAILED;
	return { status: "pulled" };
}
