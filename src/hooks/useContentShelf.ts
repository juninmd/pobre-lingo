import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CONTENT_AVAILABLE, fetchContentPack } from "@/lib/contentPacks/client";
import {
	applyServerPack,
	type ContentCache,
	loadCache,
	saveCache,
	shelfFromCache,
} from "@/lib/contentPacks/store";

export type ShelfSource = "starter" | "cache" | "server";
export type ShelfStatus = "idle" | "loading" | "offline";

/** Bundle primeiro, cache depois, servidor por cima — nessa ordem. */
export function useContentShelf() {
	const [cache, setCache] = useState<ContentCache | null>(() => loadCache());
	const [source, setSource] = useState<ShelfSource>(() =>
		loadCache() ? "cache" : "starter",
	);
	const [status, setStatus] = useState<ShelfStatus>("idle");
	const cacheRef = useRef(cache);
	cacheRef.current = cache;

	const refresh = useCallback(async () => {
		if (!CONTENT_AVAILABLE) return;
		setStatus("loading");
		try {
			const pack = await fetchContentPack(cacheRef.current?.version ?? 0);
			const next = applyServerPack(cacheRef.current, pack);
			saveCache(next);
			setCache(next);
			setSource("server");
			setStatus("idle");
		} catch {
			setStatus("offline");
		}
	}, []);

	useEffect(() => {
		void refresh();
	}, [refresh]);

	const pack = useMemo(() => shelfFromCache(cache), [cache]);
	return {
		items: pack.items,
		version: pack.version,
		source,
		status,
		refresh,
	};
}
