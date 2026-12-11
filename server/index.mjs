import { createServer } from "node:http";
import { createApp } from "./app.mjs";
import { createContentStore } from "./contentStore.mjs";
import { createPgStore } from "./store.mjs";

const {
	DATABASE_URL,
	PORT = "3000",
	ALLOWED_ORIGIN = "*",
	TRUSTED_PROXY_HOPS = "1",
} = process.env;
if (!DATABASE_URL) {
	console.error("DATABASE_URL não definida");
	process.exit(1);
}
if (process.env.NODE_ENV === "production" && ALLOWED_ORIGIN === "*") {
	// Padrão de desenvolvimento: qualquer origem pode chamar a API. Em
	// produção, ALLOWED_ORIGIN deve ser a origem do front publicado (#285).
	console.warn(
		"ALLOWED_ORIGIN não definida em produção: API aceita qualquer origem (CORS *).",
	);
}

const store = createPgStore(DATABASE_URL);
await store.init();
const content = await createContentStore(DATABASE_URL);
await content.init();

const server = createServer(
	createApp({
		store,
		content,
		allowedOrigin: ALLOWED_ORIGIN,
		trustedProxyHops: Math.max(1, Number(TRUSTED_PROXY_HOPS) || 1),
	}),
);
server.listen(Number(PORT), () =>
	console.log(`pobre-lingo-api na porta ${PORT}`),
);

const shutdown = () => {
	server.close(() =>
		Promise.all([store.close(), content.close()]).finally(() =>
			process.exit(0),
		),
	);
};
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
