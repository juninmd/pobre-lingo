/**
 * Escolhe quais atividades aparecem na aba Hoje. A revisão vence quando há
 * cartas vencidas; o resto gira com o dia, para a tela não repetir sempre os
 * mesmos convites.
 */

export const PICKS_PER_DAY = 4;

/** `count` itens do catálogo a partir de um ponto que anda um passo por dia. */
export function rotateForDay<T>(
	pool: readonly T[],
	day: number,
	count: number,
): T[] {
	if (pool.length === 0 || count <= 0) return [];
	const start = ((Math.floor(day) % pool.length) + pool.length) % pool.length;
	const size = Math.min(count, pool.length);
	return Array.from(
		{ length: size },
		(_, i) => pool[(start + i) % pool.length],
	);
}

/** A revisão, quando existe, entra primeiro e tira um lugar da rotação. */
export function pickToday<T>(
	review: T | null,
	pool: readonly T[],
	day: number,
	count = PICKS_PER_DAY,
): T[] {
	const rest = rotateForDay(pool, day, review ? count - 1 : count);
	return review ? [review, ...rest] : rest;
}
