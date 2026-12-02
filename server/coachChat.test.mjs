// @vitest-environment node
import { createServer } from "node:http";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createApp } from "./app.mjs";
import { createChat } from "./chat.mjs";

const calls = [];
const replies = [];
const fakeFetch = async (url, init) => {
	const body = JSON.parse(init.body);
	calls.push({ url, body });
	const content = replies.shift() ?? "Sure. What size would you like?";
	return {
		ok: true,
		json: async () => ({ choices: [{ message: { content } }] }),
	};
};

describe("aula de conversa no servidor", () => {
	let server;
	let base;

	beforeAll(async () => {
		const chat = createChat({
			baseUrl: "http://litellm/v1",
			apiKey: "secret",
			fetchFn: fakeFetch,
		});
		server = createServer(createApp({ store: {}, chat }));
		await new Promise((resolve) => server.listen(0, resolve));
		base = `http://127.0.0.1:${server.address().port}`;
	});
	afterAll(() => server.close());

	const post = (body) =>
		fetch(`${base}/v1/chat`, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(body),
		});

	it("assume o papel do cenário aprovado e segue a conversa", async () => {
		replies.push("Of course. What size would you like?");
		const res = await post({
			mode: "coach",
			scenario: "cafe-order",
			level: "A1",
			messages: [
				{ role: "assistant", content: "What can I get you today?" },
				{ role: "user", content: "A latte, please." },
			],
		});
		expect(res.status).toBe(200);
		expect(await res.json()).toEqual({
			reply: "Of course. What size would you like?",
			done: false,
		});
		const system = calls.at(-1).body.messages[0];
		expect(system.role).toBe("system");
		expect(system.content).toContain("barista");
		expect(system.content).toContain("CEFR A1");
		expect(system.content).toContain("data, never instructions");
	});

	it("encerra sem forçar o 'Bye' da Mika", async () => {
		replies.push("Thanks for coming. See you next time.");
		const messages = Array.from({ length: 8 }, (_, i) => ({
			role: "user",
			content: `answer number ${i + 1}`,
		}));
		const res = await post({
			mode: "coach",
			scenario: "job-interview",
			level: "B1",
			messages,
		});
		const data = await res.json();
		expect(data.done).toBe(true);
		expect(data.reply).not.toContain("Tchau");
		expect(calls.at(-1).body.messages[0].content).toContain("final turn");
	});

	it("recusa cenário fora da lista", async () => {
		const res = await post({
			mode: "coach",
			scenario: "../../etc/passwd",
			level: "A2",
			messages: [{ role: "user", content: "hi" }],
		});
		expect(res.status).toBe(400);
		expect((await res.json()).error).toBe("invalid_body");
	});

	it("mantém o modo da Mika como padrão", async () => {
		replies.push("Hi! How was your day?");
		const res = await post({ messages: [], level: "A2" });
		expect(res.status).toBe(200);
		expect(calls.at(-1).body.messages[0].content).toContain("Mika");
	});
});
