/**
 * The English BIP39 word list for recovery phrases of crypto wallets. It is a module of its own, so apps carry only the
 * languages they use.
 *
 * @example
 * ```ts
 * import { generateMnemonic } from "@rabbit-company/passphrase-generator/bip39";
 * import { BIP39_ENGLISH } from "@rabbit-company/passphrase-generator/bip39/english";
 *
 * await generateMnemonic({ wordlist: BIP39_ENGLISH });
 * ```
 *
 * @module
 */

export { BIP39_ENGLISH } from "./wordlists/bip39-english.ts";
