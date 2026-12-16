/**
 * The EFF large word list: 7776 words, 12.9 bits each, made to be easy to remember and type.
 *
 * By the Electronic Frontier Foundation, https://www.eff.org/dice, under the Creative Commons Attribution 3.0
 * license (https://creativecommons.org/licenses/by/3.0/us/). The words are unchanged, without their dice numbers.
 * Source: https://www.eff.org/files/2016/07/18/eff_large_wordlist.txt
 */
export declare const EFF_LARGE: readonly string[];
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
export declare const defaultPassphraseOptions: Readonly<Required<Omit<PassphraseOptions, "wordlist">>>;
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
export declare function checkWordlist(wordlist: readonly string[]): void;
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
export declare function generatePassphrase(options?: PassphraseOptions): string;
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
export declare function passphraseEntropy(options?: PassphraseOptions): number;

export {};
