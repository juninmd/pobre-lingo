import { CEFR_LEVELS, type CEFRLevel } from "@/lib/cefr";
import { getLocalStorageItem, setLocalStorageItem } from "@/lib/localStorage";
import { isRecord } from "@/lib/storageGuards";
import type { CoachReport, CoachSession, CoachTurn } from "./types";

const KEY = "pobrelingo_coach_sessions";
const MAX_SESSIONS = 40;

export function newSessionId(): string {
	const cryptoApi = globalThis.crypto;
	if (typeof cryptoApi?.randomUUID === "function")
		return cryptoApi.randomUUID();
	return `coach-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

const isTurn = (value: unknown): value is CoachTurn =>
	isRecord(value) &&
	(value.role === "user" || value.role === "assistant") &&
	typeof value.content === "string";

const isLevel = (value: unknown): value is CEFRLevel =>
	typeof value === "string" &&
	(CEFR_LEVELS as readonly string[]).includes(value);

/** Um relatório só é aceito de volta se os campos que a UI desenha existirem. */
const isReport = (value: unknown): value is CoachReport =>
	isRecord(value) &&
	typeof value.overall === "number" &&
	typeof value.words === "number" &&
	isRecord(value.scores) &&
	Array.isArray(value.findings) &&
	Array.isArray(value.actions) &&
	Array.isArray(value.gapsPt) &&
	Array.isArray(value.strengthsPt);

const isSession = (value: unknown): value is CoachSession =>
	isRecord(value) &&
	typeof value.id === "string" &&
	typeof value.scenarioId === "string" &&
	isLevel(value.level) &&
	typeof value.startedAt === "string" &&
	typeof value.endedAt === "string" &&
	Array.isArray(value.turns) &&
	value.turns.every(isTurn) &&
	isReport(value.report) &&
	Array.isArray(value.savedCardIds);

export function loadSessions(): CoachSession[] {
	const raw = getLocalStorageItem<unknown>(KEY, []);
	if (!Array.isArray(raw)) return [];
	return raw.filter(isSession);
}

export function getSession(id: string): CoachSession | null {
	return loadSessions().find((session) => session.id === id) ?? null;
}

export function saveSession(session: CoachSession): void {
	const others = loadSessions().filter((item) => item.id !== session.id);
	setLocalStorageItem(KEY, [session, ...others].slice(0, MAX_SESSIONS));
}

export function markCardsSaved(sessionId: string, cardIds: string[]): void {
	const session = getSession(sessionId);
	if (!session) return;
	const merged = [...new Set([...session.savedCardIds, ...cardIds])];
	saveSession({ ...session, savedCardIds: merged });
}
