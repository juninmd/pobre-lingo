import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { VoiceSpeedCard } from "@/components/settings/VoiceSpeedCard";
import { loadVoicePrefs } from "@/lib/voiceSpeed";

const speak = vi.hoisted(() => vi.fn());
vi.mock("@/lib/tts", () => ({ tts: { speak } }));

describe("VoiceSpeedCard", () => {
	beforeEach(() => {
		localStorage.clear();
		speak.mockClear();
	});

	it("starts on Normal and saves a slower choice", () => {
		render(<VoiceSpeedCard />);
		expect(screen.getByRole("button", { name: /Normal/ })).toHaveAttribute(
			"aria-pressed",
			"true",
		);
		fireEvent.click(screen.getByRole("button", { name: /Devagar/ }));
		expect(screen.getByRole("button", { name: /Devagar/ })).toHaveAttribute(
			"aria-pressed",
			"true",
		);
		expect(loadVoicePrefs().speed).toBe(0.75);
	});

	it("plays a sample sentence", () => {
		render(<VoiceSpeedCard />);
		fireEvent.click(screen.getByRole("button", { name: /Ouvir exemplo/ }));
		expect(speak).toHaveBeenCalledWith(expect.stringMatching(/slower/));
	});
});
