import { useState } from "react";
import { collectBackupData, parseBackup, restoreBackup } from "@/lib/backup";
import { markBackupDone } from "@/lib/backupReminder";
import { mergeSnapshots, type Snapshot } from "@/lib/cloudSync/merge";
import { hardNavigate } from "@/lib/pageReload";
import { SKIPPED_NOTICE_MS, skippedMessage } from "@/lib/restoreNotice";

const goHome = () => hardNavigate("/");

/** O app grava isto sozinho ao abrir: num aparelho novo, não é progresso. */
const WRITTEN_BY_THE_APP = /^pobrelingo_(notification|srs_migrated)/;

/** O backup, junto com o que está aqui, é o próprio backup: nada daqui se perderia. */
const losesNothing = (merged: Snapshot, file: Snapshot) =>
	Object.keys(merged).every(
		(key) => WRITTEN_BY_THE_APP.test(key) || merged[key] === file[key],
	);

interface PendingRestore {
	file: Snapshot;
	/** O progresso daqui somado ao do arquivo; null se houver algo que não dá para somar. */
	merged: Snapshot | null;
	skipped: string[];
}

/** Restaura um arquivo de backup sem apagar em silêncio o que já foi estudado aqui. */
export function useBackupRestore() {
	const [pending, setPending] = useState<PendingRestore | null>(null);
	const [error, setError] = useState<string | null>(null);
	const [notice, setNotice] = useState<string | null>(null);

	const apply = (data: Snapshot, skipped: string[], sameAsFile: boolean) => {
		setPending(null);
		const restored = restoreBackup(data, localStorage, skipped);
		if (!restored.ok) return setError(restored.error);
		// Depois de juntar, o arquivo não tem mais tudo: o último backup continua o de antes.
		if (sameAsFile) markBackupDone();
		if (skipped.length === 0) return goHome();
		// A recarga acontece mesmo se a pessoa sair: o estado em memória ficou velho.
		setNotice(skippedMessage(skipped.length));
		setTimeout(goHome, SKIPPED_NOTICE_MS);
	};

	const open = async (file: File) => {
		setError(null);
		const text = await file.text().catch(() => null);
		if (text === null)
			return setError("Não foi possível ler o arquivo de backup.");
		const parsed = parseBackup(text);
		if (!parsed.ok) return setError(parsed.error);
		const { entries, skipped } = parsed;
		const merged = mergeSnapshots(null, collectBackupData(), entries);
		if (merged && losesNothing(merged, entries))
			return apply(entries, skipped, true);
		setPending({ file: entries, merged, skipped });
	};

	return {
		open,
		error,
		notice,
		choosing: pending !== null,
		cancel: () => setPending(null),
		replace: () => pending && apply(pending.file, pending.skipped, true),
		merge: pending?.merged
			? () => apply(pending.merged as Snapshot, pending.skipped, false)
			: undefined,
	};
}
