import { createSyncClient } from "./client";
import { CLOUD_SYNC_AVAILABLE } from "./config";
import { type SyncOptions, type SyncOutcome, syncNow } from "./engine";
import { loadSyncKey } from "./meta";

type Round = { quiet: boolean; promise: Promise<SyncOutcome> };
let current: Round | null = null;

/** Duas abas abertas dividem o mesmo armazenamento: uma sincroniza por vez. */
const oneTabAtATime = (run: () => Promise<SyncOutcome>) =>
	typeof navigator !== "undefined" && navigator.locks
		? navigator.locks.request("plsync", run)
		: run();

/**
 * Sincroniza com o código salvo. Chamadas simultâneas compartilham a mesma
 * rodada; quem pede a junção completa espera a rodada discreta e faz a sua.
 */
export function runSync(
	options: SyncOptions = {},
): Promise<SyncOutcome> | null {
	const key = loadSyncKey();
	if (!CLOUD_SYNC_AVAILABLE || !key) return null;
	const quiet = options.quiet ?? false;
	if (current && (quiet || !current.quiet)) return current.promise;
	const start = () =>
		oneTabAtATime(() => syncNow(createSyncClient(key), { quiet }));
	const round: Round = {
		quiet,
		promise: (current ? current.promise.then(start) : start()).finally(() => {
			if (current === round) current = null;
		}),
	};
	current = round;
	return round.promise;
}
