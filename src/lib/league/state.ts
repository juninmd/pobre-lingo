import { getLocalStorageItem, setLocalStorageItem } from "@/lib/localStorage";
import { isRecord } from "@/lib/storageGuards";
import {
	DIVISIONS,
	type DivisionId,
	FIRST_DIVISION,
	nextDivision,
	previousDivision,
} from "./divisions";
import { buildStandings } from "./standings";
import { shiftWeekKey, weekWindow } from "./week";
import { weeklyXpAt } from "./xpLedger";

const KEY = "pobrelingo_league_state";
const MAX_HISTORY = 12;

export type LeagueWeekResult = {
	weekKey: string;
	divisionId: DivisionId;
	rank: number;
	xp: number;
	promoted: boolean;
	demoted: boolean;
};

export type LeagueState = {
	divisionId: DivisionId;
	weekKey: string;
	history: LeagueWeekResult[];
};

const isDivisionId = (value: unknown): value is DivisionId =>
	DIVISIONS.some((division) => division.id === value);

const isResult = (value: unknown): value is LeagueWeekResult =>
	isRecord(value) &&
	typeof value.weekKey === "string" &&
	/^\d{4}-\d{2}-\d{2}$/.test(value.weekKey) &&
	isDivisionId(value.divisionId) &&
	typeof value.rank === "number" &&
	typeof value.xp === "number" &&
	typeof value.promoted === "boolean" &&
	typeof value.demoted === "boolean";

const isState = (value: unknown): value is LeagueState =>
	isRecord(value) &&
	isDivisionId(value.divisionId) &&
	typeof value.weekKey === "string" &&
	/^\d{4}-\d{2}-\d{2}$/.test(value.weekKey) &&
	Array.isArray(value.history) &&
	value.history.every(isResult);

export function createLeagueState(now: Date = new Date()): LeagueState {
	return {
		divisionId: FIRST_DIVISION,
		weekKey: weekWindow(now).key,
		history: [],
	};
}

export function loadLeagueState(now: Date = new Date()): LeagueState {
	const stored = getLocalStorageItem<LeagueState>(
		KEY,
		createLeagueState(now),
		isState,
	);
	const current = weekWindow(now).key;
	// Relógio voltou (ou troca de fuso): recomeça a semana sem mudar de divisão.
	return stored.weekKey > current ? { ...stored, weekKey: current } : stored;
}

export function saveLeagueState(state: LeagueState): void {
	setLocalStorageItem(KEY, state);
}

/**
 * Fecha as semanas que já terminaram. Sem XP na semana, a divisão fica como
 * está: quem passou dias fora não é rebaixado por tabela.
 */
export function finalizeLeagueState(
	state: LeagueState,
	now: Date = new Date(),
): LeagueState {
	const current = weekWindow(now).key;
	const next: LeagueState = { ...state, history: [...state.history] };
	let changed = false;
	let guard = 0;
	while (next.weekKey < current && guard < 60) {
		guard++;
		changed = true;
		const xp = weeklyXpAt(next.weekKey);
		if (xp > 0) {
			const referenceXp = next.history[0]?.xp ?? 0;
			const snapshot = buildStandings({
				weekKey: next.weekKey,
				divisionId: next.divisionId,
				referenceXp,
				userXp: xp,
				progress: 1,
			});
			const promoted = snapshot.zone === "promotion";
			const demoted = snapshot.zone === "demotion";
			next.history = [
				{
					weekKey: next.weekKey,
					divisionId: next.divisionId,
					rank: snapshot.rank,
					xp,
					promoted,
					demoted,
				},
				...next.history,
			].slice(0, MAX_HISTORY);
			if (promoted) next.divisionId = nextDivision(next.divisionId);
			else if (demoted) next.divisionId = previousDivision(next.divisionId);
		}
		next.weekKey = shiftWeekKey(next.weekKey, 1);
	}
	return changed ? next : state;
}

/** Carrega e fecha semanas pendentes; grava só quando algo mudou. */
export function openLeagueState(now: Date = new Date()): LeagueState {
	const loaded = loadLeagueState(now);
	const next = finalizeLeagueState(loaded, now);
	if (next !== loaded) saveLeagueState(next);
	return next;
}
