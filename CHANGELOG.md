# Changelog

## 1.0.0

### New

- `generatePassphrase(options)` makes a passphrase from random words, with options for the number of words, the separator, capital letters and a digit.
- `passphraseEntropy(options)` tells how strong such a passphrase is, in bits.
- `checkWordlist(list)` refuses word lists with repeated, empty or padded words, or fewer than 2 words.
- The EFF large word list as `EFF_LARGE`, and the EFF short word list as `EFF_SHORT` from `@rabbit-company/passphrase-generator/eff-short`.
- `@rabbit-company/passphrase-generator/bip39` makes and checks recovery phrases of crypto wallets as BIP39 describes them: `generateMnemonic`, `validateMnemonic`, `mnemonicToEntropy`, `entropyToMnemonic` and `checkBip39Wordlist`.
- The English BIP39 word list as `BIP39_ENGLISH` from `@rabbit-company/passphrase-generator/bip39/english`.
