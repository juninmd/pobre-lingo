import { collectBackupData } from "@/lib/backup";
import { markBackupDone } from "@/lib/backupReminder";
import { localDay } from "@/lib/localDay";

/**
 * Baixa o backup em JSON e anota o dia. A marca é gravada depois de montar o
 * arquivo, para o backup levar só o progresso.
 */
export function downloadBackup(now: Date = new Date()): void {
	const blob = new Blob([JSON.stringify(collectBackupData(), null, 2)], {
		type: "application/json",
	});
	const url = URL.createObjectURL(blob);
	const link = document.createElement("a");
	link.href = url;
	link.download = `pobrelingo-backup-${localDay(now)}.json`;
	link.click();
	URL.revokeObjectURL(url);
	markBackupDone(now);
}
