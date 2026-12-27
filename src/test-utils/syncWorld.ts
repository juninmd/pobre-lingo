import { expect } from "vitest";
import type {
	PutResult,
	RemoteProgress,
	SyncClient,
} from "@/lib/cloudSync/client";
import { syncNow } from "@/lib/cloudSync/engine";

/**
 * Celular e computador de verdade: cada um com o próprio armazenamento, os
 * dois falando com o mesmo servidor (regra de versão igual à da API).
 */
export type Fault = "none" | "lostResponse" | "neverArrives";

export function world() {
	let cloud: RemoteProgress | null = null;
	const storages = new Map<string, Record<string, string>>();
	const server = {
		fault: "none" as Fault,
		onPut: null as (() => void) | null,
	};

	const client: SyncClient = {
		get: async () => structuredClone(cloud),
		async put(data, baseVersion): Promise<PutResult> {
			server.onPut?.();
			if (server.fault === "neverArrives") throw new TypeError("offline");
			if ((cloud?.version ?? 0) !== baseVersion) {
				return { ok: false, current: structuredClone(cloud) };
			}
			const version = baseVersion + 1;
			cloud = { data, version, updatedAt: "2026-01-01T00:00:00Z" };
			if (server.fault === "lostResponse") throw new TypeError("offline");
			return { ok: true, version, updatedAt: cloud.updatedAt };
		},
		async remove() {
			cloud = null;
		},
	};

	async function on<T>(device: string, act: () => T | Promise<T>): Promise<T> {
		localStorage.clear();
		for (const [k, v] of Object.entries(storages.get(device) ?? {})) {
			localStorage.setItem(k, v);
		}
		try {
			return await act();
		} finally {
			storages.set(device, { ...localStorage });
		}
	}
	const sync = (device: string) => on(device, () => syncNow(client));
	return { on, sync, server, client, cloud: () => cloud };
}

export const DAY = "2026-12-20";
export const read = (key: string) =>
	JSON.parse(localStorage.getItem(key) ?? "null");
export const write = (key: string, value: unknown) =>
	localStorage.setItem(key, JSON.stringify(value));

export const card = (id: string, extra: Record<string, unknown> = {}) => ({
	id,
	source: "vocabulary",
	front: id,
	back: `${id} (pt)`,
	repetitions: 0,
	easeFactor: 2.5,
	intervalDays: 0,
	dueAt: "2026-12-20T10:00:00.000Z",
	lapses: 0,
	createdAt: "2026-12-01T10:00:00.000Z",
	...extra,
});
export const reviewed = (id: string, at: string, repetitions = 1) =>
	card(id, { lastReviewedAt: at, repetitions, intervalDays: 3 });

export const CARDS = "pobrelingo_srs_cards";
export const LOG = "pobrelingo_study_log";
export const cardIds = () =>
	read(CARDS)
		.map((c: { id: string }) => c.id)
		.sort();
export const setCards = (...cards: object[]) => write(CARDS, cards);
export const editCards = (edit: (cards: { id: string }[]) => object[]) =>
	write(CARDS, edit(read(CARDS)));
export const study = (seconds: number, kind = "reading", day = DAY) => {
	const log = read(LOG) ?? { days: {}, wordsRead: 0 };
	log.days[day] ??= {};
	log.days[day][kind] = (log.days[day][kind] ?? 0) + seconds;
	write(LOG, log);
};
export const seconds = (kind = "reading", day = DAY) =>
	read(LOG).days[day]?.[kind] ?? 0;

/** Os dois aparelhos começam iguais, com 2 cartões e 10 min de leitura. */
export async function startEqual() {
	const w = world();
	await w.on("celular", () => {
		setCards(card("apple"), card("house"));
		study(600);
		write("pl_xp", 100);
	});
	await w.sync("celular");
	await w.sync("pc");
	return w;
}
export type World = Awaited<ReturnType<typeof startEqual>>;

/** Sincroniza os dois até ninguém ter novidade e confere que ficaram iguais. */
export async function settleBoth(w: World) {
	for (const device of ["celular", "pc", "celular", "pc"]) await w.sync(device);
	const progress = () =>
		Object.fromEntries(
			Object.entries({ ...localStorage })
				.filter(([k]) => !k.startsWith("plsync_"))
				.sort(),
		);
	const phone = await w.on("celular", progress);
	expect(await w.on("pc", progress)).toEqual(phone);
}
