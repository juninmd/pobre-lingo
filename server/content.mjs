export const CONTENT_KINDS = [
	"false-friend",
	"collocation",
	"connector",
	"idiom",
	"pronunciation",
	"business",
];

export const CONTENT_LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];

export const MAX_ITEMS = 500;
export const MAX_TEXT = 2_000;

const isText = (value, max = MAX_TEXT) =>
	typeof value === "string" && value.trim().length > 0 && value.length <= max;

const isBody = (value) =>
	value &&
	typeof value === "object" &&
	!Array.isArray(value) &&
	isText(value.pt) &&
	(value.en === undefined || isText(value.en)) &&
	(value.examples === undefined ||
		(Array.isArray(value.examples) &&
			value.examples.length <= 8 &&
			value.examples.every((example) => isText(example, 300))));

/** O conteúdo é público, mas continua sendo entrada externa: valida tudo. */
export function isValidItem(value) {
	return Boolean(
		value &&
			typeof value === "object" &&
			typeof value.id === "string" &&
			/^[a-z0-9-]{3,60}$/.test(value.id) &&
			CONTENT_KINDS.includes(value.kind) &&
			CONTENT_LEVELS.includes(value.level) &&
			isText(value.title, 120) &&
			isBody(value.body),
	);
}

export function sanitizeItem(value) {
	return {
		id: value.id,
		kind: value.kind,
		level: value.level,
		title: value.title.trim(),
		body: {
			pt: value.body.pt.trim(),
			en: value.body.en?.trim(),
			examples: value.body.examples?.map((example) => example.trim()),
		},
	};
}

/** `since` inválido não vira 0 silencioso: o cliente precisa saber que errou. */
export function parseSince(raw) {
	if (raw === undefined || raw === null || raw === "") return 0;
	if (!/^\d{1,7}$/.test(String(raw))) return null;
	const value = Number(raw);
	return Number.isSafeInteger(value) ? value : null;
}
