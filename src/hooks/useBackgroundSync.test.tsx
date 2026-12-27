import { renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { runSync } from "@/lib/cloudSync/session";
import { reloadPage } from "@/lib/pageReload";
import { useBackgroundSync } from "./useBackgroundSync";

vi.mock("@/lib/cloudSync/session", () => ({ runSync: vi.fn() }));
vi.mock("@/lib/pageReload", () => ({ reloadPage: vi.fn() }));

const setVisibility = (state: DocumentVisibilityState) => {
	vi.spyOn(document, "visibilityState", "get").mockReturnValue(state);
	document.dispatchEvent(new Event("visibilitychange"));
};

describe("useBackgroundSync", () => {
	beforeEach(() => {
		vi.mocked(runSync).mockReset().mockResolvedValue({ status: "synced" });
		vi.mocked(reloadPage).mockReset();
	});

	it("pede a junção só ao abrir ou voltar para o app", () => {
		renderHook(() => useBackgroundSync());
		expect(runSync).toHaveBeenLastCalledWith({ quiet: false });
		window.dispatchEvent(new Event("online"));
		expect(runSync).toHaveBeenLastCalledWith({ quiet: true });
		setVisibility("hidden");
		expect(runSync).toHaveBeenLastCalledWith({ quiet: true });
		setVisibility("visible");
		expect(runSync).toHaveBeenLastCalledWith({ quiet: false });
	});

	it("recarrega quando outra aba recebeu dados, ao sair ou voltar para esta", () => {
		setVisibility("visible");
		const { unmount } = renderHook(() => useBackgroundSync());
		const received = () =>
			window.dispatchEvent(
				new StorageEvent("storage", { key: "plsync_received", newValue: "7" }),
			);
		received();
		expect(reloadPage).not.toHaveBeenCalled();
		setVisibility("hidden");
		expect(reloadPage).toHaveBeenCalledTimes(1);
		unmount();
	});

	it.each([
		["merged", 1],
		["pulled", 1],
		["pushed", 0],
		["deferred", 0],
	] as const)("%s recarrega a tela %i vez", async (status, times) => {
		vi.mocked(runSync).mockResolvedValue({ status });
		renderHook(() => useBackgroundSync());
		await waitFor(() => expect(runSync).toHaveBeenCalled());
		await Promise.resolve();
		expect(reloadPage).toHaveBeenCalledTimes(times);
	});
});
