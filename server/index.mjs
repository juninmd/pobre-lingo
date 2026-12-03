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
