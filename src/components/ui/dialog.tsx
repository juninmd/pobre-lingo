import { Dialog as SonidoDialog } from "@juninmd/sonido";
import type * as React from "react";

/**
 * Diálogo do Sonido em partes, sobre `<dialog>` nativo: foco preso, Esc e
 * clique no fundo fecham, e o X do canto já vem com o rótulo em português.
 * Para um diálogo que não pode ser fechado, controle `open` e passe
 * `showClose={false}` no `DialogContent`.
 */
interface DialogProps {
	open?: boolean;
	defaultOpen?: boolean;
	onOpenChange?: (open: boolean) => void;
	children?: React.ReactNode;
}

function Dialog(props: DialogProps) {
	return <SonidoDialog {...props} />;
}

const DialogTrigger = SonidoDialog.Trigger;
const DialogClose = SonidoDialog.Close;
const DialogContent = SonidoDialog.Content;
const DialogHeader = SonidoDialog.Header;
const DialogTitle = SonidoDialog.Title;
const DialogDescription = SonidoDialog.Description;
const DialogFooter = SonidoDialog.Footer;

export {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
};
