import { beforeEach, describe, expect, it, vi } from "vitest";
import { type SyncOutcome, syncNow } from "./engine";
import { saveSyncKey } from "./meta";
import { runSync } from "./session";

vi.mock("./engine", () => ({ syncNow: vi.fn() }));

describe("runSync", () => {
	beforeEach(() => {
		localStorage.clear();
		vi.mocked(syncNow).mockReset();
	});

	it("não faz nada sem código de sincronização", () => {
		expect(runSync()).toBeNull();
	});

	it("divide a rodada em curso, mas o pedido completo não vira discreto", async () => {
		saveSyncKey("k".repeat(32));
		const finish: ((outcome: SyncOutcome) => void)[] = [];
		vi.mocked(syncNow).mockImplementation(
			() => new Promise((resolve) => finish.push(resolve)),
		);
		const quiet = runSync({ quiet: true });
		expect(runSync({ quiet: true })).toBe(quiet);
		const full = runSync();
		expect(full).not.toBe(quiet);
		expect(runSync({ quiet: true })).toBe(full);

		await vi.waitFor(() => expect(finish).toHaveLength(1));
		finish[0]({ status: "deferred" });
		expect(await quiet).toEqual({ status: "deferred" });
		await vi.waitFor(() => expect(finish).toHaveLength(2));
		expect(vi.mocked(syncNow).mock.calls.map(([, o]) => o)).toEqual([
			{ quiet: true },
			{ quiet: false },
		]);
		finish[1]({ status: "merged" });
		expect(await full).toEqual({ status: "merged" });
	});
});
