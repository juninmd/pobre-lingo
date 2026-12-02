import { type DivisionId, divisionIndex } from "./divisions";

/** Rivais simulados: a liga funciona sozinha, sem depender de outras pessoas. */
export type Ghost = {
	id: string;
	name: string;
	initial: string;
	targetXp: number;
	/** Quanto mais alto, mais XP o rival deixa para o fim da semana. */
	curve: number;
};

export const GHOST_COUNT = 9;
const MIN_BASE = 180;
const MAX_BASE = 20_000;

const NAMES = [
	"Ana",
	"Bruno",
	"Carla",
	"Diego",
	"Elisa",
	"Felipe",
	"Gabriela",
	"Hugo",
	"Isabela",
	"João",
	"Karina",
	"Lucas",
	"Marina",
	"Nicolas",
	"Olívia",
	"Pedro",
	"Rafaela",
	"Samuel",
	"Tatiana",
	"Vinícius",
	"Yasmin",
	"Alice",
	"Caio",
	"Larissa",
	"Miguel",
	"Sofia",
	"Thiago",
	"Beatriz",
];

/** FNV-1a: muda a liga a cada semana e divisão, sem aleatoriedade real. */
function hash(text: string): number {
	let value = 0x811c9dc5;
	for (let i = 0; i < text.length; i++) {
		value ^= text.charCodeAt(i);
		value = Math.imul(value, 0x01000193);
	}
	return value >>> 0;
}

function mulberry32(seed: number): () => number {
	let state = seed >>> 0;
	return () => {
		state = (state + 0x6d2b79f5) >>> 0;
		let t = state;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

const clamp = (value: number, min: number, max: number) =>
	Math.min(max, Math.max(min, value));

export type GhostOptions = {
	weekKey: string;
	divisionId: DivisionId;
	/** XP do aluno na semana anterior: calibra a dificuldade do grupo. */
	referenceXp: number;
	count?: number;
};

export function buildGhosts({
	weekKey,
	divisionId,
	referenceXp,
	count = GHOST_COUNT,
}: GhostOptions): Ghost[] {
	const seed = hash(`${weekKey}:${divisionId}`);
	const random = mulberry32(seed);
	const pool = [...NAMES];
	// Fisher-Yates com o PRNG da semana: mesmos nomes para o mesmo grupo.
	for (let i = pool.length - 1; i > 0; i--) {
		const j = Math.floor(random() * (i + 1));
		[pool[i], pool[j]] = [pool[j], pool[i]];
	}
	const base =
		clamp(referenceXp, MIN_BASE, MAX_BASE) *
		(1 + divisionIndex(divisionId) * 0.32);
	return Array.from({ length: count }, (_, index) => {
		const name = pool[index % pool.length];
		const factor = 0.35 + random() * 1.55;
		return {
			id: `ghost-${weekKey}-${index}`,
			name,
			initial: name.slice(0, 1).toUpperCase(),
			targetXp: Math.round(base * factor),
			curve: 0.75 + random() * 0.85,
		};
	});
}

/** XP do rival no instante atual: cresce durante a semana e para no alvo. */
export function ghostXpAt(ghost: Ghost, progress: number): number {
	const safe = clamp(progress, 0, 1);
	return Math.round(ghost.targetXp * safe ** ghost.curve);
}
