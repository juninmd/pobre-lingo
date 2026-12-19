import { MAX_ITEMS, sanitizeItem } from "./content.mjs";

const toItem = (row) => ({
	id: row.id,
	kind: row.kind,
	level: row.level,
	title: row.title,
	body: row.body,
});

/**
 * Conteúdo versionado no Postgres: o cliente pede só o que mudou desde a versão
 * que já tem em cache. O pool é injetável para testar o SQL sem banco, e o
 * driver é carregado sob demanda para os testes não exigirem o pacote `pg`.
 * Um pool injetado precisa expor `query()` e `connect()` (o cliente devolvido
 * por `connect()` implementa `query()` e `release()`), como o `pg.Pool`.
 */
export async function createContentStore(
	connectionString,
	{ pool: provided } = {},
) {
	let pool = provided;
	if (!pool) {
		const { default: pg } = await import("pg");
		pool = new pg.Pool({
			connectionString,
			max: 2,
			connectionTimeoutMillis: 5_000,
		});
		pool.on("error", (error) => console.error("pg content pool error", error));
	}

	return {
		enabled: true,
		async init() {
			await pool.query(`CREATE TABLE IF NOT EXISTS content_items (
				id text PRIMARY KEY,
				kind text NOT NULL,
				level text NOT NULL,
				title text NOT NULL,
				body jsonb NOT NULL,
				version integer NOT NULL,
				updated_at timestamptz NOT NULL DEFAULT now()
			)`);
			await pool.query(
				"CREATE INDEX IF NOT EXISTS content_items_version_idx ON content_items (version)",
			);
		},
		async version() {
			const { rows } = await pool.query(
				"SELECT COALESCE(MAX(version), 0) AS version FROM content_items",
			);
			return Number(rows[0]?.version ?? 0);
		},
		async listSince(since = 0) {
			const { rows } = await pool.query(
				`SELECT id, kind, level, title, body FROM content_items
				 WHERE version > $1 ORDER BY version, id LIMIT $2`,
				[since, MAX_ITEMS],
			);
			return rows.map(toItem);
		},
		async upsertMany(items, version) {
			// Transação numa conexão dedicada: pool.query() pode trocar de
			// conexão entre BEGIN, INSERT e COMMIT, quebrando a atomicidade.
			const client = await pool.connect();
			try {
				await client.query("BEGIN");
				for (const raw of items) {
					const item = sanitizeItem(raw);
					await client.query(
						`INSERT INTO content_items (id, kind, level, title, body, version)
						 VALUES ($1, $2, $3, $4, $5::jsonb, $6)
						 ON CONFLICT (id) DO UPDATE SET
							kind = EXCLUDED.kind,
							level = EXCLUDED.level,
							title = EXCLUDED.title,
							body = EXCLUDED.body,
							version = EXCLUDED.version,
							updated_at = now()`,
						[
							item.id,
							item.kind,
							item.level,
							item.title,
							JSON.stringify(item.body),
							version,
						],
					);
				}
				await client.query("COMMIT");
			} catch (error) {
				await client.query("ROLLBACK");
				throw error;
			} finally {
				client.release();
			}
		},
		async ping() {
			await pool.query("SELECT 1");
		},
		close: () => (provided ? Promise.resolve() : pool.end()),
	};
}
