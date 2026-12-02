import { getLocalStorageItem, setLocalStorageItem } from "@/lib/localStorage";
import { isRecord } from "@/lib/storageGuards";
import { shiftWeekKey, weekWindow } from "./week";

const KEY = "pobrelingo_league_xp";
const KEEP_WEEKS = 26;
const EVENT = "pobrelingo:league-xp";

type Ledger = Record<string, number>;

const isLedger = (value: unknown): value is Ledger =>
	isRecord(value) &&
	Object.entries(value).every(
		([key, xp]) =>
			/^\d{4}-\d{2}-\d{2}$/.test(key) &&
			typeof xp === "number" &&
			Number.isFinite(xp) &&
			xp >= 0,
	);

export function readLedger(): Ledger {
	return getLocalStorageItem<Ledger>(KEY, {}, isLedger);
}

export function weeklyXpAt(weekKey: string): number {
	return readLedger()[weekKey] ?? 0;
}

/** Cada XP do app também entra na semana da liga. Chamado pelo addXp. */
export function addWeeklyXp(amount: number, now: Date = new Date()): void {
	const xp = Math.max(0, Math.round(amount));
	if (xp === 0) return;
	const { key } = weekWindow(now);
	const ledger = readLedger();
	ledger[key] = (ledger[key] ?? 0) + xp;
	const oldest = shiftWeekKey(key, -KEEP_WEEKS);
	for (const week of Object.keys(ledger)) {
		if (week < oldest) delete ledger[week];
	}
	setLocalStorageItem(KEY, ledger);
	window.dispatchEvent(new Event(EVENT));
}

export function subscribeLeagueXp(onChange: () => void): () => void {
	const onStorage = (event: StorageEvent) => {
		if (event.key === null || event.key === KEY) onChange();
	};
	window.addEventListener(EVENT, onChange);
	window.addEventListener("storage", onStorage);
	return () => {
		window.removeEventListener(EVENT, onChange);
		window.removeEventListener("storage", onStorage);
	};
}
