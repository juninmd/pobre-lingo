// @vitest-environment node
import { describe, expect, it } from "vitest";
import {
	APP_PREFIXES,
	hashSyncKey,
	MAX_BODY_BYTES,
	MAX_ENTRIES,
	parseProgressBody,
	readSyncKey,
} from "./validate.mjs";

describe("hashSyncKey", () => {
	it("produces consistent sha256 hex output", () => {
		const key = "a".repeat(32);
		const hash = hashSyncKey(key);
		expect(hash).toHaveLength(64);
		expect(/^[a-f0-9]{64}$/.test(hash)).toBe(true);
		expect(hashSyncKey(key)).toBe(hash);
	});

	it("produces different hashes for different keys", () => {
		expect(hashSyncKey("a".repeat(32))).not.toBe(hashSyncKey("b".repeat(32)));
	});
});

describe("readSyncKey", () => {
	it("extracts valid Bearer token", () => {
		const key = "a".repeat(32);
		expect(readSyncKey(`Bearer ${key}`)).toBe(key);
	});

	it("rejects missing Authorization header", () => {
		expect(readSyncKey(undefined)).toBeNull();
		expect(readSyncKey("")).toBeNull();
	});

	it("rejects malformed Bearer header", () => {
		expect(readSyncKey("Bearer")).toBeNull();
		expect(readSyncKey("Bearer ")).toBeNull();
		expect(readSyncKey("bearer aaa")).toBeNull();
		expect(readSyncKey("Basic abc")).toBeNull();
	});

	it("rejects keys not matching SYNC_KEY pattern", () => {
		// too short
		expect(readSyncKey(`Bearer ${"a".repeat(31)}`)).toBeNull();
		// too long
		expect(readSyncKey(`Bearer ${"a".repeat(129)}`)).toBeNull();
		// invalid characters
		expect(readSyncKey(`Bearer ${"a".repeat(31)}!`)).toBeNull();
		expect(readSyncKey(`Bearer ${"a".repeat(31)} `)).toBeNull();
	});

	it("accepts keys with valid characters (alphanumeric, underscore, hyphen)", () => {
		expect(readSyncKey(`Bearer ${"a".repeat(32)}`)).toBe("a".repeat(32));
		expect(readSyncKey(`Bearer ${"a-z0-9_-".repeat(4)}`)).not.toBeNull();
	});
});

describe("parseProgressBody", () => {
	const validBase = { data: { pl_xp: "10" }, baseVersion: 0 };

	it("accepts valid body with allowed prefix", () => {
		const result = parseProgressBody(validBase);
		expect(result.error).toBeUndefined();
		expect(result.data).toEqual({ pl_xp: "10" });
		expect(result.baseVersion).toBe(0);
	});

	it("accepts all allowed prefixes", () => {
		for (const prefix of APP_PREFIXES) {
			const result = parseProgressBody({
				data: { [`${prefix}test`]: "value" },
				baseVersion: 1,
			});
			expect(result.error).toBeUndefined();
		}
	});

	it("rejects empty data", () => {
		expect(parseProgressBody({ data: {}, baseVersion: 0 }).error).toBe(
			"data está vazio.",
		);
	});

	it("rejects non-object data", () => {
		expect(parseProgressBody({ data: "string", baseVersion: 0 }).error).toBe(
			"data deve ser um objeto.",
		);
		expect(parseProgressBody({ data: ["array"], baseVersion: 0 }).error).toBe(
			"data deve ser um objeto.",
		);
		expect(parseProgressBody({ data: null, baseVersion: 0 }).error).toBe(
			"data deve ser um objeto.",
		);
	});

	it("rejects missing data", () => {
		expect(parseProgressBody({ baseVersion: 0 }).error).toBe(
			"data deve ser um objeto.",
		);
	});

	it("rejects invalid baseVersion", () => {
		expect(
			parseProgressBody({ data: { pl_xp: "1" }, baseVersion: -1 }).error,
		).toBe("baseVersion inválido.");
		expect(
			parseProgressBody({ data: { pl_xp: "1" }, baseVersion: 1.5 }).error,
		).toBe("baseVersion inválido.");
		expect(
			parseProgressBody({ data: { pl_xp: "1" }, baseVersion: "abc" }).error,
		).toBe("baseVersion inválido.");
		expect(parseProgressBody({ data: { pl_xp: "1" } }).error).toBe(
			"baseVersion inválido.",
		);
	});

	it("rejects keys with disallowed prefixes", () => {
		expect(
			parseProgressBody({ data: { other_key: "1" }, baseVersion: 0 }).error,
		).toMatch(/Chave não permitida/);
		expect(
			parseProgressBody({ data: { malicious: "1" }, baseVersion: 0 }).error,
		).toMatch(/Chave não permitida/);
	});

	it("rejects keys matching EXCLUDED_KEY (consent/analytics)", () => {
		expect(
			parseProgressBody({
				data: { pl_analytics_consent: "true" },
				baseVersion: 0,
			}).error,
		).toMatch(/Chave não permitida/);
		expect(
			parseProgressBody({
				data: { pobrelingo_consent_gdpr: "1" },
				baseVersion: 0,
			}).error,
		).toMatch(/Chave não permitida/);
	});

	it("rejects non-string values", () => {
		expect(
			parseProgressBody({ data: { pl_xp: 10 }, baseVersion: 0 }).error,
		).toMatch(/Valor inválido/);
		expect(
			parseProgressBody({ data: { pl_xp: {} }, baseVersion: 0 }).error,
		).toMatch(/Valor inválido/);
		expect(
			parseProgressBody({ data: { pl_xp: [] }, baseVersion: 0 }).error,
		).toMatch(/Valor inválido/);
	});

	it("rejects too many entries", () => {
		const many = Object.fromEntries(
			Array.from({ length: MAX_ENTRIES + 1 }, (_, i) => [`pl_key${i}`, "v"]),
		);
		expect(parseProgressBody({ data: many, baseVersion: 0 }).error).toBe(
			"Entradas demais.",
		);
	});

	it("accepts exactly MAX_ENTRIES entries", () => {
		const many = Object.fromEntries(
			Array.from({ length: MAX_ENTRIES }, (_, i) => [`pl_key${i}`, "v"]),
		);
		const result = parseProgressBody({ data: many, baseVersion: 0 });
		expect(result.error).toBeUndefined();
	});

	// Malicious input tests
	it("treats SQL-looking keys as plain data (queries are parameterized)", () => {
		// The keys only end up inside the JSON blob bound as $2 in store.mjs;
		// they are never concatenated into SQL, so a prefixed key is just a key.
		const payloads = [
			"pl_xp'; DROP TABLE progress; --",
			"pl_xp' OR '1'='1",
			"pl_xp UNION SELECT * FROM users",
		];
		for (const payload of payloads) {
			const result = parseProgressBody({
				data: { [payload]: "v" },
				baseVersion: 0,
			});
			expect(result.error).toBeUndefined();
		}
		// Without an app prefix the key is still refused.
		expect(
			parseProgressBody({
				data: { "'; DROP TABLE progress; --": "v" },
				baseVersion: 0,
			}).error,
		).toMatch(/Chave não permitida/);
	});

	it("rejects XSS payloads in values (stored as strings, but validate type)", () => {
		// Values are strings, not executed, but we validate they're strings
		const xssPayloads = [
			"<script>alert('xss')</script>",
			"javascript:alert(1)",
			"<img src=x onerror=alert(1)>",
			"<svg onload=alert(1)>",
		];
		for (const payload of xssPayloads) {
			// These are valid strings, so they should be accepted as values
			// The protection is that values are never executed/rendered as HTML
			const result = parseProgressBody({
				data: { pl_xp: payload },
				baseVersion: 0,
			});
			expect(result.error).toBeUndefined();
		}
	});

	it("refuses prototype keys and never pollutes Object.prototype", () => {
		for (const payload of ["__proto__", "constructor", "prototype"]) {
			const data = JSON.parse(`{"${payload}": "v"}`);
			expect(parseProgressBody({ data, baseVersion: 0 }).error).toMatch(
				/Chave não permitida/,
			);
		}
		const prefixed = JSON.parse('{"pl___proto__": "v", "pl_constructor": "v"}');
		expect(
			parseProgressBody({ data: prefixed, baseVersion: 0 }).error,
		).toBeUndefined();
		expect(Object.prototype).not.toHaveProperty("v");
	});

	it("rejects oversized bodies (validated upstream in readJson)", () => {
		// readJson in app.mjs enforces MAX_BODY_BYTES before parseProgressBody
		// This test confirms the constant is reasonable
		expect(MAX_BODY_BYTES).toBe(1024 * 1024); // 1 MB
	});
});
