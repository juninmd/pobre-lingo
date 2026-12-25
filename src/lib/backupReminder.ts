import { differenceInCalendarDays, parseISO } from "date-fns";
import { localDay } from "@/lib/localDay";
import { getLocalStorageItem, setLocalStorageItem } from "@/lib/localStorage";

/** Dia local (AAAA-MM-DD) do último backup baixado ou restaurado. */
export const LAST_BACKUP_KEY = "pobrelingo_last_backup";
/** Dia local até o qual o lembrete fica escondido ("Agora não"). */
export const BACKUP_SNOOZE_KEY = "pobrelingo_backup_snooze";
/** Depois de tantos dias sem backup, o lembrete volta. */
export const REMIND_AFTER_DAYS = 14;
export const SNOOZE_DAYS = 7;
/** Só vale lembrar quando já há progresso que doeria perder. */
export const MIN_STUDY_DAYS = 3;

const isDay = (value: unknown): value is string =>
	typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);

export const readLastBackup = () =>
	getLocalStorageItem<string | null>(LAST_BACKUP_KEY, null, isDay);

export function markBackupDone(now: Date = new Date()): void {
	setLocalStorageItem(LAST_BACKUP_KEY, localDay(now));
}

export function snoozeBackupReminder(now: Date = new Date()): void {
	const until = new Date(now);
	until.setDate(until.getDate() + SNOOZE_DAYS);
	setLocalStorageItem(BACKUP_SNOOZE_KEY, localDay(until));
}

/** Dias desde o último backup, ou null quando nunca houve. */
export function daysSinceBackup(
	lastBackup: string | null,
	now: Date = new Date(),
): number | null {
	if (!lastBackup) return null;
	return Math.max(0, differenceInCalendarDays(now, parseISO(lastBackup)));
}

/** "hoje", "ontem", "há 5 dias" ou "nunca". */
export function lastBackupLabel(days: number | null): string {
	if (days === null) return "nunca";
	if (days === 0) return "hoje";
	if (days === 1) return "ontem";
	return `há ${days} dias`;
}

interface ReminderInput {
	lastBackup: string | null;
	snoozedUntil: string | null;
	studyDays: number;
	/** Com a sincronização na nuvem ligada o progresso já tem cópia. */
	cloudSync: boolean;
	now?: Date;
}

/** Mostrar o lembrete de backup agora? */
export function shouldRemindBackup({
	lastBackup,
	snoozedUntil,
	studyDays,
	cloudSync,
	now = new Date(),
}: ReminderInput): boolean {
	if (cloudSync || studyDays < MIN_STUDY_DAYS) return false;
	if (snoozedUntil && localDay(now) < snoozedUntil) return false;
	const days = daysSinceBackup(lastBackup, now);
	return days === null || days >= REMIND_AFTER_DAYS;
}

export const readBackupSnooze = () =>
	getLocalStorageItem<string | null>(BACKUP_SNOOZE_KEY, null, isDay);
