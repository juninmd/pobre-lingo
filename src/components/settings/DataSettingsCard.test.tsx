import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DataSettingsCard } from "@/components/settings/DataSettingsCard";
import { localDay } from "@/lib/localDay";
import { hardNavigate } from "@/lib/pageReload";

vi.mock("@/lib/pageReload", () => ({
	reloadPage: vi.fn(),
	hardNavigate: vi.fn(),
}));

const CONSENT_KEY = "pobrelingo_analytics_consent";

const chooseFile = (contents: unknown) => {
	const file = new File([JSON.stringify(contents)], "backup.json", {
		type: "application/json",
	});
	fireEvent.change(screen.getByLabelText("Arquivo de backup"), {
		target: { files: [file] },
	});
};

const choose = async (name: "Juntar" | "Substituir" | "Cancelar") =>
	fireEvent.click(await screen.findByRole("button", { name }));

describe("DataSettingsCard", () => {
	beforeEach(() => {
		localStorage.clear();
		// O DOM dos testes não abre <dialog>.
		HTMLDialogElement.prototype.showModal ??= function () {
			this.open = true;
		};
		HTMLDialogElement.prototype.close ??= function () {
			this.open = false;
		};
	});
	afterEach(() => vi.restoreAllMocks());

	it("keeps the current progress and explains why when the restore cannot be saved", async () => {
		vi.spyOn(console, "warn").mockImplementation(() => {});
		localStorage.setItem("pl_xp", "999");
		const realSetItem = Storage.prototype.setItem;
		let writes = 0;
		vi.spyOn(Storage.prototype, "setItem").mockImplementation(function (
			this: Storage,
			key: string,
			value: string,
		) {
			writes += 1;
			if (writes === 1) throw new DOMException("Full", "QuotaExceededError");
			realSetItem.call(this, key, value);
		});
		render(<DataSettingsCard />);

		chooseFile({ pl_xp: "1", pl_gems: "2" });
		await choose("Substituir");

		const alert = await screen.findByRole("alert");
		expect(alert).toHaveTextContent(/espaço/i);
		expect(localStorage.getItem("pl_xp")).toBe("999");
	});

	describe("restoring a backup with corrupted entries", () => {
		const hrefWrites: string[] = [];

		beforeEach(() => {
			hrefWrites.length = 0;
			vi.useFakeTimers({ shouldAdvanceTime: true });
			vi.mocked(hardNavigate).mockImplementation((href) => {
				hrefWrites.push(href);
			});
			localStorage.setItem("pl_achievements", '["first_steps"]');
		});
		afterEach(() => {
			vi.useRealTimers();
			vi.mocked(hardNavigate).mockReset();
		});

		it("tells the user how many items were ignored before reloading", async () => {
			render(<DataSettingsCard />);

			chooseFile({ pl_xp: "120", pl_achievements: "{}", pl_gems: "x" });
			await choose("Substituir");

			const notice = await screen.findByRole("status");
			expect(notice).toHaveTextContent(
				"2 itens do backup foram ignorados por estarem inválidos",
			);
			expect(hrefWrites).toEqual([]);
			expect(localStorage.getItem("pl_achievements")).toBe('["first_steps"]');

			await vi.advanceTimersByTimeAsync(5_000);
			expect(hrefWrites).toEqual(["/"]);
		});

		it("uses the singular for one ignored item", async () => {
			render(<DataSettingsCard />);

			chooseFile({ pl_xp: "120", pl_achievements: "{}" });
			await choose("Substituir");

			expect(await screen.findByRole("status")).toHaveTextContent(
				"1 item do backup foi ignorado por estar inválido",
			);
		});

		it("restores and reloads without asking when nothing here would be lost", async () => {
			render(<DataSettingsCard />);

			chooseFile({ pl_xp: "120", pl_achievements: '["first_steps"]' });

			await waitFor(() => expect(hrefWrites).toEqual(["/"]));
			expect(screen.queryByRole("status")).toBeNull();
		});
	});

	it("does not ask on a new device, where the app only wrote its own notices", async () => {
		vi.mocked(hardNavigate).mockReset();
		localStorage.setItem("pobrelingo_notifications", "[]");
		localStorage.setItem("pobrelingo_srs_migrated_v1", "true");
		render(<DataSettingsCard />);

		chooseFile({ pl_xp: "120" });

		await waitFor(() => expect(hardNavigate).toHaveBeenCalledWith("/"));
		expect(localStorage.getItem("pl_xp")).toBe("120");
	});

	describe("when this device already has progress", () => {
		beforeEach(() => {
			vi.mocked(hardNavigate).mockReset();
			localStorage.setItem("pl_xp", "300");
			localStorage.setItem("pobrelingo_studied_rules", '["a","b"]');
		});
		const file = { pl_xp: "120", pobrelingo_studied_rules: '["b","c"]' };
		const rules = () =>
			JSON.parse(
				localStorage.getItem("pobrelingo_studied_rules") ?? "[]",
			).sort();

		it("merges the file, twice without counting double", async () => {
			render(<DataSettingsCard />);
			for (const _ of [1, 2]) {
				chooseFile(file);
				await choose("Juntar");
				expect(rules()).toEqual(["a", "b", "c"]);
				expect(localStorage.getItem("pl_xp")).toBe("300");
			}
			expect(hardNavigate).toHaveBeenCalledWith("/");
			expect(localStorage.getItem("pobrelingo_last_backup")).toBeNull();
		});

		it("replaces everything only when asked", async () => {
			render(<DataSettingsCard />);
			chooseFile(file);
			await choose("Cancelar");
			expect(rules()).toEqual(["a", "b"]);
			chooseFile(file);
			await choose("Substituir");
			expect(rules()).toEqual(["b", "c"]);
			expect(localStorage.getItem("pl_xp")).toBe("120");
		});
	});

	it("shows the parse error for a file that is not a backup", async () => {
		render(<DataSettingsCard />);

		chooseFile({ theme: "dark" });

		expect(await screen.findByRole("alert")).toHaveTextContent(
			"Entrada inválida no backup: theme",
		);
	});

	it("exports a file named with the local day and without the analytics choice", async () => {
		localStorage.setItem("pl_xp", "10");
		localStorage.setItem(CONSENT_KEY, "granted");
		let exported: Blob | undefined;
		URL.createObjectURL = vi.fn((blob: Blob) => {
			exported = blob;
			return "blob:backup";
		});
		URL.revokeObjectURL = vi.fn();
		let fileName = "";
		vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (
			this: HTMLAnchorElement,
		) {
			fileName = this.download;
		});
		render(<DataSettingsCard />);

		fireEvent.click(
			screen.getByRole("button", { name: /exportar progresso/i }),
		);

		await waitFor(() => expect(exported).toBeDefined());
		expect(fileName).toBe(`pobrelingo-backup-${localDay()}.json`);
		expect(JSON.parse(await (exported as Blob).text())).toEqual({
			pl_xp: "10",
		});
		expect(screen.getByText("Último backup: hoje")).toBeTruthy();
	});

	it("shows when the last backup was made", () => {
		render(<DataSettingsCard />);
		expect(screen.getByText("Último backup: nunca")).toBeTruthy();
	});
});
