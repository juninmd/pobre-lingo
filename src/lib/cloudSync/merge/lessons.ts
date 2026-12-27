import { isRecord } from "@/lib/storageGuards";
import type { Snapshot } from "./index";

const LESSONS_KEY = "pobrelingo_curriculum_progress";
const XP_KEY = "pobrelingo_total_xp";
const LEVEL_KEY = "pobrelingo_user_level";

function parse(raw: string | undefined): unknown {
	try {
		return JSON.parse(raw ?? "null");
	} catch {
		return null;
	}
}

function earned(data: Snapshot): number {
	const lessons = parse(data[LESSONS_KEY]);
	if (!Array.isArray(lessons)) return 0;
	return lessons.reduce(
		(sum, lesson) =>
			sum + (isRecord(lesson) ? Number(lesson.xpEarned) || 0 : 0),
		0,
	);
}

/** XP que não veio de nenhuma lição da lista (progresso de versões antigas). */
const extra = (data: Snapshot) =>
	Math.max(0, (Number(parse(data[XP_KEY])) || 0) - earned(data));

/**
 * O XP das lições sai da lista já unida: a mesma lição feita nos dois aparelhos
 * conta uma vez, e lições diferentes somam. O nível acompanha.
 */
export function mergeLessonXp(
	base: Snapshot | null,
	local: Snapshot,
	remote: Snapshot,
	merged: Snapshot,
): Snapshot {
	if (!(XP_KEY in merged)) return {};
	const outside = base
		? extra(local) + extra(remote) - extra(base)
		: Math.max(extra(local), extra(remote));
	const xp = earned(merged) + Math.max(0, outside);
	return {
		[XP_KEY]: String(xp),
		...(LEVEL_KEY in merged
			? { [LEVEL_KEY]: String(Math.floor(xp / 100) + 1) }
			: {}),
	};
}
