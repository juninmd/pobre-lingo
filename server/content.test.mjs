// @vitest-environment node
import { createServer } from "node:http";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createApp } from "./app.mjs";

const items = [
	{
		id: "ff-actually",
		kind: "false-friend",
		level: "B1",
		title: "actually",
		body: { pt: "na verdade", en: "I actually liked it." },
	},
];

const calls = [];
const content = {
	enabled: true,
	version: async () => 7,
	listSince: async (since) => {
		calls.push(since);
		return since === 0 ? items : [];
	},
};

describe("conteúdo versionado", () => {
	let server;
	let base;

	beforeAll(async () => {
		server = createServer(createApp({ store: {}, content }));
		await new Promise((resolve) => server.listen(0, resolve));
		base = `http://127.0.0.1:${server.address().port}`;
	});
	afterAll(() => server.close());

	it("entrega a versão e os itens do pacote", async () => {
		const res = await fetch(`${base}/v1/content`);
		expect(res.status).toBe(200);
		expect(await res.json()).toEqual({ version: 7, items });
		expect(calls.at(-1)).toBe(0);
	});

	it("pede só o que mudou desde a versão em cache", async () => {
		const res = await fetch(`${base}/v1/content?since=5`);
		expect(res.status).toBe(200);
		expect(calls.at(-1)).toBe(5);
	});

	it("recusa versão inválida em vez de assumir zero", async () => {
		for (const since of ["abc", "-1", "1.5", "99999999"]) {
			const res = await fetch(`${base}/v1/content?since=${since}`);
			expect(res.status).toBe(400);
			expect((await res.json()).error).toBe("invalid_since");
		}
	});

	it("responde 405 para métodos que não são GET", async () => {
		const res = await fetch(`${base}/v1/content`, { method: "POST" });
		expect(res.status).toBe(405);
	});

	it("responde 503 quando o conteúdo está desligado", async () => {
		const other = createServer(createApp({ store: {}, content: null }));
		await new Promise((resolve) => other.listen(0, resolve));
		const url = `http://127.0.0.1:${other.address().port}/v1/content`;
		const res = await fetch(url);
		expect(res.status).toBe(503);
		other.close();
	});
});
