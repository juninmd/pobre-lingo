import type { RemoteProgress } from "./client";

export type SyncOutcome =
	| { status: "synced" }
	| { status: "pushed" }
	/** Este aparelho só recebeu dados. */
	| { status: "pulled" }
	/** Os dois lados tinham novidade e foram juntados. */
	| { status: "merged" }
	/** Há o que juntar, mas a pessoa está no meio de algo: fica para depois. */
	| { status: "deferred" }
	| { status: "conflict"; remote: RemoteProgress }
	| { status: "error"; offline: boolean };

export type SyncOptions = {
	/** Com estudo novo aqui, não junta agora: trocar os dados recarrega a tela. */
	quiet?: boolean;
};
