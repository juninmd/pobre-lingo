import { beforeEach, describe, expect, it } from "vitest";
import {
	createRepeatTracker,
	DEFAULT_VOICE_PREFS,
	effectiveRate,
	loadVoicePrefs,
	parseVoicePrefs,
	saveVoicePrefs,
	VOICE_SPEED_KEY,
} from "./voiceSpeed";

describe("voiceSpeed", () => {
	beforeEach(() => localStorage.clear());

	it("multiplies the screen's own rate by the chosen speed for English", () => {
		const slow = { speed: 0.75, slowerOnRepeat: true } as const;
		expect(effectiveRate(0.8, "en-US", slow)).toBe(0.6);
		expect(effectiveRate(1, "en-GB", { ...slow, speed: 1.25 })).toBe(1.25);
	});

	it("keeps Portuguese speech at the rate the screen asked for", () => {
		expect(
			effectiveRate(1, "pt-BR", { ...DEFAULT_VOICE_PREFS, speed: 0.75 }),
		).toBe(1);
	});

	it("slows a repeat by 20% only when the option is on", () => {
		expect(effectiveRate(1, "en-US", DEFAULT_VOICE_PREFS, true)).toBe(0.8);
		expect(
			effectiveRate(
				1,
				"en-US",
				{ ...DEFAULT_VOICE_PREFS, slowerOnRepeat: false },
				true,
			),
		).toBe(1);
	});

	it("never goes below 0.5 or above 2", () => {
		const slow = { speed: 0.75, slowerOnRepeat: true } as const;
		expect(effectiveRate(0.6, "en-US", slow, true)).toBe(0.5);
		expect(effectiveRate(1.9, "en-US", { ...slow, speed: 1.25 })).toBe(2);
	});

	it("treats the same text within the window as a repeat, other text as new", () => {
		const isRepeat = createRepeatTracker(8000);
		expect(isRepeat("hello", 0)).toBe(false);
		expect(isRepeat("hello", 5000)).toBe(true);
		expect(isRepeat("hello", 20000)).toBe(false);
		expect(isRepeat("bye", 21000)).toBe(false);
	});

	it("falls back to defaults on missing, broken or unknown values", () => {
		expect(loadVoicePrefs()).toEqual(DEFAULT_VOICE_PREFS);
		localStorage.setItem(VOICE_SPEED_KEY, "{oops");
		expect(loadVoicePrefs()).toEqual(DEFAULT_VOICE_PREFS);
		expect(parseVoicePrefs({ speed: 3, slowerOnRepeat: "yes" })).toEqual(
			DEFAULT_VOICE_PREFS,
		);
	});

	it("round-trips the saved choice", () => {
		saveVoicePrefs({ speed: 1.25, slowerOnRepeat: false });
		expect(loadVoicePrefs()).toEqual({ speed: 1.25, slowerOnRepeat: false });
	});
});
