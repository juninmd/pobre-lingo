import { Check, Download, ShieldAlert } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useStudyLog } from "@/hooks/useStudyLog";
import { downloadBackup } from "@/lib/backupDownload";
import {
	daysSinceBackup,
	lastBackupLabel,
	readBackupSnooze,
	readLastBackup,
	shouldRemindBackup,
	snoozeBackupReminder,
} from "@/lib/backupReminder";
import { CLOUD_SYNC_AVAILABLE } from "@/lib/cloudSync/config";
import { loadSyncKey } from "@/lib/cloudSync/meta";

/**
 * Lembrete gentil na aba Eu: o progresso vive só neste navegador, então um
 * backup de vez em quando evita perder a ofensiva ao limpar os dados.
 */
export function BackupReminderCard() {
	const log = useStudyLog();
	const [state, setState] = useState<"open" | "saved" | "hidden">("open");
	const studyDays = Object.values(log.days).filter((day) =>
		Object.values(day ?? {}).some((seconds) => (seconds ?? 0) > 0),
	).length;
	const lastBackup = readLastBackup();
	const remind = shouldRemindBackup({
		lastBackup,
		snoozedUntil: readBackupSnooze(),
		studyDays,
		cloudSync: CLOUD_SYNC_AVAILABLE && loadSyncKey() !== null,
	});

	if (state === "hidden" || (state === "open" && !remind)) return null;

	if (state === "saved") {
		return (
			<p
				role="status"
				className="flex items-center gap-2 rounded-xl bg-emerald-500/10 p-3 text-sm font-medium"
			>
				<Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />
				Backup baixado. Guarde o arquivo num lugar seguro (Drive, e-mail).
			</p>
		);
	}

	return (
		<Card className="glass-card border-amber-500/40">
			<CardContent className="p-4 sm:p-5 flex flex-col sm:flex-row gap-4 sm:items-center">
				<ShieldAlert
					className="h-8 w-8 shrink-0 text-amber-500"
					aria-hidden="true"
				/>
				<div className="flex-1 min-w-0 space-y-1">
					<h2 className="font-display font-bold">
						Proteja seus {studyDays} dias de estudo
					</h2>
					<p className="text-sm text-muted-foreground">
						Seu progresso fica só neste navegador. Se limpar os dados, perde
						tudo. Último backup: {lastBackupLabel(daysSinceBackup(lastBackup))}.
					</p>
				</div>
				<div className="flex gap-2">
					<Button
						className="gap-2"
						onClick={() => {
							downloadBackup();
							setState("saved");
						}}
					>
						<Download className="h-4 w-4" aria-hidden="true" />
						Baixar backup
					</Button>
					<Button
						variant="ghost"
						onClick={() => {
							snoozeBackupReminder();
							setState("hidden");
						}}
					>
						Agora não
					</Button>
				</div>
			</CardContent>
		</Card>
	);
}
