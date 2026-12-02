import { getLocalStorageItem, setLocalStorageItem } from "@/lib/localStorage";
import { isRecord } from "@/lib/storageGuards";
import { STARTER_PACK } from "./starter";
import {
	CONTENT_LIMIT,
	type ContentItem,
	type ContentPack,
	isContentItem,
} from "./types";

const KEY = "pobrelingo_content_cache";
const TTL_MS = 24 * 60 * 60 * 1000;

export type ContentCache = ContentPack & { fetchedAt: string };

const isCache = (value: unknown): value is ContentCache =>
	isRecord(value) &&
	typeof value.version === "number" &&
	Number.isSafeInteger(value.version) &&
	typeof value.fetchedAt === "string" &&
	Array.isArray(value.items) &&
	value.items.every(isContentItem);

export function loadCache(): ContentCache | null {
	const value = getLocalStorageItem<unknown>(KEY, null);
	return isCache(value) ? value : null;
}

export function saveCache(cache: ContentCache): void {
	setLocalStorageItem(KEY, cache);
}

/** O item do pacote de cima vence; a versão nunca anda para trás. */
export function mergePacks(base: ContentPack, top: ContentPack): ContentPack {
	const items = new Map<string, ContentItem>();
	for (const item of base.items) items.set(item.id, item);
	for (const item of top.items) items.set(item.id, item);
	return {
		version: Math.max(base.version, top.version),
		items: [...items.values()].slice(0, CONTENT_LIMIT),
	};
}

/** Cache antigo + bundle novo: o que veio no app preenche e vence em conflito. */
export function shelfFromCache(cache: ContentCache | null): ContentPack {
	if (!cache) return STARTER_PACK;
	const starterIsNewer = STARTER_PACK.version > cache.version;
	return starterIsNewer
		? mergePacks(cache, STARTER_PACK)
		: mergePacks(STARTER_PACK, cache);
}

export function isStale(cache: ContentCache, now = Date.now()): boolean {
	const fetched = new Date(cache.fetchedAt).getTime();
	return !Number.isFinite(fetched) || now - fetched > TTL_MS;
}

/** Aplica um pacote da API ao cache e devolve o cache novo. */
export function applyServerPack(
	cache: ContentCache | null,
	pack: ContentPack,
	now: Date = new Date(),
): ContentCache {
	const current = cache ?? { ...STARTER_PACK, fetchedAt: now.toISOString() };
	// Servidor atrasado (rollback) não apaga conteúdo mais novo do aparelho.
	const merged =
		pack.version >= current.version
			? mergePacks(current, pack)
			: { version: current.version, items: current.items };
	return { ...merged, fetchedAt: now.toISOString() };
}
