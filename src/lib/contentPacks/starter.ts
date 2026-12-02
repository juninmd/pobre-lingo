import pack from "../../../content/starter-pack.json";
import {
	type ContentItem,
	type ContentPack,
	isContentItem,
	parsePack,
} from "./types";

const items = (pack.items as unknown[]).filter(isContentItem);

/** Pacote que viaja no bundle: a prateleira nunca abre vazia, mesmo offline. */
export const STARTER_PACK: ContentPack = parsePack({
	version: pack.version,
	items,
}) ?? { version: 1, items: [] };

export const STARTER_BY_ID = new Map<string, ContentItem>(
	STARTER_PACK.items.map((item) => [item.id, item]),
);
