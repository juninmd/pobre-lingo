import { AlertDialog } from "@juninmd/sonido";
import { AlertTriangle, Trash2 } from "lucide-react";
import { collectAppStorage } from "@/lib/backup";
import { hardNavigate } from "@/lib/pageReload";

export function ResetProgressDialog() {
	const handleReset = () => {
		for (const key of Object.keys(collectAppStorage())) {
			localStorage.removeItem(key);
		}
		hardNavigate("/");
	};

	return (
		<AlertDialog>
			<AlertDialog.Trigger variant="danger" appearance="outline">
				<Trash2 className="h-4 w-4" aria-hidden="true" />
				Apagar tudo
			</AlertDialog.Trigger>
			<AlertDialog.Content>
				<AlertDialog.Header>
					<AlertDialog.Title className="flex items-center gap-2">
						<AlertTriangle
							className="h-5 w-5 text-destructive"
							aria-hidden="true"
						/>
						Apagar todo o progresso?
					</AlertDialog.Title>
					<AlertDialog.Description>
						Ofensiva, XP, PobreCoins, conquistas, cards de revisão e caderninho
						serão perdidos. Não dá para desfazer.
					</AlertDialog.Description>
				</AlertDialog.Header>
				<AlertDialog.Footer>
					<AlertDialog.Cancel>Cancelar</AlertDialog.Cancel>
					<AlertDialog.Action variant="danger" onClick={handleReset}>
						Apagar tudo
					</AlertDialog.Action>
				</AlertDialog.Footer>
			</AlertDialog.Content>
		</AlertDialog>
	);
}
