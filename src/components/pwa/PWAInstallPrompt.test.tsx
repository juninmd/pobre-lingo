import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PWAInstallPrompt } from "./PWAInstallPrompt";

const dismissPrompt = vi.fn();
const promptInstall = vi.fn();

const mockState = {
	isInstallable: false,
	isInstalled: false,
	isIOS: false,
	wasPromptDismissed: false,
	promptInstall,
	dismissPrompt,
};

vi.mock("@/hooks/usePWAInstall", () => ({
	usePWAInstall: () => mockState,
}));

vi.mock("@/lib/platform", () => ({
	IS_DESKTOP: false,
}));

describe("PWAInstallPrompt", () => {
	beforeEach(() => {
		dismissPrompt.mockClear();
		promptInstall.mockClear();
		mockState.isInstallable = false;
		mockState.isInstalled = false;
		mockState.isIOS = false;
		mockState.wasPromptDismissed = false;
	});

	it("shows iOS instructions when not installed and not dismissed", () => {
		mockState.isIOS = true;
		render(<PWAInstallPrompt />);
		expect(screen.getByText("Instale o PobreLingo")).toBeInTheDocument();
		expect(screen.getByText(/Adicionar à Tela Inicial/)).toBeInTheDocument();
		fireEvent.click(screen.getByLabelText("Fechar"));
		expect(dismissPrompt).toHaveBeenCalledTimes(1);
	});

	it("hides iOS instructions when prompt was dismissed", () => {
		mockState.isIOS = true;
		mockState.wasPromptDismissed = true;
		const { container } = render(<PWAInstallPrompt />);
		expect(container.firstChild).toBeNull();
	});

	it("shows install button for installable non-iOS browsers", () => {
		mockState.isInstallable = true;
		render(<PWAInstallPrompt />);
		fireEvent.click(screen.getByRole("button", { name: "Instalar" }));
		expect(promptInstall).toHaveBeenCalledTimes(1);
	});

	it("renders nothing when already installed", () => {
		mockState.isIOS = true;
		mockState.isInstalled = true;
		const { container } = render(<PWAInstallPrompt />);
		expect(container.firstChild).toBeNull();
	});
});
