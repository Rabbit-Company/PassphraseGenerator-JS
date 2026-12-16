# PassphraseGenerator-JS

Secure passphrase generator for browsers, Bun, Deno and Node.js, such as `Glider-Unwrap-Pastel-Scenic-Ditch7-Morale`, and recovery phrases for crypto wallets (BIP39).

- Words come from the [EFF word lists](https://www.eff.org/dice), made to be easy to remember and type.
- Every word is chosen with the Web Crypto API and with exactly the same chance. Nothing uses `Math.random`.
- Tells how strong a passphrase is, in bits.
- Makes and checks BIP39 recovery phrases, tested against the official test vectors.
- Each word list is imported on its own, so an app carries only the lists it uses.
- No dependencies.

## Usage

### 1. Install

```bash
npm i --save @rabbit-company/passphrase-generator
```

### 2. Import

```js
import { generatePassphrase, passphraseEntropy } from "@rabbit-company/passphrase-generator";
```

### 3. Generate

```js
// 6 words with capital letters, a digit after one of them and hyphens between them.
generatePassphrase();
// "Glider-Unwrap-Pastel-Scenic-Ditch7-Morale"

// 8 lowercase words with spaces and no digit.
generatePassphrase({
	words: 8,
	separator: " ",
	capitalize: false,
	number: false,
});
// "unwrap pastel glider ditch scenic morale ample tug"

// How strong the default passphrase is.
passphraseEntropy();
// 83.46
```

## Options

| Option       | Default     | Meaning                                                 |
| ------------ | ----------- | ------------------------------------------------------- |
| `words`      | `6`         | How many words, any whole number from 1                 |
| `separator`  | `"-"`       | What goes between the words, `""` for nothing           |
| `capitalize` | `true`      | Starts every word with a capital letter                 |
| `number`     | `true`      | Adds one random digit after one random word             |
| `wordlist`   | `EFF_LARGE` | The words to choose from, see [Word lists](#word-lists) |

The capital letter, the digit and the separator help with websites that ask for upper case letters, numbers or symbols.

## Strength

Each word of the large list adds 12.9 bits. The digit adds about 3.3 bits, plus a little for which word it follows. Capital letters and the separator are the same every time, so they add nothing.

| Words | Large list | Short list |
| ----- | ---------- | ---------- |
| 4     | 51.7 bits  | 41.4 bits  |
| 5     | 64.6 bits  | 51.7 bits  |
| 6     | 77.5 bits  | 62.0 bits  |
| 8     | 103.4 bits | 82.7 bits  |
| 10    | 129.2 bits | 103.4 bits |

Without the digit. Six words of the large list are a good choice for most accounts, and eight or more for a master password or anything that is attacked offline.

`passphraseEntropy(options)` takes the same options as `generatePassphrase` and gives the exact number. Without a separator, two different choices can give the same text, so the real strength can be slightly lower.

## Word lists

The large list is the default. The short list has shorter words that are quicker to type on a phone, and is imported on its own, so apps that do not use it do not carry it:

```js
import { generatePassphrase } from "@rabbit-company/passphrase-generator";
import { EFF_SHORT } from "@rabbit-company/passphrase-generator/eff-short";

generatePassphrase({ words: 8, wordlist: EFF_SHORT });
```

Any other list works too. It needs at least 2 words, and no word may be empty, have spaces around it or appear twice, because that would make passphrases weaker than their size suggests. `checkWordlist(list)` throws for such a list, and `generatePassphrase` checks it too.

## Crypto wallets (BIP39)

Recovery phrases follow [BIP39](https://github.com/bitcoin/bips/blob/master/bip-0039.mediawiki), the standard nearly every wallet uses. Their last word is partly a checksum, so they need their own functions. `generatePassphrase` with a BIP39 list would not make a phrase a wallet accepts.

```js
import { generateMnemonic, validateMnemonic } from "@rabbit-company/passphrase-generator/bip39";
import { BIP39_ENGLISH } from "@rabbit-company/passphrase-generator/bip39/english";

await generateMnemonic({ wordlist: BIP39_ENGLISH });
// 24 words, 256 random bits

await generateMnemonic({ wordlist: BIP39_ENGLISH, words: 12 });
// 12 words, 128 random bits

await validateMnemonic("abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about", BIP39_ENGLISH);
// true
```

| Function                                | Does                                                                            |
| --------------------------------------- | ------------------------------------------------------------------------------- |
| `generateMnemonic({ wordlist, words })` | A new phrase of 12, 15, 18, 21 or 24 words, 24 by default                       |
| `validateMnemonic(phrase, wordlist)`    | Whether all words are in the list, the length is right and the checksum matches |
| `mnemonicToEntropy(phrase, wordlist)`   | The random bytes of a phrase. Throws with the reason when the phrase is wrong   |
| `entropyToMnemonic(bytes, wordlist)`    | The phrase for 16 to 32 bytes from another source, such as dice                 |
| `checkBip39Wordlist(wordlist)`          | Throws unless the list has exactly 2048 different words in NFKD form            |

The functions are asynchronous because the checksum uses SHA-256 from `crypto.subtle`. Browsers offer it only on secure pages (https or localhost).

`validateMnemonic` is useful on its own: it finds a mistyped or missing word in a stored phrase before the phrase is needed.

The `bip39` module has no word list of its own. English is the only list so far, and other languages will come as their own imports.

A phrase that the wallet makes itself, ideally a hardware wallet, never passes through another app, which makes it the safest choice. Use this library when the wallet asks you to bring a phrase, or to check one you already have. The optional extra passphrase that many wallets offer on top of the recovery phrase, sometimes called the 25th word, can be any text, and `generatePassphrase` can make one.

## Thanks

The EFF word lists are by the [Electronic Frontier Foundation](https://www.eff.org/dice), under the [Creative Commons Attribution 3.0](https://creativecommons.org/licenses/by/3.0/us/) license. They are included unchanged, without their dice numbers.

The BIP39 word list is from [BIP39](https://github.com/bitcoin/bips/blob/master/bip-0039.mediawiki) by Marek Palatinus, Pavol Rusnak, Aaron Voisine and Sean Bowe, under the MIT license, unchanged. The BIP39 test vectors are from [python-mnemonic](https://github.com/trezor/python-mnemonic) by Trezor, under the MIT license.

`scripts/wordlists.ts` makes the files in `src/wordlists` from the original downloads and checks that the downloads are the original ones.

## License

The code is under the MIT license. The EFF word lists are under CC BY 3.0 and the BIP39 word list under the MIT license, as above.
