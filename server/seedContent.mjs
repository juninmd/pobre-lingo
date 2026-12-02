import { readFile } from "node:fs/promises";
import { isValidItem, sanitizeItem } from "./content.mjs";
import { createContentStore } from "./contentStore.mjs";

const packUrl = new URL("../content/starter-pack.json", import.meta.url);
const { DATABASE_URL } = process.env;
if (!DATABASE_URL) {
	console.error("DATABASE_URL não definida");
	process.exit(1);
}

const pack = JSON.parse(await readFile(packUrl, "utf8"));
const items = (pack.items ?? []).filter(isValidItem).map(sanitizeItem);
const skipped = (pack.items ?? []).length - items.length;
if (items.length === 0) {
	console.error("nenhum item válido no pacote");
	process.exit(1);
}

const store = await createContentStore(DATABASE_URL);
await store.init();
const current = await store.version();
const version = Math.max(current + 1, Number(pack.version) || 1);
await store.upsertMany(items, version);
const total = await store.version();
console.log(
	`conteúdo: ${items.length} itens gravados na versão ${version} (banco na ${total})${skipped ? `, ${skipped} inválidos ignorados` : ""}`,
);
await store.close();
