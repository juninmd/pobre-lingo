/**
 * Velocidade da voz em inglês, escolhida uma vez nas Configurações e aplicada
 * a toda fala sintetizada do app. Cada tela continua pedindo a própria
 * velocidade (0,8 no ditado, 0,9 no dicionário...); a preferência multiplica.
 */

export const VOICE_SPEED_KEY = "pobrelingo_voice_speed";
export const VOICE_SPEEDS = [0.75, 1, 1.25] as const;
export type VoiceSpeed = (typeof VOICE_SPEEDS)[number];

/** Ouvir de novo a mesma frase em poucos segundos: ela volta mais devagar. */
export const REPEAT_WINDOW_MS = 8000;
export const REPEAT_FACTOR = 0.8;
const MIN_RATE = 0.5;
const MAX_RATE = 2;

export interface VoicePrefs {
	speed: VoiceSpeed;
	slowerOnRepeat: boolean;
}

export const DEFAULT_VOICE_PREFS: VoicePrefs = {
	speed: 1,
	slowerOnRepeat: true,
};

const isSpeed = (value: unknown): value is VoiceSpeed =>
	VOICE_SPEEDS.includes(value as VoiceSpeed);

export function parseVoicePrefs(raw: unknown): VoicePrefs {
	if (typeof raw !== "object" || raw === null) return DEFAULT_VOICE_PREFS;
	const { speed, slowerOnRepeat } = raw as Record<string, unknown>;
	return {
		speed: isSpeed(speed) ? speed : DEFAULT_VOICE_PREFS.speed,
		slowerOnRepeat:
			typeof slowerOnRepeat === "boolean"
				? slowerOnRepeat
				: DEFAULT_VOICE_PREFS.slowerOnRepeat,
	};
}

export function loadVoicePrefs(): VoicePrefs {
	try {
		const raw = localStorage.getItem(VOICE_SPEED_KEY);
		return parseVoicePrefs(raw ? JSON.parse(raw) : null);
	} catch {
		return DEFAULT_VOICE_PREFS;
	}
}

export function saveVoicePrefs(prefs: VoicePrefs): void {
	try {
		localStorage.setItem(VOICE_SPEED_KEY, JSON.stringify(prefs));
	} catch {
		// Armazenamento cheio ou bloqueado: a escolha vale só nesta sessão.
	}
}

/**
 * Velocidade final de uma fala. Só o inglês muda: o mascote em português
 * mantém o ritmo pedido pela tela.
 */
export function effectiveRate(
	base: number,
	lang: string,
	prefs: VoicePrefs,
	repeated = false,
): number {
	if (!lang.toLowerCase().startsWith("en")) return base;
	const slow = repeated && prefs.slowerOnRepeat ? REPEAT_FACTOR : 1;
	const rate = base * prefs.speed * slow;
	return Math.min(MAX_RATE, Math.max(MIN_RATE, Math.round(rate * 100) / 100));
}

/** Lembra a última fala para saber se o pedido seguinte é um "de novo". */
export function createRepeatTracker(windowMs = REPEAT_WINDOW_MS) {
	let lastText = "";
	let lastAt = Number.NEGATIVE_INFINITY;
	return (text: string, now: number): boolean => {
		const repeated = text === lastText && now - lastAt <= windowMs;
		lastText = text;
		lastAt = now;
		return repeated;
	};
}
