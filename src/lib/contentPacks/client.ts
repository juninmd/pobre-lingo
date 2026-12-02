import { API_URL } from "@/lib/cloudSync/config";
import { type ContentPack, parsePack } from "./types";

export const CONTENT_AVAILABLE = API_URL !== "";
const TIMEOUT_MS = 8_000;

/** Só o que mudou desde `since`: o pacote completo tem no máximo 500 itens. */
export async function fetchContentPack(
	since: number,
	fetchFn: typeof fetch = (...args) => fetch(...args),
): Promise<ContentPack> {
	if (!CONTENT_AVAILABLE) return { version: since, items: [] };
	const controller = new AbortController();
	const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
	try {
		const res = await fetchFn(`${API_URL}/v1/content?since=${since}`, {
			signal: controller.signal,
		});
		if (!res.ok) throw new Error(`API respondeu ${res.status}`);
		const pack = parsePack(await res.json());
		if (!pack) throw new Error("pacote inválido");
		return pack;
	} finally {
		clearTimeout(timer);
	}
}
