import { AlertDialog } from "@juninmd/sonido";

interface RestoreChoiceDialogProps {
	open: boolean;
	onCancel: () => void;
	onReplace: () => void;
	/** Ausente quando o backup tem algo que não dá para somar. */
	onMerge?: () => void;
}

/** O arquivo e o aparelho têm progresso diferente: a pessoa decide o que acontece com o daqui. */
export function RestoreChoiceDialog({
	open,
	onCancel,
	onReplace,
	onMerge,
}: RestoreChoiceDialogProps) {
	return (
		<AlertDialog open={open} onOpenChange={(next) => !next && onCancel()}>
			<AlertDialog.Content>
				<AlertDialog.Header>
					<AlertDialog.Title>Este aparelho já tem progresso</AlertDialog.Title>
					<AlertDialog.Description>
						{onMerge &&
							"Juntar mantém o que você estudou aqui e acrescenta o que está no arquivo. "}
						Substituir apaga o progresso daqui e deixa só o do arquivo. Não dá
						para desfazer.
					</AlertDialog.Description>
				</AlertDialog.Header>
				<AlertDialog.Footer className="flex-wrap">
					<AlertDialog.Cancel>Cancelar</AlertDialog.Cancel>
					<AlertDialog.Action
						variant="danger"
						appearance="outline"
						onClick={onReplace}
					>
						Substituir
					</AlertDialog.Action>
					{onMerge && (
						<AlertDialog.Action onClick={onMerge}>Juntar</AlertDialog.Action>
					)}
				</AlertDialog.Footer>
			</AlertDialog.Content>
		</AlertDialog>
	);
}
