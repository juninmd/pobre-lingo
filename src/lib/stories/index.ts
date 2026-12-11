import { fridayDeployStory } from "./fridayDeploy";
import { interviewStory } from "./interview";
import { neighborStory } from "./neighbor";
import type { Story } from "./types";
import { umbrellaStory } from "./umbrella";

export const STORIES: Story[] = [
	umbrellaStory,
	interviewStory,
	neighborStory,
	fridayDeployStory,
];

export function getStory(id: string | undefined): Story | null {
	return STORIES.find((story) => story.id === id) ?? null;
}
