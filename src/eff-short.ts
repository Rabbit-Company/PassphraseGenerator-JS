/**
 * The first EFF short word list: 1296 short words, quicker to type on a phone. It is a module of its own, so apps that
 * do not use it do not carry it.
 *
 * @example
 * ```ts
 * import { generatePassphrase } from "@rabbit-company/passphrase-generator";
 * import { EFF_SHORT } from "@rabbit-company/passphrase-generator/eff-short";
 *
 * generatePassphrase({ words: 8, wordlist: EFF_SHORT });
 * ```
 *
 * @module
 */

export { EFF_SHORT } from "./wordlists/eff-short.ts";
