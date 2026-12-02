import { getLocalStorageItem, setLocalStorageItem } from "@/lib/localStorage";
import { isRecord } from "@/lib/storageGuards";

const KEY = "pobrelingo_story_endings";

type Discovered = Record<string, string[]>;

const isDiscovered = (value: unknown): value is Discovered =>
	isRecord(value) &&
	Object.values(value).every(
		(list) => Array.isArray(list) && list.every((id) => typeof id === "string"),
	);

export function loadDiscovered(): Discovered {
	return getLocalStorageItem<Discovered>(KEY, {}, isDiscovered);
}

/** Marca um final como descoberto; repetir o mesmo final não duplica. */
export function discoverEnding(storyId: string, endingNodeId: string): void {
	const current = loadDiscovered();
	const list = current[storyId] ?? [];
	if (list.includes(endingNodeId)) return;
	setLocalStorageItem(KEY, { ...current, [storyId]: [...list, endingNodeId] });
}

export function discoveredFor(storyId: string): string[] {
	return loadDiscovered()[storyId] ?? [];
}
