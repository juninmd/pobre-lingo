import { SettingSwitch } from "@juninmd/sonido";
import { Check, Download, Upload } from "lucide-react";
import { type ChangeEvent, useRef, useState } from "react";
import { ResetProgressDialog } from "@/components/settings/ResetProgressDialog";
import { RestoreChoiceDialog } from "@/components/settings/RestoreChoiceDialog";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { useBackupRestore } from "@/hooks/useBackupRestore";
import {
	hasAnalyticsConsent,
	setAnalyticsConsent,
} from "@/lib/analyticsConsent";
import { downloadBackup } from "@/lib/backupDownload";
import {
	daysSinceBackup,
	lastBackupLabel,
	readLastBackup,
} from "@/lib/backupReminder";

export function DataSettingsCard() {
	const [exported, setExported] = useState(false);
	const [consent, setConsent] = useState(hasAnalyticsConsent);
	const fileInput = useRef<HTMLInputElement>(null);
	const [lastBackup, setLastBackup] = useState(readLastBackup);
	const restore = useBackupRestore();

	const handleExport = () => {
		downloadBackup();
		setExported(true);
		setLastBackup(readLastBackup());
	};

	const handleImport = (event: ChangeEvent<HTMLInputElement>) => {
		const file = event.target.files?.[0];
		event.target.value = "";
		if (file) void restore.open(file);
	};

	const handleConsent = (checked: boolean) => {
		setAnalyticsConsent(checked);
		setConsent(checked);
	};

	return (
		<Card className="glass-card">
			<CardHeader>
				<CardTitle className="flex items-center gap-2 text-lg">
					<Download className="h-5 w-5 text-primary" aria-hidden="true" />
					Seus dados
				</CardTitle>
				<CardDescription>
					Todo o seu progresso fica salvo apenas neste navegador. Exporte um
					backup para trocar de aparelho e restaure-o no novo.
				</CardDescription>
			</CardHeader>
			<CardContent className="space-y-5">
				<div className="flex flex-col sm:flex-row flex-wrap gap-3">
					<Button variant="outline" className="gap-2" onClick={handleExport}>
						{exported ? (
							<Check className="h-4 w-4 text-brand-aqua" aria-hidden="true" />
						) : (
							<Download className="h-4 w-4" aria-hidden="true" />
						)}
						{exported ? "Backup baixado" : "Exportar progresso"}
					</Button>
					<Button
						variant="outline"
						className="gap-2"
						onClick={() => fileInput.current?.click()}
					>
						<Upload className="h-4 w-4" aria-hidden="true" />
						Restaurar backup
					</Button>
					<input
						ref={fileInput}
						type="file"
						accept="application/json,.json"
						className="sr-only"
						aria-label="Arquivo de backup"
						onChange={handleImport}
					/>
					<RestoreChoiceDialog
						open={restore.choosing}
						onCancel={restore.cancel}
						onReplace={restore.replace}
						onMerge={restore.merge}
					/>
					<ResetProgressDialog />
				</div>
				<p className="text-sm text-muted-foreground">
					Último backup: {lastBackupLabel(daysSinceBackup(lastBackup))}
				</p>
				{restore.error && (
					<p role="alert" className="text-sm text-destructive">
						{restore.error}
					</p>
				)}
				{restore.notice && (
					<p role="status" className="text-sm text-muted-foreground">
						{restore.notice} Recarregando com o restante do backup…
					</p>
				)}
				<SettingSwitch
					label="Ajudar a melhorar o app"
					description="Grava sessões (LogRocket) para achar bugs. Textos digitados, o chat com o tutor e seus textos importados são ocultados. Desligado por padrão; vale a partir da próxima abertura do app."
					checked={consent}
					onChange={handleConsent}
				/>
			</CardContent>
		</Card>
	);
}
