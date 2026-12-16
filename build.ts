import dts from "bun-plugin-dts";
import { Logger } from "@rabbit-company/logger";
import fs from "fs/promises";

const logger = new Logger();

await fs.rm("./module", { recursive: true, force: true });
await fs.rm("./dist", { recursive: true, force: true });

logger.info("Start building module...");
const { version } = await Bun.file("./package.json").json();

const moduleBuild = await Bun.build({
	entrypoints: ["./src/passphrase.ts", "./src/eff-short.ts", "./src/bip39.ts", "./src/bip39-english.ts"],
	outdir: "./module",
	target: "browser",
	format: "esm",
	minify: true,
	banner: `/**
*
*	PassphraseGenerator-JS ${version}
* https://github.com/Rabbit-Company/PassphraseGenerator-JS
*
* Word lists by the Electronic Frontier Foundation (https://www.eff.org/dice), CC BY 3.0, and from BIP39, MIT.
*
*/`,
	plugins: [
		dts({
			output: { noBanner: true },
			compilationOptions: { preferredConfigPath: "./tsconfig.build.json" },
		}),
	],
});

if (!moduleBuild.success) throw new AggregateError(moduleBuild.logs, "Building the module failed");
logger.info("Building module complete");

logger.info("Start bundling the demo page...");
await fs.mkdir("./dist", { recursive: true });
await fs.cp("./src/demo/index.html", "./dist/index.html", { force: true });
const distBuild = await Bun.build({
	entrypoints: ["./src/demo/index.ts"],
	outdir: "./dist",
	target: "browser",
	format: "esm",
	minify: true,
	sourcemap: "none",
});

if (!distBuild.success) throw new AggregateError(distBuild.logs, "Bundling the demo page failed");
logger.info("Bundling the demo page complete");
