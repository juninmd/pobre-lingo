import { useEffect } from "react";
import { SYNC_RECEIVED_STORAGE } from "@/lib/cloudSync/config";
import { runSync } from "@/lib/cloudSync/session";
import { reloadPage } from "@/lib/pageReload";

const INTERVAL_MS = 5 * 60 * 1000;

/** Mantém o progresso em dia com a nuvem enquanto o app está aberto. */
export function useBackgroundSync() {
	useEffect(() => {
		const tick = async (quiet: boolean) => {
			const status = (await runSync({ quiet }))?.status;
			// O estado em memória fica velho depois de receber dados da nuvem.
			if (status === "pulled" || status === "merged") reloadPage();
		};
		// Outra aba recebeu dados: o que esta tem na memória ficou velho e, se
		// gravado, apagaria o que chegou. Recarrega já ou ao voltar para ela.
		let stale = false;
		const isVisible = () => document.visibilityState === "visible";
		const onStorage = (event: StorageEvent) => {
			if (event.key !== SYNC_RECEIVED_STORAGE || !event.newValue) return;
			if (isVisible()) stale = true;
			else reloadPage();
		};
		// Juntar recarrega a tela, então quem tem estudo novo aqui só junta ao
		// abrir ou voltar para o app; as outras rodadas são discretas.
		const onVisibility = () => {
			if (stale) return reloadPage();
			void tick(!isVisible());
		};
		const onOnline = () => void tick(true);
		void tick(false);
		window.addEventListener("online", onOnline);
		window.addEventListener("storage", onStorage);
		document.addEventListener("visibilitychange", onVisibility);
		const timer = window.setInterval(() => {
			if (document.visibilityState === "visible") void tick(true);
		}, INTERVAL_MS);
		return () => {
			window.removeEventListener("online", onOnline);
			window.removeEventListener("storage", onStorage);
			document.removeEventListener("visibilitychange", onVisibility);
			window.clearInterval(timer);
		};
	}, []);
}
