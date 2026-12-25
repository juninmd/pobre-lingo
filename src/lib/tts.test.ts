import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { saveVoicePrefs } from "./voiceSpeed";

class FakeUtterance {
	text: string;
	lang = "";
	rate = 1;
	pitch = 1;
	voice: unknown = null;
	constructor(text: string) {
		this.text = text;
	}
}

const spoken: FakeUtterance[] = [];

describe("tts.speak", () => {
	beforeEach(() => {
		localStorage.clear();
		spoken.length = 0;
		vi.stubGlobal("SpeechSynthesisUtterance", FakeUtterance);
		vi.stubGlobal("speechSynthesis", {
			getVoices: () => [],
			cancel: vi.fn(),
			speak: (u: FakeUtterance) => spoken.push(u),
		});
		vi.resetModules();
	});
	afterEach(() => vi.unstubAllGlobals());

	it("applies the chosen speed and slows down a quick repeat", async () => {
		saveVoicePrefs({ speed: 0.75, slowerOnRepeat: true });
		const { tts } = await import("./tts");
		tts.speak("How are you?", "en-US", 0.8);
		tts.speak("How are you?", "en-US", 0.8);
		expect(spoken.map((u) => u.rate)).toEqual([0.6, 0.5]);
	});

	it("leaves the Portuguese mascot at its own rate", async () => {
		saveVoicePrefs({ speed: 1.25, slowerOnRepeat: true });
		const { tts } = await import("./tts");
		tts.speak("Bom dia!", "pt-BR");
		expect(spoken[0].rate).toBe(1);
	});
});
