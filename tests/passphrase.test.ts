import { afterEach, describe, expect, spyOn, test } from "bun:test";
import { checkWordlist, defaultPassphraseOptions, EFF_LARGE, generatePassphrase, passphraseEntropy } from "../src/passphrase.ts";
import { EFF_SHORT } from "../src/eff-short.ts";

/** Makes crypto.getRandomValues return these numbers, one for each call, in order. */
function randomValues(...values: number[]) {
	const queue = [...values];
	return spyOn(crypto, "getRandomValues").mockImplementation(((array: Uint32Array) => {
		if (queue.length === 0) throw new Error("No random values left");
		array[0] = queue.shift()!;
		return array;
	}) as typeof crypto.getRandomValues);
}

afterEach(() => {
	(crypto.getRandomValues as { mockRestore?: () => void }).mockRestore?.();
});

describe("word lists", () => {
	test("hold the EFF words, each once", () => {
		expect(EFF_LARGE).toHaveLength(7776);
		expect(new Set(EFF_LARGE).size).toBe(7776);
		expect(EFF_LARGE[0]).toBe("abacus");
		expect(EFF_LARGE.at(-1)).toBe("zoom");
		expect(EFF_SHORT).toHaveLength(1296);
		expect(new Set(EFF_SHORT).size).toBe(1296);
		expect(EFF_SHORT[0]).toBe("acid");
	});

	test("can not be changed", () => {
		expect(Object.isFrozen(EFF_LARGE)).toBe(true);
		expect(Object.isFrozen(EFF_SHORT)).toBe(true);
	});

	test("refuses lists that would be weaker than they look", () => {
		expect(() => checkWordlist(["only"])).toThrow(RangeError);
		expect(() => checkWordlist(["apple", "pear", "apple"])).toThrow(RangeError);
		expect(() => checkWordlist(["apple", ""])).toThrow(TypeError);
		expect(() => checkWordlist(["apple", " pear"])).toThrow(TypeError);
		expect(() => checkWordlist(["apple", 7 as unknown as string])).toThrow(TypeError);
		expect(() => checkWordlist(["apple", "pear"])).not.toThrow();
	});
});

describe("generatePassphrase", () => {
	test("makes 6 capitalized EFF words with one digit by default", () => {
		const passphrase = generatePassphrase();
		const words = passphrase.split("-");
		expect(words).toHaveLength(defaultPassphraseOptions.words);
		expect(passphrase.match(/\d/g)).toHaveLength(1);
		for (const word of words) {
			expect(word[0]).toBe(word[0]!.toUpperCase());
			expect(EFF_LARGE).toContain(word.replace(/\d$/, "").toLowerCase());
		}
	});

	test("puts the words together exactly as the random numbers say", () => {
		// Words 0, 1 and 7775, then the digit after word 2, then the digit 4.
		randomValues(0, 1, 7775, 2, 4);
		expect(generatePassphrase({ words: 3 })).toBe("Abacus-Abdomen-Zoom4");
	});

	test("draws again instead of favouring the first words", () => {
		// 2^32 is 2560 more than a multiple of 7776, so the top 2560 numbers would make the first 2560 words a little more likely.
		const usable = 2 ** 32 - (2 ** 32 % 7776);
		const random = randomValues(usable, 2 ** 32 - 1, usable - 1);
		expect(generatePassphrase({ words: 1, number: false, capitalize: false })).toBe("zoom");
		expect(random).toHaveBeenCalledTimes(3);
	});

	test("chooses every word equally often", () => {
		const wordlist = ["red", "green", "blue"];
		const counts = new Map<string, number>();
		for (const word of generatePassphrase({
			words: 30_000,
			separator: " ",
			capitalize: false,
			number: false,
			wordlist,
		}).split(" "))
			counts.set(word, (counts.get(word) ?? 0) + 1);
		for (const word of wordlist) expect(Math.abs(counts.get(word)! - 10_000)).toBeLessThan(500);
	});

	test("has no upper limit on words", () => {
		expect(generatePassphrase({ words: 1 }).split("-")).toHaveLength(1);
		expect(generatePassphrase({ words: 25, number: false }).split("-")).toHaveLength(25);
		expect(generatePassphrase({ words: 200, separator: " " }).split(" ")).toHaveLength(200);
	});

	test("refuses a word count that is not a whole number of at least 1", () => {
		for (const words of [0, -1, 2.5, Number.NaN, Number.POSITIVE_INFINITY]) expect(() => generatePassphrase({ words })).toThrow(RangeError);
	});

	test("follows the separator, capital letter and number options", () => {
		expect(generatePassphrase({ separator: " " }).split(" ")).toHaveLength(6);
		expect(generatePassphrase({ separator: "" })).toMatch(/^([A-Z][a-z-]*\d?){6}$/);
		expect(generatePassphrase({ capitalize: false, number: false })).toMatch(/^[a-z-]+$/);
		expect(generatePassphrase({ number: false })).not.toMatch(/\d/);
	});

	test("uses a custom word list", () => {
		const wordlist = ["alpha", "beta"];
		expect(
			generatePassphrase({
				wordlist,
				words: 4,
				capitalize: false,
				number: false,
			})
				.split("-")
				.every((word) => wordlist.includes(word)),
		).toBe(true);
		expect(() => generatePassphrase({ wordlist: ["same", "same"] })).toThrow(RangeError);
	});

	test("uses crypto.getRandomValues and never Math.random", () => {
		const math = spyOn(Math, "random");
		generatePassphrase({ words: 20 });
		expect(math).not.toHaveBeenCalled();
		math.mockRestore();
	});
});

describe("passphraseEntropy", () => {
	test("counts the words and where the digit goes", () => {
		expect(passphraseEntropy()).toBeCloseTo(6 * Math.log2(7776) + Math.log2(60), 10);
		expect(passphraseEntropy()).toBeCloseTo(83.46, 2);
		expect(passphraseEntropy({ number: false })).toBeCloseTo(77.55, 2);
		expect(passphraseEntropy({ words: 4, number: false, wordlist: EFF_SHORT })).toBeCloseTo(4 * Math.log2(1296), 10);
	});

	test("does not count capital letters or the separator", () => {
		expect(passphraseEntropy({ capitalize: false, separator: "" })).toBe(passphraseEntropy());
	});
});
