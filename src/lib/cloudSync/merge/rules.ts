import { isRecord } from "@/lib/storageGuards";
import { MAX_SHIELDS } from "@/lib/streakShield";
import {
	activityLog,
	amount,
	cards,
	field,
	latest,
	newestFirst,
	size,
	wordWheel,
} from "./domain";
import {
	counter,
	counters,
	eachKey,
	greater,
	items,
	type Merge,
	preference,
	textSet,
} from "./primitives";

/** Regra de cada chave que o app grava. Chave nova precisa entrar aqui (rules.test.ts cobra). */
const RULES: Record<string, Merge> = {
	pl_xp: counter(),
	pl_gems: counter(),
	pobrelingo_streak_shields: counter(MAX_SHIELDS),
	pobrelingo_study_log: counters,
	pobrelingo_league_xp: counters,
	pobrelingo_activity_log: activityLog,
	// Provisórias: lessons.ts refaz XP e nível das lições, streak.ts a ofensiva.
	pobrelingo_total_xp: greater(Number),
	pobrelingo_user_level: greater(Number),
	pobrelingo_streak: greater(Number),
	pobrelingo_last_activity_date: latest,

	pobrelingo_srs_cards: cards,
	pobrelingo_wrong_answers: items({ id: field("id"), merge: preference }),
	pobrelingo_curriculum_progress: items({
		id: (lesson) => `${lesson.moduleId}:${lesson.lessonId}`,
		merge: preference,
		finish: (all) =>
			[...all].sort((a, b) =>
				field("completedAt")(a).localeCompare(field("completedAt")(b)),
			),
	}),
	pobrelingo_notifications: items({
		id: field("id"),
		merge: (_base, local, remote) =>
			isRecord(local) && isRecord(remote)
				? { ...local, read: local.read === true || remote.read === true }
				: local,
		finish: newestFirst("createdAt", 50),
	}),
	pobrelingo_coach_sessions: items({
		id: field("id"),
		merge: greater(size("savedCardIds")),
		finish: newestFirst("endedAt", 40),
	}),
	pobrelingo_input_library: items({
		id: field("id"),
		merge: greater(field("finishedAt")),
		finish: newestFirst("createdAt", 40),
	}),
	pobrelingo_course_portfolio: items({
		id: field("id"),
		merge: preference,
		finish: (all) => newestFirst("createdAt", 200)(all).reverse(),
	}),

	pl_achievements: textSet(),
	pobrelingo_known_words: textSet(),
	pobrelingo_studied_rules: textSet(),
	pobrelingo_reading_done: textSet(),
	pobrelingo_tracks_done: textSet(),
	pobrelingo_vocabulary_notebook: textSet(200),
	pobrelingo_notification_dispatched: textSet(),
	pobrelingo_story_endings: eachKey(textSet()),
	pobrelingo_cando: eachKey(textSet()),

	pobrelingo_articles: eachKey(greater(amount("score"), field("readAt"))),
	pobrelingo_guided_course_v1: eachKey(
		greater(amount("reviews"), field("reviewAt")),
	),
	pobrelingo_pron_best_scores: eachKey(greater(Number)),
	pobrelingo_dictation_best: greater(amount("accuracy"), amount("total")),
	pobrelingo_vocab_estimate: greater(field("date")),
	pobrelingo_proficiency_result: greater(field("date")),
	pobrelingo_league_state: greater(field("weekKey"), size("history")),
	pobrelingo_word_wheel: wordWheel,
	pobrelingo_content_cache: greater(amount("version")),
	pobrelingo_streak_shield_last_use: greater(field("day")),

	pobrelingo_onboarded: greater(Number),
	pobrelingo_srs_migrated_v1: greater(Number),
	pobrelingo_last_backup: latest,
	pobrelingo_backup_snooze: latest,
	pobrelingo_mascot_bonus_day: latest,
	pobrelingo_pwa_prompt_dismissed: greater(Number),
	pobrelingo_notification_prefs: preference,
	pobrelingo_voice_speed: preference,
	pobrelingo_weekly_goal: preference,
	pobrelingo_daily_goal_min: preference,
	pobrelingo_notebook_tab: preference,
	pobrelingo_study_first: preference,
	pobrelingo_duel_name: preference,
};

/**
 * Contadores: os dois terem chegado ao mesmo número não quer dizer que é o
 * mesmo estudo. 10 XP em cada aparelho são 20.
 */
const COUNTED = new Set([
	"pl_xp",
	"pl_gems",
	"pobrelingo_streak_shields",
	"pobrelingo_study_log",
	"pobrelingo_league_xp",
	"pobrelingo_activity_log",
]);
export const isCounted = (key: string) => COUNTED.has(key);

/** Chaves com final variável (uma por aula, por cartão ou por missão do dia). */
const PREFIX_RULES: [string, Merge][] = [
	["daily_", latest],
	["pl_trend_done_", latest],
	["pobrelingo_course_draft_", greater(size("text"), size("reflection"))],
	["pobrelingo_course_session_", preference],
];

export function ruleFor(key: string): Merge | null {
	if (Object.hasOwn(RULES, key)) return RULES[key];
	return PREFIX_RULES.find(([prefix]) => key.startsWith(prefix))?.[1] ?? null;
}
