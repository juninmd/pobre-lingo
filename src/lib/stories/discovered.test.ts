import { beforeEach, describe, expect, it } from "vitest";
import { discoverEnding, discoveredFor, loadDiscovered } from "./discovered";

describe("finais descobertos", () => {
	beforeEach(() => window.localStorage.clear());

	it("guarda o final de uma história", () => {
		discoverEnding("umbrella-mixup", "end-good");
		expect(discoveredFor("umbrella-mixup")).toEqual(["end-good"]);
	});

	it("não duplica o mesmo final", () => {
		discoverEnding("umbrella-mixup", "end-good");
		discoverEnding("umbrella-mixup", "end-good");
		expect(discoveredFor("umbrella-mixup")).toEqual(["end-good"]);
	});

	it("separa histórias diferentes", () => {
		discoverEnding("a", "x");
		discoverEnding("b", "y");
		expect(loadDiscovered()).toEqual({ a: ["x"], b: ["y"] });
	});

	it("ignora lixo salvo por outra versão", () => {
		window.localStorage.setItem(
			"pobrelingo_story_endings",
			JSON.stringify({ a: [1, 2], b: "x" }),
		);
		expect(loadDiscovered()).toEqual({});
		expect(discoveredFor("a")).toEqual([]);
	});
});
