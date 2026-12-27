import { beforeEach, describe, expect, it } from "vitest";
import { collectBackupData } from "@/lib/backup";
import {
	card,
	cardIds,
	editCards,
	LOG,
	read,
	seconds,
	settleBoth,
	startEqual,
	study,
	write,
} from "@/test-utils/syncWorld";
import { hashData, loadMeta, saveMeta } from "./meta";
import { RECEIPTS_KEY } from "./receipts";

describe("dados salvos por versões anteriores do app", () => {
	beforeEach(() => localStorage.clear());

	/** Antes, o aparelho só guardava a versão e o hash. */
	const forgetBase = () => {
		expect(loadMeta()).not.toBeNull();
		for (const key of ["plsync_base", "plsync_pending", "plsync_device"]) {
			localStorage.removeItem(key);
		}
	};

	it("quem já sincronizava soma certo na primeira vez após atualizar", async () => {
		const w = await startEqual();
		await w.on("celular", forgetBase);
		await w.on("pc", forgetBase);
		await w.on("celular", () => study(300));
		await w.sync("celular");
		await w.sync("pc");
		await w.on("pc", () => study(900));
		await settleBoth(w);
		await w.on("pc", () => expect(seconds()).toBe(1800));
	});

	it("sem saber a base, junta os cartões e nunca conta tempo em dobro", async () => {
		const w = await startEqual();
		await w.on("celular", () => {
			forgetBase();
			editCards((c) => [...c, card("river")]);
			study(300);
		});
		await w.on("pc", () => {
			forgetBase();
			editCards((c) => [...c, card("cloud")]);
			study(900);
		});
		await settleBoth(w);
		await w.on("celular", () => {
			expect(cardIds()).toEqual(["apple", "cloud", "house", "river"]);
			expect(seconds()).toBe(1500);
		});
	});

	it("aceita registro sem dias e descarta cartão que o app não consegue abrir", async () => {
		const w = await startEqual();
		await w.on("celular", () => {
			write(LOG, { wordsRead: 5 });
			editCards((c) => [...c, { id: "quebrado" }, card("river")]);
		});
		await w.on("pc", () => {
			study(900);
			editCards((c) => [...c, card("cloud")]);
		});
		await settleBoth(w);
		await w.on("pc", () => {
			expect(cardIds()).toEqual(["apple", "cloud", "house", "river"]);
			expect(seconds()).toBe(1500);
			expect(read(LOG).wordsRead).toBe(5);
		});
	});

	it("aparelho que veio da versão antiga não traz de volta o que foi apagado", async () => {
		const w = await startEqual();
		// A versão antiga guardava os recibos junto do progresso ao baixar.
		await w.on("pc", () => {
			forgetBase();
			const receipts = w.cloud()?.data[RECEIPTS_KEY] as string;
			localStorage.setItem(RECEIPTS_KEY, receipts);
			saveMeta({
				version: w.cloud()?.version as number,
				hash: hashData(collectBackupData()),
			});
		});
		await w.on("celular", () =>
			editCards((all) => all.filter((c) => c.id !== "house")),
		);
		await w.sync("celular");
		await settleBoth(w);
		await w.on("pc", () => expect(cardIds()).toEqual(["apple"]));
	});
});
