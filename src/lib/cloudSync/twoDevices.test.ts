import { beforeEach, describe, expect, it } from "vitest";
import { scheduleCard, upsertCard } from "@/lib/srs";
import { updateCards } from "@/lib/srsStore";
import {
	CARDS,
	card,
	cardIds,
	DAY,
	editCards,
	read,
	reviewed,
	seconds,
	setCards,
	settleBoth,
	startEqual,
	study,
	world,
	write,
} from "@/test-utils/syncWorld";

const newWord = (id: string) =>
	({ id, source: "vocabulary", front: id, back: id }) as const;

describe("dois aparelhos que estudaram separados", () => {
	beforeEach(() => localStorage.clear());

	it("não perdem cartão, tempo nem XP, e ninguém precisa escolher um lado", async () => {
		const w = await startEqual();
		await w.on("celular", () => {
			editCards((c) => [...c, card("river")]);
			study(300);
			study(120, "listening");
			write("pl_xp", 130);
		});
		await w.on("pc", () => {
			editCards((c) => [...c, card("cloud")]);
			study(900);
			write("pl_xp", 150);
		});
		await settleBoth(w);
		await w.on("celular", () => {
			expect(cardIds()).toEqual(["apple", "cloud", "house", "river"]);
			expect(seconds()).toBe(600 + 300 + 900);
			expect(seconds("listening")).toBe(120);
			expect(read("pl_xp")).toBe(180);
		});
	});

	it("sincronizar muitas vezes não soma o mesmo tempo de novo", async () => {
		const w = await startEqual();
		await w.on("celular", () => study(300));
		await w.on("pc", () => study(900));
		for (let i = 0; i < 5; i++) await settleBoth(w);
		const version = w.cloud()?.version;
		await settleBoth(w);
		expect(w.cloud()?.version).toBe(version);
		await w.on("pc", () => expect(seconds()).toBe(1800));
	});

	it("cartão apagado num aparelho some do outro", async () => {
		const w = await startEqual();
		await w.on("celular", () => {
			editCards((c) => c.filter((x) => x.id !== "house"));
			study(60);
		});
		await w.on("pc", () => study(60));
		await settleBoth(w);
		await w.on("pc", () => expect(cardIds()).toEqual(["apple"]));
	});

	it("cartão apagado num e revisado no outro continua, com a revisão", async () => {
		const w = await startEqual();
		await w.on("celular", () =>
			editCards((c) => c.filter((x) => x.id !== "house")),
		);
		await w.on("pc", () =>
			editCards((c) =>
				c.map((x) =>
					x.id === "house" ? reviewed("house", "2026-12-21T10:00:00.000Z") : x,
				),
			),
		);
		await settleBoth(w);
		await w.on("celular", () => {
			expect(cardIds()).toEqual(["apple", "house"]);
			expect(
				read(CARDS).find((c: { id: string }) => c.id === "house").repetitions,
			).toBe(1);
		});
	});

	it.each(["celular", "pc"])(
		"cartão revisado nos dois fica com a revisão mais recente (%s por último)",
		async (last) => {
			const w = await startEqual();
			for (const device of ["celular", "pc"]) {
				const recent = device === last;
				await w.on(device, () =>
					editCards((c) =>
						c.map((x) =>
							x.id === "apple"
								? reviewed(
										"apple",
										recent
											? "2026-12-22T10:00:00.000Z"
											: "2026-12-21T10:00:00.000Z",
										recent ? 2 : 7,
									)
								: x,
						),
					),
				);
			}
			await settleBoth(w);
			await w.on("celular", () => {
				const apple = read(CARDS).find((c: { id: string }) => c.id === "apple");
				expect(apple.lastReviewedAt).toBe("2026-12-22T10:00:00.000Z");
				expect(apple.repetitions).toBe(2);
			});
		},
	);

	it("apagar a fila inteira num aparelho não leva os cartões novos do outro", async () => {
		const w = await startEqual();
		await w.on("celular", () => setCards());
		await w.on("pc", () => editCards((c) => [...c, card("cloud")]));
		await settleBoth(w);
		await w.on("celular", () => expect(cardIds()).toEqual(["cloud"]));
	});

	it("moeda gasta num aparelho continua gasta", async () => {
		const w = await startEqual();
		await w.on("celular", () => write("pl_gems", 60));
		await settleBoth(w);
		await w.on("celular", () => {
			write("pl_gems", 10);
			write("pobrelingo_streak_shields", 1);
		});
		await w.on("pc", () => write("pl_gems", 70));
		await settleBoth(w);
		await w.on("pc", () => {
			expect(read("pl_gems")).toBe(20);
			expect(read("pobrelingo_streak_shields")).toBe(1);
		});
	});

	it("o mesmo ganho nos dois lados são dois estudos, não um", async () => {
		const w = await startEqual();
		for (const device of ["celular", "pc"]) {
			await w.on(device, () => {
				study(300);
				write("pl_xp", 110);
				write("pobrelingo_activity_log", [{ date: DAY, count: 1 }]);
			});
		}
		await settleBoth(w);
		await w.on("pc", () => {
			expect(seconds()).toBe(1200);
			expect(read("pl_xp")).toBe(120);
			expect(read("pobrelingo_activity_log")).toEqual([
				{ date: DAY, count: 2 },
			]);
		});
	});

	it("lição feita nos dois conta uma vez; lições diferentes somam", async () => {
		const w = await startEqual();
		const lesson = (id: string) => ({
			moduleId: "m1",
			lessonId: id,
			completed: true,
			completedAt: "2026-12-20T10:00:00.000Z",
			xpEarned: 50,
		});
		const finish = (...ids: string[]) => {
			write("pobrelingo_curriculum_progress", ids.map(lesson));
			write("pobrelingo_total_xp", ids.length * 50);
			write("pobrelingo_user_level", Math.floor(ids.length / 2) + 1);
		};
		await w.on("celular", () => finish("a", "b"));
		await w.on("pc", () => finish("a", "c"));
		await settleBoth(w);
		await w.on("celular", () => {
			expect(read("pobrelingo_curriculum_progress")).toHaveLength(3);
			expect(read("pobrelingo_total_xp")).toBe(150);
			expect(read("pobrelingo_user_level")).toBe(2);
		});
	});

	it("cartão apagado não volta porque o outro aparelho regravou a lista", async () => {
		const w = world();
		await w.on("celular", () => {
			updateCards((all) => {
				const added = upsertCard(all, newWord("house"));
				return upsertCard(
					added.map((c) => scheduleCard(c, 4)),
					newWord("apple"),
				);
			});
		});
		await w.sync("celular");
		await w.sync("pc");
		await w.on("celular", () =>
			updateCards((all) => all.filter((c) => c.id !== "house")),
		);
		await w.on("pc", () =>
			updateCards((all) =>
				all.map((c) => (c.id === "apple" ? scheduleCard(c, 4) : c)),
			),
		);
		await settleBoth(w);
		await w.on("pc", () => expect(cardIds()).toEqual(["apple"]));
	});
});
