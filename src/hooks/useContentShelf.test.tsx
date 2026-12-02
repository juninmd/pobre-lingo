import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useContentShelf } from "@/hooks/useContentShelf";
import { STARTER_PACK } from "@/lib/contentPacks/starter";

const fetchContentPack = vi.hoisted(() => vi.fn());
vi.mock("@/lib/contentPacks/client", () => ({
	CONTENT_AVAILABLE: true,
	fetchContentPack,
}));

function Probe() {
	const { items, source, status } = useContentShelf();
	return (
		<div>
			<p data-testid="count">{items.length}</p>
			<p data-testid="source">{source}</p>
			<p data-testid="status">{status}</p>
			<p data-testid="ids">{items.map((item) => item.id).join(",")}</p>
		</div>
	);
}

describe("useContentShelf", () => {
	beforeEach(() => {
		window.localStorage.clear();
		fetchContentPack.mockReset();
	});

	it("começa com o pacote do app e aplica o que vem do servidor", async () => {
		fetchContentPack.mockResolvedValue({
			version: STARTER_PACK.version + 1,
			items: [
				{
					id: "server-tip",
					kind: "idiom",
					level: "B2",
					title: "server tip",
					body: { pt: "do servidor", en: "from the server" },
				},
			],
		});
		render(
			<MemoryRouter>
				<Probe />
			</MemoryRouter>,
		);
		expect(Number(screen.getByTestId("count").textContent)).toBe(
			STARTER_PACK.items.length,
		);
		await waitFor(() =>
			expect(screen.getByTestId("source").textContent).toBe("server"),
		);
		expect(screen.getByTestId("ids").textContent).toContain("server-tip");
	});

	it("fica no pacote do app quando a API falha", async () => {
		fetchContentPack.mockRejectedValue(new Error("offline"));
		render(
			<MemoryRouter>
				<Probe />
			</MemoryRouter>,
		);
		await waitFor(() =>
			expect(screen.getByTestId("status").textContent).toBe("offline"),
		);
		expect(screen.getByTestId("source").textContent).toBe("starter");
		expect(Number(screen.getByTestId("count").textContent)).toBe(
			STARTER_PACK.items.length,
		);
	});

	it("não busca de novo o que já tem no cache", async () => {
		window.localStorage.setItem(
			"pobrelingo_content_cache",
			JSON.stringify({
				version: 12,
				items: [],
				fetchedAt: new Date().toISOString(),
			}),
		);
		fetchContentPack.mockResolvedValue({ version: 12, items: [] });
		render(
			<MemoryRouter>
				<Probe />
			</MemoryRouter>,
		);
		await waitFor(() => expect(fetchContentPack).toHaveBeenCalled());
		expect(fetchContentPack).toHaveBeenCalledWith(12);
	});
});
