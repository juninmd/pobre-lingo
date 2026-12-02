import type { Story, StoryEnding, StoryNode } from "./types";

export type StoryRun = {
	storyId: string;
	currentId: string;
	/** Nós visitados, na ordem. */
	path: string[];
	/** Escolhas feitas, na ordem. */
	picks: string[];
};

export function startRun(story: Story): StoryRun {
	return {
		storyId: story.id,
		currentId: story.start,
		path: [story.start],
		picks: [],
	};
}

export function nodeById(story: Story, id: string): StoryNode | null {
	return story.nodes.find((node) => node.id === id) ?? null;
}

export function currentNode(story: Story, run: StoryRun): StoryNode | null {
	return nodeById(story, run.currentId);
}

/** Aplica uma escolha válida; escolha inexistente ou fora do nó devolve null. */
export function choose(
	story: Story,
	run: StoryRun,
	choiceId: string,
): StoryRun | null {
	const node = currentNode(story, run);
	const choice = node?.choices?.find((item) => item.id === choiceId);
	if (!choice) return null;
	const next = nodeById(story, choice.next);
	if (!next) return null;
	return {
		...run,
		currentId: next.id,
		path: [...run.path, next.id],
		picks: [...run.picks, choice.id],
	};
}

export function isFinished(story: Story, run: StoryRun): boolean {
	return Boolean(currentNode(story, run)?.ending);
}

export function endingOf(story: Story, run: StoryRun): StoryEnding | null {
	return currentNode(story, run)?.ending ?? null;
}

export function endingsOf(
	story: Story,
): { nodeId: string; ending: StoryEnding }[] {
	return story.nodes
		.filter((node) => node.ending)
		.map((node) => ({ nodeId: node.id, ending: node.ending as StoryEnding }));
}

export function goodEndingsOf(story: Story): number {
	return endingsOf(story).filter((item) => item.ending.good).length;
}
