import { type DivisionId, divisionById } from "./divisions";
import { buildGhosts, GHOST_COUNT, ghostXpAt } from "./ghosts";

export type Standing = {
	id: string;
	name: string;
	initial: string;
	xp: number;
	isUser: boolean;
};

export type LeagueZone = "promotion" | "safe" | "demotion";

export type StandingsSnapshot = {
	rows: Standing[];
	user: Standing;
	rank: number;
	total: number;
	promotionCount: number;
	demotionCount: number;
	zone: LeagueZone;
	/** Rival imediatamente acima, para mostrar quantos XP faltam. */
	nextRival: Standing | null;
};

const sortRows = (a: Standing, b: Standing) => {
	if (b.xp !== a.xp) return b.xp - a.xp;
	if (a.isUser !== b.isUser) return a.isUser ? -1 : 1;
	return a.name.localeCompare(b.name, "pt-BR");
};

export function buildStandings({
	weekKey,
	divisionId,
	referenceXp,
	userXp,
	progress,
}: {
	weekKey: string;
	divisionId: DivisionId;
	referenceXp: number;
	userXp: number;
	progress: number;
}): StandingsSnapshot {
	const division = divisionById(divisionId);
	const user: Standing = {
		id: "user",
		name: "Você",
		initial: "V",
		xp: Math.max(0, Math.round(userXp)),
		isUser: true,
	};
	const ghosts = buildGhosts({ weekKey, divisionId, referenceXp }).map(
		(ghost): Standing => ({
			id: ghost.id,
			name: ghost.name,
			initial: ghost.initial,
			xp: ghostXpAt(ghost, progress),
			isUser: false,
		}),
	);
	const rows = [user, ...ghosts].sort(sortRows);
	const rank = rows.findIndex((row) => row.isUser) + 1;
	const demoteFrom = rows.length - division.demote + 1;
	const zone: LeagueZone =
		division.promote > 0 && rank <= division.promote
			? "promotion"
			: division.demote > 0 && rank >= demoteFrom
				? "demotion"
				: "safe";
	return {
		rows,
		user,
		rank,
		total: GHOST_COUNT + 1,
		promotionCount: division.promote,
		demotionCount: division.demote,
		zone,
		nextRival: rank > 1 ? rows[rank - 2] : null,
	};
}
