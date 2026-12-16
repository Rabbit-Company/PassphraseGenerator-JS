import { EFF_LARGE, generatePassphrase, passphraseEntropy, type PassphraseOptions } from "../passphrase.ts";
import { EFF_SHORT } from "../eff-short.ts";
import { generateMnemonic, mnemonicToEntropy, type MnemonicLength } from "../bip39.ts";
import { BIP39_ENGLISH } from "../bip39-english.ts";

const element = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

const words = element<HTMLInputElement>("words");
const separator = element<HTMLSelectElement>("separator");
const wordlist = element<HTMLSelectElement>("wordlist");
const capitalize = element<HTMLInputElement>("capitalize");
const number = element<HTMLInputElement>("number");
const passphrase = element<HTMLParagraphElement>("passphrase");
const strength = element<HTMLParagraphElement>("strength");
const mnemonicWords = element<HTMLSelectElement>("mnemonic-words");
const mnemonic = element<HTMLParagraphElement>("mnemonic");
const checkInput = element<HTMLTextAreaElement>("check-input");
const checkResult = element<HTMLParagraphElement>("check-result");
const amount = element<HTMLInputElement>("amount");
const performanceResult = element<HTMLParagraphElement>("performance");

const lists: Record<string, readonly string[]> = { "eff-large": EFF_LARGE, "eff-short": EFF_SHORT, "bip39-english": BIP39_ENGLISH };

/** The page keeps the word count between 1 and 1000 so a typo can not freeze it. The library itself has no upper limit. */
function wholeNumber(input: HTMLInputElement, min: number, max: number): number {
	const value = Math.min(max, Math.max(min, Math.round(Number(input.value)) || min));
	input.value = String(value);
	return value;
}

function options(): PassphraseOptions {
	return {
		words: wholeNumber(words, 1, 1000),
		separator: separator.value,
		capitalize: capitalize.checked,
		number: number.checked,
		wordlist: lists[wordlist.value] ?? EFF_LARGE,
	};
}

function describe(bits: number): string {
	if (bits < 50) return "weak";
	if (bits < 70) return "fair";
	if (bits < 100) return "strong";
	return "very strong";
}

function generate(): void {
	const chosen = options();
	passphrase.textContent = generatePassphrase(chosen);
	const bits = passphraseEntropy(chosen);
	strength.textContent = `About ${bits.toFixed(1)} bits, ${describe(bits)}. ${passphrase.textContent.length} characters.`;
}

async function generatePhrase(): Promise<void> {
	mnemonic.textContent = await generateMnemonic({ wordlist: BIP39_ENGLISH, words: Number(mnemonicWords.value) as MnemonicLength });
}

async function check(): Promise<void> {
	const phrase = checkInput.value;
	if (phrase.trim() === "") {
		checkResult.textContent = "The result shows here as you type.";
		return;
	}
	try {
		const entropy = await mnemonicToEntropy(phrase, BIP39_ENGLISH);
		if (checkInput.value !== phrase) return;
		checkResult.textContent = `Valid recovery phrase with ${entropy.length * 8} random bits.`;
	} catch (caught) {
		if (checkInput.value !== phrase) return;
		checkResult.textContent = `Not valid: ${caught instanceof Error ? caught.message : String(caught)}`;
	}
}

function copy(from: HTMLElement): void {
	const text = from.textContent ?? "";
	if (text) void navigator.clipboard.writeText(text).catch(() => undefined);
}

function measure(): void {
	const count = wholeNumber(amount, 1, 100_000);
	const chosen = options();
	const started = performance.now();
	for (let i = 0; i < count; i++) generatePassphrase(chosen);
	const time = performance.now() - started;
	performanceResult.textContent = `${count} passphrases in ${time.toFixed(1)} ms, ${((time * 1000) / count).toFixed(1)} µs each.`;
}

for (const input of [words, separator, wordlist, capitalize, number]) input.addEventListener("change", generate);
element("generate").addEventListener("click", generate);
element("copy-passphrase").addEventListener("click", () => copy(passphrase));
mnemonicWords.addEventListener("change", () => void generatePhrase());
element("generate-mnemonic").addEventListener("click", () => void generatePhrase());
element("copy-mnemonic").addEventListener("click", () => copy(mnemonic));
checkInput.addEventListener("input", () => void check());
element("start").addEventListener("click", measure);

generate();
void generatePhrase();
