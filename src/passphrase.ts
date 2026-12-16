/**
 * Secure passphrases from random words, such as `Glider-Unwrap-Pastel-Scenic-Ditch7-Morale`. Words come from the EFF
 * large word list unless another list is given, and every word is chosen with the Web Crypto API with exactly the same
 * chance.
 *
 * @example
 * ```ts
 * import { generatePassphrase, passphraseEntropy } from "@rabbit-company/passphrase-generator";
 *
 * generatePassphrase(); // "Glider-Unwrap-Pastel-Scenic-Ditch7-Morale"
 * generatePassphrase({ words: 8, separator: " ", capitalize: false, number: false });
 * passphraseEntropy(); // 83.46
 * ```
 *
 * @module
 */

import { EFF_LARGE } from "./wordlists/eff-large.ts";

export { EFF_LARGE } from "./wordlists/eff-large.ts";

/** How a passphrase is put together. Every option can be left out. */
export interface PassphraseOptions {
	/** How many words, at least 1. Default 6. */
	words?: number;
	/** What goes between the words. Use `""` for none. Default `"-"`. */
	separator?: string;
	/** Starts every word with a capital letter. Default `true`. */
	capitalize?: boolean;
	/** Adds one random digit after one random word. Default `true`. */
	number?: boolean;
	/** The words to choose from. Default {@link EFF_LARGE}. */
	wordlist?: readonly string[];
}

/** The options {@link generatePassphrase} uses for what is left out: 6 capitalized words, hyphens and one digit. */
export const defaultPassphraseOptions: Readonly<Required<Omit<PassphraseOptions, "wordlist">>> = Object.freeze({
	words: 6,
	separator: "-",
	capitalize: true,
	number: true,
});

const checked = new WeakSet<readonly string[]>();

/**
 * Throws when a word list would make weaker passphrases than its size suggests: when a word is repeated, empty or has
 * spaces around it, or when the list has fewer than 2 words. A list is checked once and remembered after that.
 *
 * @param wordlist - The words to check.
 * @throws {RangeError} When a word is repeated or the list has fewer than 2 words.
 * @throws {TypeError} When a word is empty, not text or has spaces around it.
 *
 * @example
 * ```ts
 * checkWordlist(["apple", "pear", "plum"]); // fine
 * checkWordlist(["apple", "apple"]); // throws RangeError
 * ```
 */
export function checkWordlist(wordlist: readonly string[]): void {
	if (checked.has(wordlist)) return;
	if (!Array.isArray(wordlist) || wordlist.length < 2) throw new RangeError("A word list needs at least 2 words");
	const seen = new Set<string>();
	for (const word of wordlist) {
		if (typeof word !== "string" || word.length === 0 || word.trim() !== word) throw new TypeError(`Not a usable word: ${JSON.stringify(word)}`);
		if (seen.has(word)) throw new RangeError(`The word list has "${word}" more than once`);
		seen.add(word);
	}
	checked.add(wordlist);
}

function settings(options: PassphraseOptions) {
	const words = options.words ?? defaultPassphraseOptions.words;
	if (!Number.isSafeInteger(words) || words < 1) throw new RangeError("words must be a whole number of at least 1");
	const separator = options.separator ?? defaultPassphraseOptions.separator;
	if (typeof separator !== "string") throw new TypeError("separator must be a string");
	const wordlist = options.wordlist ?? EFF_LARGE;
	checkWordlist(wordlist);
	return {
		words,
		separator,
		capitalize: options.capitalize ?? defaultPassphraseOptions.capitalize,
		number: options.number ?? defaultPassphraseOptions.number,
		wordlist,
	};
}

const RANGE = 2 ** 32;

/**
 * A random whole number from 0 up to, but not including, `limit`, with every value equally likely. A random 32-bit
 * number modulo `limit` would favour the smallest values a little, so the few numbers at the top that cause that are
 * drawn again.
 */
function randomBelow(limit: number): number {
	const usable = RANGE - (RANGE % limit);
	const value = new Uint32Array(1);
	do crypto.getRandomValues(value);
	while (value[0]! >= usable);
	return value[0]! % limit;
}

/**
 * Generates a passphrase from random words, using the Web Crypto API.
 *
 * @param options - How to put the passphrase together. See {@link PassphraseOptions}.
 * @returns The passphrase, such as `Glider-Unwrap-Pastel-Scenic-Ditch7-Morale`.
 * @throws {RangeError} When `words` is not a whole number of at least 1, or the word list is unusable.
 *
 * @example
 * ```ts
 * generatePassphrase(); // "Glider-Unwrap-Pastel-Scenic-Ditch7-Morale"
 * generatePassphrase({ words: 25, separator: " ", number: false });
 * ```
 */
export function generatePassphrase(options: PassphraseOptions = {}): string {
	const { words, separator, capitalize, number, wordlist } = settings(options);
	const chosen: string[] = [];
	for (let i = 0; i < words; i++) {
		const word = wordlist[randomBelow(wordlist.length)]!;
		chosen.push(capitalize ? word.charAt(0).toUpperCase() + word.slice(1) : word);
	}
	if (number) chosen[randomBelow(words)] += String(randomBelow(10));
	return chosen.join(separator);
}

/**
 * How many bits of randomness a passphrase with these options has. Only the random choices count: the words, and with
 * `number` the digit and the word it follows. Capital letters and the separator are the same every time, so they add
 * nothing. Without a separator two different choices can give the same text, so the real strength can be slightly
 * lower.
 *
 * @param options - The same options as for {@link generatePassphrase}.
 * @returns The strength in bits, about 83.5 for the defaults.
 * @throws {RangeError} For the same options {@link generatePassphrase} refuses.
 *
 * @example
 * ```ts
 * passphraseEntropy(); // 83.46
 * passphraseEntropy({ words: 8, number: false }); // 103.4
 * ```
 */
export function passphraseEntropy(options: PassphraseOptions = {}): number {
	const { words, number, wordlist } = settings(options);
	return words * Math.log2(wordlist.length) + (number ? Math.log2(10 * words) : 0);
}
