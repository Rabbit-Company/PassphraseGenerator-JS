/**
 * Recovery phrases for crypto wallets, as BIP39 describes them (https://github.com/bitcoin/bips/blob/master/bip-0039.mediawiki).
 * This module has no word list of its own. Import the one you need, such as `@rabbit-company/passphrase-generator/bip39/english`.
 *
 * @example
 * ```ts
 * import { generateMnemonic, validateMnemonic } from "@rabbit-company/passphrase-generator/bip39";
 * import { BIP39_ENGLISH } from "@rabbit-company/passphrase-generator/bip39/english";
 *
 * const phrase = await generateMnemonic({ wordlist: BIP39_ENGLISH, words: 12 });
 * await validateMnemonic(phrase, BIP39_ENGLISH); // true
 * ```
 *
 * @module
 */
/** The number of words a recovery phrase can have. */
export type MnemonicLength = 12 | 15 | 18 | 21 | 24;
/** Every length BIP39 allows, from 12 words (128 random bits) to 24 words (256 random bits). */
export declare const mnemonicLengths: readonly MnemonicLength[];
/** How a recovery phrase is made. */
export interface MnemonicOptions {
	/** The BIP39 word list, such as `BIP39_ENGLISH`. */
	wordlist: readonly string[];
	/** How many words. 12 words hold 128 random bits and 24 words 256. Default 24. */
	words?: MnemonicLength;
}
/**
 * Throws unless the list can be a BIP39 word list: exactly 2048 different words, already in the NFKD form the standard
 * uses. A list is checked once and remembered after that.
 *
 * @param wordlist - The words to check.
 * @throws {RangeError} When the list does not have exactly 2048 words, or has a word twice.
 * @throws {TypeError} When a word is empty, has a space or is not in NFKD form.
 *
 * @example
 * ```ts
 * checkBip39Wordlist(BIP39_ENGLISH); // fine
 * checkBip39Wordlist(["apple", "pear"]); // throws RangeError
 * ```
 */
export declare function checkBip39Wordlist(wordlist: readonly string[]): void;
/**
 * Turns random bytes into a recovery phrase. Most apps want {@link generateMnemonic} instead. This is for phrases from
 * a known source, such as dice or the test vectors of the standard.
 *
 * @param entropy - 16, 20, 24, 28 or 32 random bytes, for 12, 15, 18, 21 or 24 words.
 * @param wordlist - The BIP39 word list.
 * @returns The recovery phrase.
 * @throws {RangeError} When the entropy has another size, or the word list is not a BIP39 list.
 *
 * @example
 * ```ts
 * await entropyToMnemonic(new Uint8Array(16), BIP39_ENGLISH);
 * // "abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about"
 * ```
 */
export declare function entropyToMnemonic(entropy: Uint8Array, wordlist: readonly string[]): Promise<string>;
/**
 * Generates a new recovery phrase from random bytes of the Web Crypto API. A browser allows it only on secure pages
 * (https or localhost), because the checksum uses `crypto.subtle`.
 *
 * @param options - The word list, and how many words.
 * @returns The recovery phrase, such as 24 words joined by spaces.
 * @throws {RangeError} When `words` is not 12, 15, 18, 21 or 24, or the word list is not a BIP39 list.
 *
 * @example
 * ```ts
 * await generateMnemonic({ wordlist: BIP39_ENGLISH }); // 24 words
 * await generateMnemonic({ wordlist: BIP39_ENGLISH, words: 12 }); // 12 words
 * ```
 */
export declare function generateMnemonic(options: MnemonicOptions): Promise<string>;
/**
 * Turns a recovery phrase back into its random bytes. Throws when a word is not in the list, the length is wrong or the
 * checksum does not match, which usually means a word was mistyped or left out.
 *
 * @param mnemonic - The recovery phrase. Words may be separated by any spaces.
 * @param wordlist - The BIP39 word list it was made with.
 * @returns The random bytes of the phrase.
 * @throws {RangeError} When the phrase is wrong, with the reason, or the word list is not a BIP39 list.
 *
 * @example
 * ```ts
 * await mnemonicToEntropy("abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about", BIP39_ENGLISH);
 * // 16 zero bytes
 * ```
 */
export declare function mnemonicToEntropy(mnemonic: string, wordlist: readonly string[]): Promise<Uint8Array<ArrayBuffer>>;
/**
 * Tells whether a recovery phrase is complete and correct: the right number of words, all from the list, and a matching
 * checksum.
 *
 * @param mnemonic - The recovery phrase.
 * @param wordlist - The BIP39 word list it was made with.
 * @returns `true` when the phrase is correct.
 * @throws {RangeError} When the word list is not a BIP39 list, so a wrong list is not mistaken for a wrong phrase.
 *
 * @example
 * ```ts
 * await validateMnemonic("abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about", BIP39_ENGLISH); // true
 * await validateMnemonic("abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon", BIP39_ENGLISH); // false
 * ```
 */
export declare function validateMnemonic(mnemonic: string, wordlist: readonly string[]): Promise<boolean>;

export {};
