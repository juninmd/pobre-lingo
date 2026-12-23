import { beforeEach, describe, expect, it } from "vitest";
import {
	BACKUP_SNOOZE_KEY,
	daysSinceBackup,
	LAST_BACKUP_KEY,
	lastBackupLabel,
	markBackupDone,
	readBackupSnooze,
	readLastBackup,
	shouldRemindBackup,
	snoozeBackupReminder,
} from "./backupReminder";

const now = new Date(2026, 11, 23, 15);
const base = {
	lastBackup: null,
	snoozedUntil: null,
	studyDays: 5,
	cloudSync: false,
	now,
};

describe("backupReminder", () => {
	beforeEach(() => localStorage.clear());

	it("grava e lê o dia do último backup", () => {
		expect(readLastBackup()).toBeNull();
		markBackupDone(now);
		expect(readLastBackup()).toBe("2026-12-23");
		expect(localStorage.getItem(LAST_BACKUP_KEY)).toBe('"2026-12-23"');
	});

	it("ignora um valor inválido no armazenamento", () => {
		localStorage.setItem(LAST_BACKUP_KEY, '"ontem"');
		expect(readLastBackup()).toBeNull();
	});

	it("adia o lembrete por uma semana", () => {
		snoozeBackupReminder(now);
		expect(readBackupSnooze()).toBe("2026-12-30");
		expect(localStorage.getItem(BACKUP_SNOOZE_KEY)).toBe('"2026-12-30"');
	});

	it("conta os dias e escreve em português", () => {
		expect(daysSinceBackup(null, now)).toBeNull();
		expect(daysSinceBackup("2026-12-23", now)).toBe(0);
		expect(daysSinceBackup("2026-12-03", now)).toBe(20);
		expect(lastBackupLabel(null)).toBe("nunca");
		expect(lastBackupLabel(0)).toBe("hoje");
		expect(lastBackupLabel(1)).toBe("ontem");
		expect(lastBackupLabel(20)).toBe("há 20 dias");
	});
});

describe("shouldRemindBackup", () => {
	it("lembra quem nunca fez backup e já tem progresso", () => {
		expect(shouldRemindBackup(base)).toBe(true);
	});

	it("espera haver alguns dias de estudo antes de lembrar", () => {
		expect(shouldRemindBackup({ ...base, studyDays: 2 })).toBe(false);
	});

	it("não lembra com a sincronização na nuvem ligada", () => {
		expect(shouldRemindBackup({ ...base, cloudSync: true })).toBe(false);
	});

	it("só volta depois de duas semanas do último backup", () => {
		expect(shouldRemindBackup({ ...base, lastBackup: "2026-12-10" })).toBe(
			false,
		);
		expect(shouldRemindBackup({ ...base, lastBackup: "2026-12-09" })).toBe(
			true,
		);
	});

	it("respeita o 'Agora não' até o dia marcado", () => {
		expect(shouldRemindBackup({ ...base, snoozedUntil: "2026-12-30" })).toBe(
			false,
		);
		expect(shouldRemindBackup({ ...base, snoozedUntil: "2026-12-23" })).toBe(
			true,
		);
	});
});
