import { clientAddress } from "./clientAddress.mjs";
import { parseSince } from "./content.mjs";
import { createRateLimiter } from "./rateLimit.mjs";

/**
 * Conteúdo público e versionado. Sem login: o cliente manda a versão que já
 * tem e recebe só o que mudou, o que mantém o app offline-first.
 */
export function createContentRoutes({
	content,
	cors,
	send,
	limit = 60,
	trustedProxyHops = 1,
}) {
	const allow = createRateLimiter({ limit, windowMs: 60_000 });

	return async (req, res, pathname) => {
		if (pathname !== "/v1/content") return false;
		if (req.method !== "GET") {
			send(res, 405, { error: "method_not_allowed" }, cors);
			return true;
		}
		if (!content?.enabled) {
			send(res, 503, { error: "content_unavailable" }, cors);
			return true;
		}
		if (!allow(clientAddress(req, trustedProxyHops))) {
			send(res, 429, { error: "rate_limited" }, cors);
			return true;
		}
		const url = new URL(req.url ?? "/", "http://localhost");
		const since = parseSince(url.searchParams.get("since") ?? undefined);
		if (since === null) {
			send(res, 400, { error: "invalid_since" }, cors);
			return true;
		}
		try {
			const [version, items] = await Promise.all([
				content.version(),
				content.listSince(since),
			]);
			send(res, 200, { version, items }, cors);
		} catch (error) {
			console.error("content failed", error);
			send(res, 502, { error: "content_failed" }, cors);
		}
		return true;
	};
}
