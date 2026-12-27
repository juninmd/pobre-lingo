import { describe, expect, it } from "vitest";
import { scoreSpeech } from "./speechMatch";

describe("scoreSpeech", () => {
	const target = "I would like a cup of coffee, please.";

	it("accepts the full phrase regardless of case and punctuation", () => {
		const result = scoreSpeech(target, "i would like a cup of coffee please");
		expect(result.score).toBe(100);
		expect(result.passed).toBe(true);
	});

	it("rejects an empty transcript instead of treating it as a match", () => {
		expect(scoreSpeech(target, "").passed).toBe(false);
		expect(scoreSpeech(target, "   ").score).toBe(0);
	});

	it("rejects saying a single word of a long phrase", () => {
		const result = scoreSpeech(target, "coffee");
		expect(result.passed).toBe(false);
		expect(result.score).toBeLessThan(20);
	});

	it("tolerates one recognition slip in a long phrase", () => {
		const result = scoreSpeech(target, "I would like a cup of toffee please");
		expect(result.passed).toBe(true);
	});

	it("does not reward the right words in scrambled order", () => {
		const result = scoreSpeech(target, "please coffee of cup a like would I");
		expect(result.passed).toBe(false);
	});

	it("marks which target words were heard, for feedback", () => {
		const result = scoreSpeech("think about it", "sink about it");
		expect(result.words).toEqual([
			{ word: "think", heard: false },
			{ word: "about", heard: true },
			{ word: "it", heard: true },
		]);
	});

	it("treats contractions and their expansion as the same speech", () => {
		expect(scoreSpeech("I don't know", "I do not know").passed).toBe(true);
	});

	it.each([
		["She's here.", "she is here"],
		["She is here.", "she's here"],
		["He's got a car.", "he has got a car"],
		["We've been here before.", "we have been here before"],
		["I'd like some water.", "I would like some water"],
		["Who's there?", "who is there"],
		["You shouldn’t worry.", "you should not worry"],
		["I'm going to call.", "I'm gonna call"],
		["It costs twenty dollars.", "it costs $20"],
		["It costs $20.", "it costs twenty dollars"],
		["It costs $3.50.", "it costs three dollars and fifty cents"],
		["They paid $3 million.", "they paid three million dollars"],
		["three", "3"],
		["I have twenty-one books.", "I have 21 books"],
		["There were a hundred and fifty people.", "there were 150 people"],
		["He was born in 1999.", "he was born in nineteen ninety-nine"],
		["It happened in 2010.", "it happened in twenty ten"],
		["It happened in 1905.", "it happened in nineteen oh five"],
		["The train leaves at 7:30 p.m.", "the train leaves at seven thirty pm"],
		["Wake me up at 7:05.", "wake me up at seven oh five"],
		["It's seven o'clock.", "it's 7:00"],
		["It's 7pm.", "it is seven PM"],
		["The population is 1,200,000.", "the population is 1.2 million"],
		["Water covers 71% of it.", "water covers seventy-one per cent of it"],
		["He came in twenty-first.", "he came in 21st"],
		["It is three point five.", "it is 3.5"],
		["She's my sister.", "shes my sister"],
		["They haven't finished yet.", "They havent finished yet"],
		["I guess we'll wait.", "I guess well wait"],
		["It's easier said than done.", "its easier said than done"],
		["My name's Tom.", "my name is Tom"],
		["Wait...it's late.", "wait it is late"],
		["No-don't go!", "no do not go"],
		["A 3.5-inch screen", "a three point five inch screen"],
		["A 1,000-mile trip", "a thousand mile trip"],
		["It's $5-$10.", "it is five dollars ten dollars"],
		["We won 3-0.", "we won three zero"],
		["It costs $3.5 million.", "it costs three point five million dollars"],
		["It costs $1.14.", "it costs one dollar and fourteen cents"],
		["It costs $0.99.", "it costs 99 cents"],
		["It costs $5.50.", "it costs five dollars fifty"],
		["I have two twenty-dollar bills.", "I have two $20 bills"],
		["It's a thirty-second video.", "it's a 30-second video"],
		["The twenty-second letter", "the 22nd letter"],
		["A billion people", "1 billion people"],
		["It is 20 %.", "it is 20%"],
		["It starts at 7:00 a.m.", "it starts at seven AM"],
		["8,200,000 people", "8.2 million people"],
	])("gives full marks to the same speech written another way: %s", (a, b) => {
		expect(scoreSpeech(a, b).score).toBe(100);
		expect(scoreSpeech(b, a).score).toBe(100);
	});

	it.each([
		["It costs twenty dollars.", "it costs $30"],
		["It costs $20.", "it costs 20"],
		["It costs $3.50.", "it costs $3.15"],
		["She's here.", "she was there"],
		["She's here.", "he's here"],
		["three", "tree"],
		["He was born in 1999.", "he lives in 1990"],
		["It's 7:30.", "it's 7:13"],
		["John's car.", "John is car"],
		["He is first.", "he is 2nd"],
		["She's paid twenty dollars.", "she has paid $30"],
		["She's paid $20.", "she has paid thirty dollars"],
		["There were a hundred and fifty people.", "there were five people"],
		["He was born in nineteen ninety-nine.", "he was born in 1950"],
		["You shouldn't go.", "you should go"],
		["You should go.", "you shouldn't go"],
		["Room five zero", "room five"],
	])("still rejects a different sentence: %s / %s", (a, b) => {
		expect(scoreSpeech(a, b).passed).toBe(false);
	});

	it("shows the words as written and marks each of them once", () => {
		const { words } = scoreSpeech(
			"She's paid twenty dollars, OK?",
			"she is paid $20",
		);
		expect(words).toEqual([
			{ word: "She's", heard: true },
			{ word: "paid", heard: true },
			{ word: "twenty", heard: true },
			{ word: "dollars", heard: true },
			{ word: "OK", heard: false },
		]);
	});

	it("needs both halves of a contraction to mark it as heard", () => {
		const { words } = scoreSpeech("She isn't here", "she is here");
		expect(words[1]).toEqual({ word: "isn't", heard: false });
	});

	it("survives words that are also object properties", () => {
		expect(scoreSpeech("The constructor", "the constructor").score).toBe(100);
	});

	it("survives text with no words at all", () => {
		expect(scoreSpeech("...", "!?")).toEqual({
			score: 0,
			passed: false,
			words: [],
		});
	});
});
