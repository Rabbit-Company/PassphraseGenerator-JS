// Writes the word lists as TypeScript modules in src/wordlists. Run it with the original files, in this order:
//   bun run scripts/wordlists.ts eff_large_wordlist.txt eff_short_wordlist_1.txt english.txt
// The files are checked against the SHA-256 they had when this library was made, so a changed download is refused.

import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const effCredit = [
	"By the Electronic Frontier Foundation, https://www.eff.org/dice, under the Creative Commons Attribution 3.0",
	"license (https://creativecommons.org/licenses/by/3.0/us/). The words are unchanged, without their dice numbers.",
];
const bip39Credit = ["From BIP39 by Marek Palatinus, Pavol Rusnak, Aaron Voisine and Sean Bowe, under the MIT license. The words are unchanged."];

/** EFF lists have dice numbers before each word. BIP39 lists have one word on each line. */
const effLine = /^[1-6]{4,5}\t([a-z-]+)$/;
const bip39Line = /^([a-z]{3,8})$/;

const lists = [
	{
		name: "EFF_LARGE",
		file: "eff-large.ts",
		url: "https://www.eff.org/files/2016/07/18/eff_large_wordlist.txt",
		sha256: "addd35536511597a02fa0a9ff1e5284677b8883b83e986e43f15a3db996b903e",
		size: 7776,
		line: effLine,
		about: "The EFF large word list: 7776 words, 12.9 bits each, made to be easy to remember and type.",
		credit: effCredit,
	},
	{
		name: "EFF_SHORT",
		file: "eff-short.ts",
		url: "https://www.eff.org/files/2016/09/08/eff_short_wordlist_1.txt",
		sha256: "8f5ca830b8bffb6fe39c9736c024a00a6a6411adb3f83a9be8bfeeb6e067ae69",
		size: 1296,
		line: effLine,
		about: "The first EFF short word list: 1296 short words, 10.3 bits each, quicker to type on a phone.",
		credit: effCredit,
	},
	{
		name: "BIP39_ENGLISH",
		file: "bip39-english.ts",
		url: "https://github.com/bitcoin/bips/blob/master/bip-0039/english.txt",
		sha256: "2f5eed53a4727b4bf8880d8f3f199efc90e58503646d9ff8eff3a2ed3b24dbda",
		size: 2048,
		line: bip39Line,
		about: "The English BIP39 word list for recovery phrases of crypto wallets: 2048 words, 11 bits each.",
		credit: bip39Credit,
	},
] as const;

const files = process.argv.slice(2);
if (files.length !== lists.length) throw new Error(`Give the ${lists.length} word list files: ${lists.map((list) => list.url).join(", ")}`);

lists.forEach((list, index) => {
	const text = readFileSync(files[index]!);
	const hash = createHash("sha256").update(text).digest("hex");
	if (hash !== list.sha256) throw new Error(`${files[index]} is not the file from ${list.url}`);
	const words = text
		.toString("utf8")
		.trimEnd()
		.split("\n")
		.map((line) => {
			const match = list.line.exec(line);
			if (!match) throw new Error(`Unexpected line: ${line}`);
			return match[1]!;
		});
	if (words.length !== list.size || new Set(words).size !== list.size) throw new Error(`${list.name} should have ${list.size} different words`);
	writeFileSync(
		join(import.meta.dir, "..", "src", "wordlists", list.file),
		[
			"/**",
			` * ${list.about}`,
			" *",
			...list.credit.map((line) => ` * ${line}`),
			` * Source: ${list.url}`,
			" */",
			`export const ${list.name}: readonly string[] = Object.freeze(${JSON.stringify(words.join(" "))}.split(" "));`,
			"",
		].join("\n"),
	);
});
