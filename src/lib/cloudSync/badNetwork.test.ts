import { beforeEach, describe, expect, it } from "vitest";
import {
	read,
	seconds,
	settleBoth,
	startEqual,
	study,
} from "@/test-utils/syncWorld";
import { ApiError, type SyncClient } from "./client";
import { syncNow } from "./engine";
import { clearSyncState, saveSyncKey } from "./meta";

describe("rede ruim", () => {
	beforeEach(() => localStorage.clear());

	it("resposta perdida depois de gravar não conta o estudo em dobro", async () => {
		const w = await startEqual();
		await w.on("celular", () => study(300));
		w.server.fault = "lostResponse";
		expect((await w.sync("celular")).status).toBe("error");
		w.server.fault = "none";
		// O computador grava por cima antes de o celular voltar.
		await w.on("pc", () => study(900));
		await w.sync("pc");
		await w.on("celular", () => study(60));
		await settleBoth(w);
		await w.on("celular", () => expect(seconds()).toBe(600 + 300 + 900 + 60));
	});

	it("duas respostas perdidas seguidas também não", async () => {
		const w = await startEqual();
		for (const extra of [100, 200]) {
			await w.on("celular", () => study(extra));
			w.server.fault = "lostResponse";
			await w.sync("celular");
		}
		w.server.fault = "neverArrives";
		await w.on("celular", () => study(400));
		await w.sync("celular");
		w.server.fault = "none";
		await w.on("pc", () => study(1000));
		await settleBoth(w);
		await w.on("pc", () => expect(seconds()).toBe(600 + 700 + 1000));
	});

	it("envio que nunca chegou sobe inteiro na próxima vez", async () => {
		const w = await startEqual();
		await w.on("celular", () => study(300));
		w.server.fault = "neverArrives";
		await w.sync("celular");
		w.server.fault = "none";
		await w.on("pc", () => study(900));
		await settleBoth(w);
		await w.on("pc", () => expect(seconds()).toBe(1800));
	});

	it("o que foi estudado enquanto a rede respondia não se perde", async () => {
		const w = await startEqual();
		await w.on("pc", () => study(900));
		await w.sync("pc");
		await w.on("celular", () => study(300));
		w.server.onPut = () => study(45);
		expect((await w.sync("celular")).status).toBe("merged");
		w.server.onPut = null;
		await w.on("celular", () => expect(seconds()).toBe(1845));
		await settleBoth(w);
		await w.on("pc", () => expect(seconds()).toBe(1845));
	});

	it("resposta perdida seguida de várias quedas ainda é reconhecida", async () => {
		const w = await startEqual();
		await w.on("celular", () => study(300));
		w.server.fault = "lostResponse";
		await w.sync("celular");
		w.server.fault = "neverArrives";
		for (let i = 0; i < 6; i++) {
			await w.on("celular", () => study(5));
			await w.sync("celular");
		}
		w.server.fault = "none";
		await settleBoth(w);
		await w.on("pc", () => expect(seconds()).toBe(930));
	});

	it("desconectar no meio do envio não leva a base para o código novo", async () => {
		const w = await startEqual();
		await w.on("celular", async () => {
			saveSyncKey("a".repeat(32));
			study(60);
			w.server.onPut = () => clearSyncState();
			await syncNow(w.client);
			w.server.onPut = null;
			for (const key of ["plsync_meta", "plsync_base", "plsync_pending"]) {
				expect(localStorage.getItem(key)).toBeNull();
			}
		});
	});

	it("envio recusado pelo servidor não ocupa espaço no aparelho", async () => {
		const w = await startEqual();
		await w.on("celular", async () => {
			study(60);
			const tooBig: SyncClient = {
				...w.client,
				put: async () => {
					throw new ApiError(413);
				},
			};
			expect(await syncNow(tooBig)).toEqual({
				status: "error",
				offline: false,
			});
			expect(read("plsync_pending")).toEqual([]);
		});
	});

	it("estudos e quedas ao acaso terminam iguais e com a soma exata", async () => {
		// Gerador fixo: a mesma sequência a cada execução.
		let seed = 7;
		const random = (max: number) => {
			seed = (seed * 48271) % 2147483647;
			return seed % max;
		};
		const faults = ["none", "none", "lostResponse", "neverArrives"] as const;
		for (let round = 0; round < 60; round++) {
			localStorage.clear();
			const w = await startEqual();
			let total = 600;
			for (let step = 0; step < 14; step++) {
				const device = random(2) ? "celular" : "pc";
				if (random(2)) {
					const gain = 15 * (1 + random(3));
					total += gain;
					await w.on(device, () => study(gain));
				} else {
					w.server.fault = faults[random(faults.length)];
					await w.sync(device);
					w.server.fault = "none";
				}
			}
			await settleBoth(w);
			await w.on("pc", () => expect(seconds()).toBe(total));
		}
	});
});
