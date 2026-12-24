/** Loop A–B: repete um trecho qualquer de áudio/vídeo para treinar escuta. */

export type AbLoopState = {
	/** Início do trecho, em segundos. */
	a: number | null;
	/** Fim do trecho, em segundos. */
	b: number | null;
};

export const EMPTY_AB_LOOP: AbLoopState = { a: null, b: null };
/** Trecho mínimo: evita um loop preso em um único instante. */
export const MIN_LOOP_SECONDS = 0.5;

function validTime(time: number): boolean {
	return Number.isFinite(time) && time >= 0;
}

export function isAbLoopActive(loop: AbLoopState): boolean {
	return (
		loop.a !== null &&
		loop.b !== null &&
		validTime(loop.a) &&
		validTime(loop.b) &&
		loop.b - loop.a >= MIN_LOOP_SECONDS
	);
}

/** Define A; mantém o B antigo só se ele continuar depois do novo início. */
export function markLoopStart(loop: AbLoopState, time: number): AbLoopState {
	if (!validTime(time)) return loop;
	const b =
		loop.b !== null && loop.b - time >= MIN_LOOP_SECONDS ? loop.b : null;
	return { a: time, b };
}

/** Define B depois de A; ignora um fim antes do trecho mínimo. */
export function markLoopEnd(loop: AbLoopState, time: number): AbLoopState {
	if (!validTime(time) || loop.a === null) return loop;
	if (time - loop.a < MIN_LOOP_SECONDS) return loop;
	return { a: loop.a, b: time };
}

/** Para onde voltar quando a mídia passa de B; `null` se não há loop ativo. */
export function loopJumpTarget(loop: AbLoopState, time: number): number | null {
	if (!isAbLoopActive(loop) || loop.a === null || loop.b === null) return null;
	return time >= loop.b ? loop.a : null;
}

export function formatLoopTime(seconds: number): string {
	const safe = Number.isFinite(seconds) ? Math.max(0, seconds) : 0;
	const tenths = Math.round(safe * 10);
	const minutes = Math.floor(tenths / 600);
	const restTenths = tenths % 600;
	return `${minutes}:${(restTenths / 10).toFixed(1).padStart(4, "0")}`;
}

export function describeAbLoop(loop: AbLoopState): string {
	if (loop.a === null) return "Marque A e B para repetir só um trecho.";
	if (loop.b === null || !isAbLoopActive(loop)) {
		return `A em ${formatLoopTime(loop.a)} · marque B pelo menos ${MIN_LOOP_SECONDS.toFixed(1)} s depois.`;
	}
	return `Repetindo ${formatLoopTime(loop.a)} → ${formatLoopTime(loop.b)}`;
}
