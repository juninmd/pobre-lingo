import { CEFR_LEVELS, type CEFRLevel } from "@/lib/cefr";

export const CONTENT_KINDS = [
	"false-friend",
	"collocation",
	"connector",
	"idiom",
	"pronunciation",
	"business",
] as const;

export type ContentKind = (typeof CONTENT_KINDS)[number];

export const KIND_LABELS: Record<ContentKind, string> = {
	"false-friend": "Falso amigo",
	collocation: "Combinação",
	connector: "Conector",
	idiom: "Expressão",
	pronunciation: "Pronúncia",
	business: "Trabalho",
};

export type ContentItem = {
	id: string;
	kind: ContentKind;
	level: CEFRLevel;
	title: string;
	body: {
		pt: string;
		en?: string;
		examples?: string[];
	};
};

export type ContentPack = {
	version: number;
	items: ContentItem[];
};

export const CONTENT_LIMIT = 500;

const isText = (value: unknown, max: number): value is string =>
	typeof value === "string" && value.trim().length > 0 && value.length <= max;

export function isContentItem(value: unknown): value is ContentItem {
	if (!value || typeof value !== "object") return false;
	const item = value as Record<string, unknown>;
	if (
		typeof item.id !== "string" ||
		!/^[a-z0-9-]{3,60}$/.test(item.id) ||
		!CONTENT_KINDS.includes(item.kind as ContentKind) ||
		!CEFR_LEVELS.includes(item.level as CEFRLevel) ||
		!isText(item.title, 120)
	) {
		return false;
	}
	const body = item.body as Record<string, unknown> | null;
	if (!body || !isText(body.pt, 2_000)) return false;
	if (body.en !== undefined && !isText(body.en, 500)) return false;
	if (
		body.examples !== undefined &&
		(!Array.isArray(body.examples) ||
			body.examples.length > 8 ||
			!body.examples.every((example) => isText(example, 300)))
	) {
		return false;
	}
	return true;
}

/** Pacote vindo da API entra como dado não confiável: item inválido é descartado. */
export function parsePack(value: unknown): ContentPack | null {
	if (!value || typeof value !== "object") return null;
	const pack = value as Record<string, unknown>;
	if (
		typeof pack.version !== "number" ||
		!Number.isSafeInteger(pack.version) ||
		pack.version < 0 ||
		!Array.isArray(pack.items)
	) {
		return null;
	}
	const items = pack.items.filter(isContentItem).slice(0, CONTENT_LIMIT);
	return { version: pack.version, items };
}
