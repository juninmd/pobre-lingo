import { describe, expect, it } from "vitest";
import { choose, endingOf, endingsOf, isFinished, startRun } from "./engine";
import { getStory, STORIES } from "./index";
import type { Story } from "./types";

const reachable = (story: Story): Set<string> => {
	const seen = new Set<string>([story.start]);
	const queue = [story.start];
	while (queue.length > 0) {
		const current = queue.shift() as string;
		const node = story.nodes.find((item) => item.id === current);
		for (const choice of node?.choices ?? []) {
			if (seen.has(choice.next)) continue;
			seen.add(choice.next);
			queue.push(choice.next);
		}
	}
	return seen;
};

const cyclic = (story: Story): boolean => {
	const state = new Map<string, "visiting" | "done">();
	const visit = (id: string): boolean => {
		if (state.get(id) === "visiting") return true;
		if (state.get(id) === "done") return false;
		state.set(id, "visiting");
		const node = story.nodes.find((item) => item.id === id);
		for (const choice of node?.choices ?? []) {
			if (visit(choice.next)) return true;
		}
		state.set(id, "done");
		return false;
	};
	return visit(story.start);
};

describe("conteúdo das histórias", () => {
	it.each(STORIES)("$titlePt tem estrutura íntegra", (story) => {
		const ids = story.nodes.map((node) => node.id);
		expect(new Set(ids).size).toBe(ids.length);
		expect(ids).toContain(story.start);
		expect(story.phrases.length).toBeGreaterThanOrEqual(3);
		for (const node of story.nodes) {
			const isEnd = Boolean(node.ending);
			expect(isEnd || (node.choices?.length ?? 0) >= 2).toBe(true);
			for (const choice of node.choices ?? []) {
				expect(ids).toContain(choice.next);
				expect(choice.feedbackPt.length).toBeGreaterThan(10);
			}
			expect(node.pt.length).toBeGreaterThan(10);
		}
	});

	it.each(STORIES)("$titlePt leva a todos os finais sem ciclo", (story) => {
		const seen = reachable(story);
		for (const { nodeId } of endingsOf(story)) {
			expect(seen.has(nodeId)).toBe(true);
		}
		expect(cyclic(story)).toBe(false);
	});

	it.each(STORIES)("$titlePt tem pelo menos um final bom", (story) => {
		expect(endingsOf(story).some((item) => item.ending.good)).toBe(true);
	});

	it("não deixa nó morto sem escolha nem final", () => {
		for (const story of STORIES) {
			for (const node of story.nodes) {
				expect(Boolean(node.ending) || Boolean(node.choices?.length)).toBe(
					true,
				);
			}
		}
	});

	it("encontra história por id", () => {
		expect(getStory("umbrella-mixup")?.level).toBe("A2");
		expect(getStory("nope")).toBeNull();
	});
});

describe("motor da história", () => {
	const story = getStory("umbrella-mixup");
	if (!story) throw new Error("história ausente");

	it("começa no nó inicial", () => {
		const run = startRun(story);
		expect(run.currentId).toBe(story.start);
		expect(run.path).toEqual([story.start]);
		expect(isFinished(story, run)).toBe(false);
	});

	it("aplica uma escolha válida", () => {
		const run = startRun(story);
		const next = choose(story, run, "speak");
		expect(next?.currentId).toBe("check");
		expect(next?.picks).toEqual(["speak"]);
	});

	it("recusa escolha inexistente", () => {
		expect(choose(story, startRun(story), "dance")).toBeNull();
	});

	it("recusa escolha de outro nó", () => {
		const run = choose(story, startRun(story), "speak");
		expect(run).not.toBeNull();
		expect(choose(story, run as never, "kind")).toBeNull();
	});

	it("chega a um final bom pelo caminho educado", () => {
		let run = startRun(story);
		for (const pick of ["speak", "handle", "kind"]) {
			const next = choose(story, run, pick);
			expect(next).not.toBeNull();
			run = next as typeof run;
		}
		expect(isFinished(story, run)).toBe(true);
		expect(endingOf(story, run)?.good).toBe(true);
	});

	it("tem finais bons e de aprendizado", () => {
		const all = endingsOf(story);
		expect(all.length).toBeGreaterThanOrEqual(2);
		expect(all.some((item) => item.ending.good)).toBe(true);
		expect(all.some((item) => !item.ending.good)).toBe(true);
	});
});
