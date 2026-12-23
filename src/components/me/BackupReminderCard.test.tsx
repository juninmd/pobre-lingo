import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LAST_BACKUP_KEY } from "@/lib/backupReminder";
import { localDay } from "@/lib/localDay";
import { STUDY_LOG_KEY } from "@/lib/studyTime";
import { BackupReminderCard } from "./BackupReminderCard";

function seedStudyDays(count: number) {
	const days: Record<string, { study: number }> = {};
	for (let i = 0; i < count; i++) {
		const date = new Date();
		date.setDate(date.getDate() - i);
		days[localDay(date)] = { study: 300 };
	}
	localStorage.setItem(STUDY_LOG_KEY, JSON.stringify({ days, wordsRead: 0 }));
}

describe("BackupReminderCard", () => {
	beforeEach(() => {
		localStorage.clear();
		URL.createObjectURL = vi.fn(() => "blob:backup");
		URL.revokeObjectURL = vi.fn();
		vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
	});
	afterEach(() => vi.restoreAllMocks());

	it("não aparece para quem ainda não tem progresso", () => {
		seedStudyDays(1);
		const { container } = render(<BackupReminderCard />);
		expect(container).toBeEmptyDOMElement();
	});

	it("convida a baixar o backup e marca o dia", () => {
		seedStudyDays(4);
		render(<BackupReminderCard />);
		expect(
			screen.getByRole("heading", { name: "Proteja seus 4 dias de estudo" }),
		).toBeVisible();
		expect(screen.getByText(/Último backup: nunca/)).toBeVisible();

		fireEvent.click(screen.getByRole("button", { name: /Baixar backup/ }));

		expect(URL.createObjectURL).toHaveBeenCalledTimes(1);
		expect(localStorage.getItem(LAST_BACKUP_KEY)).toBe(
			JSON.stringify(localDay()),
		);
		expect(screen.getByRole("status")).toHaveTextContent("Backup baixado");
	});

	it("some com 'Agora não' e continua escondido na próxima visita", () => {
		seedStudyDays(4);
		const { container, unmount } = render(<BackupReminderCard />);
		fireEvent.click(screen.getByRole("button", { name: "Agora não" }));
		expect(container).toBeEmptyDOMElement();
		unmount();
		const again = render(<BackupReminderCard />);
		expect(again.container).toBeEmptyDOMElement();
	});

	it("não aparece com backup recente", () => {
		seedStudyDays(4);
		localStorage.setItem(LAST_BACKUP_KEY, JSON.stringify(localDay()));
		const { container } = render(<BackupReminderCard />);
		expect(container).toBeEmptyDOMElement();
	});
});
