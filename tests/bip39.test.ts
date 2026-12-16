import { describe, expect, spyOn, test } from "bun:test";
import {
	checkBip39Wordlist,
	entropyToMnemonic,
	generateMnemonic,
	mnemonicLengths,
	mnemonicToEntropy,
	validateMnemonic,
	type MnemonicLength,
} from "../src/bip39.ts";
import { BIP39_ENGLISH } from "../src/bip39-english.ts";
import { EFF_SHORT } from "../src/eff-short.ts";
import { generatePassphrase } from "../src/passphrase.ts";
import vectors from "./vectors/bip39-english.json";

const fromHex = (hex: string) => Uint8Array.from(hex.match(/../g)!, (pair) => Number.parseInt(pair, 16));
const toHex = (bytes: Uint8Array) => [...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("");
const allVectors = [...vectors.official, ...vectors.extra];

describe("BIP39 English word list", () => {
	test("is the official list", () => {
		expect(BIP39_ENGLISH).toHaveLength(2048);
		expect(BIP39_ENGLISH[0]).toBe("abandon");
		expect(BIP39_ENGLISH[2047]).toBe("zoo");
		expect(Object.isFrozen(BIP39_ENGLISH)).toBe(true);
		expect(() => checkBip39Wordlist(BIP39_ENGLISH)).not.toThrow();
	});

	test("refuses lists that are not BIP39 lists", () => {
		expect(() => checkBip39Wordlist(EFF_SHORT)).toThrow(RangeError);
		expect(() => checkBip39Wordlist([...BIP39_ENGLISH.slice(0, 2047), "abandon"])).toThrow(RangeError);
		expect(() => checkBip39Wordlist([...BIP39_ENGLISH.slice(0, 2047), "two words"])).toThrow(TypeError);
		// "é" written as one character is not in the NFKD form the standard uses.
		expect(() => checkBip39Wordlist([...BIP39_ENGLISH.slice(0, 2047), "café"])).toThrow(TypeError);
	});

	test("also works for ordinary passphrases", () => {
		expect(generatePassphrase({ wordlist: BIP39_ENGLISH, words: 4 }).split("-")).toHaveLength(4);
	});
});

describe("entropyToMnemonic", () => {
	test("matches every test vector", async () => {
		expect(vectors.official).toHaveLength(24);
		for (const { entropy, mnemonic } of allVectors) expect(await entropyToMnemonic(fromHex(entropy), BIP39_ENGLISH)).toBe(mnemonic);
	});

	test("covers every length", () => {
		expect(new Set(allVectors.map(({ mnemonic }) => mnemonic.split(" ").length))).toEqual(new Set(mnemonicLengths));
	});

	test("refuses entropy of another size", async () => {
		for (const size of [0, 15, 17, 33]) await expect(entropyToMnemonic(new Uint8Array(size), BIP39_ENGLISH)).rejects.toThrow(RangeError);
	});
});

describe("mnemonicToEntropy", () => {
	test("gives back the bytes of every test vector", async () => {
		for (const { entropy, mnemonic } of allVectors) expect(toHex(await mnemonicToEntropy(mnemonic, BIP39_ENGLISH))).toBe(entropy);
	});

	test("accepts extra spaces and line breaks between words", async () => {
		const { entropy, mnemonic } = vectors.official[1]!;
		expect(toHex(await mnemonicToEntropy(`  ${mnemonic.replaceAll(" ", " \n\t")}  `, BIP39_ENGLISH))).toBe(entropy);
	});
});

describe("validateMnemonic", () => {
	const phrase = vectors.official[0]!.mnemonic;

	test("accepts every test vector", async () => {
		for (const { mnemonic } of allVectors) expect(await validateMnemonic(mnemonic, BIP39_ENGLISH)).toBe(true);
	});

	test("finds a mistyped, unknown, missing or extra word", async () => {
		const words = phrase.split(" ");
		// "about" is the checksum word, so "abandon" there does not match.
		expect(await validateMnemonic([...words.slice(0, 11), "abandon"].join(" "), BIP39_ENGLISH)).toBe(false);
		expect(await validateMnemonic([...words.slice(0, 11), "abuot"].join(" "), BIP39_ENGLISH)).toBe(false);
		expect(await validateMnemonic(words.slice(0, 11).join(" "), BIP39_ENGLISH)).toBe(false);
		expect(await validateMnemonic([...words, "about"].join(" "), BIP39_ENGLISH)).toBe(false);
		expect(await validateMnemonic("", BIP39_ENGLISH)).toBe(false);
	});

	test("throws for a word list that is not a BIP39 list instead of calling the phrase wrong", async () => {
		await expect(validateMnemonic(phrase, EFF_SHORT)).rejects.toThrow(RangeError);
	});
});

describe("generateMnemonic", () => {
	test("makes valid phrases of every length, 24 words by default", async () => {
		expect((await generateMnemonic({ wordlist: BIP39_ENGLISH })).split(" ")).toHaveLength(24);
		for (const words of mnemonicLengths) {
			const phrase = await generateMnemonic({ wordlist: BIP39_ENGLISH, words });
			expect(phrase.split(" ")).toHaveLength(words);
			expect(await validateMnemonic(phrase, BIP39_ENGLISH)).toBe(true);
		}
	});

	test("uses fresh random bytes from the Web Crypto API", async () => {
		const random = spyOn(crypto, "getRandomValues");
		const math = spyOn(Math, "random");
		const phrases = new Set<string>();
		for (let i = 0; i < 20; i++) phrases.add(await generateMnemonic({ wordlist: BIP39_ENGLISH, words: 12 }));
		expect(phrases.size).toBe(20);
		expect(random).toHaveBeenCalledTimes(20);
		expect((random.mock.calls[0]![0] as Uint8Array).length).toBe(16);
		expect(math).not.toHaveBeenCalled();
		random.mockRestore();
		math.mockRestore();
	});

	test("refuses lengths the standard does not have", async () => {
		for (const words of [0, 11, 13, 25, 48])
			await expect(generateMnemonic({ wordlist: BIP39_ENGLISH, words: words as MnemonicLength })).rejects.toThrow(RangeError);
	});
});
