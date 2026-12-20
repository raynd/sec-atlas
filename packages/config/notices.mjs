// @ts-check
import { readFile, realpath, writeFile } from 'node:fs/promises';
import { findPackageJSON } from 'node:module';
import { dirname, join } from 'node:path';

// Vite reports bundled modules, not generated assets or supplementary NOTICE files.
const supplements = [
	['astro-mermaid', 'LICENSE'],
	['@astrojs/starlight', 'astro-expressive-code', 'LICENSE'],
	['@astrojs/starlight', 'pagefind', 'LICENSE/LICENSE'],
	['@astrojs/starlight', 'pagefind', 'LICENSE/LICENSE-vscode-ripgrep'],
	['mermaid', 'THIRD_PARTY_NOTICES'],
	['mermaid', 'es-toolkit', 'NOTICE'],
	['mermaid', 'dompurify', 'LICENSE-MPL'],
];

/** @param {URL} dir */
export async function writeNotices(dir) {
	const sections = [
		'SecAtlas — paths in these notices are relative to https://github.com/raynd/sec-atlas',
		await readFile(new URL('../../LICENSE', import.meta.url), 'utf8'),
		await readFile(new URL('../../THIRD_PARTY_NOTICES.md', import.meta.url), 'utf8'),
	];
	for (const chain of supplements) {
		let base = import.meta.url;
		for (const name of chain.slice(0, -1)) {
			const manifest = findPackageJSON(name, base);
			if (!manifest) throw new Error(`Cannot locate notice source for ${name}`);
			base = await realpath(manifest);
		}
		const file = chain[chain.length - 1];
		sections.push(
			`${chain[chain.length - 2]}/${file}`,
			await readFile(join(dirname(base), file), 'utf8'),
		);
	}
	await writeFile(new URL('third-party-notices.txt', dir), sections.join('\n\n'));
}
