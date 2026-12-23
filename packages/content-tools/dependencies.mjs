import { globSync, lstatSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { apps } from '@secatlas/ui/navigation';
import { parse } from 'yaml';

const read = (file) => readFileSync(file, 'utf8');
const lock = parse(read('pnpm-lock.yaml'));
export const packageIds = Object.keys(lock.packages).sort();

// Peer contexts are distinct graph nodes, but share the same published package.
function graph() {
	const direct = new Set();
	const devDirect = new Set();
	const production = new Set();
	const visited = new Set();
	const queue = [];
	for (const importer of Object.values(lock.importers)) {
		for (const field of ['dependencies', 'optionalDependencies', 'devDependencies']) {
			for (const [name, { version }] of Object.entries(importer[field] ?? {})) {
				if (version.startsWith('link:')) continue;
				const key = `${name}@${version}`;
				direct.add(key.split('(')[0]);
				if (field === 'devDependencies') devDirect.add(key.split('(')[0]);
				else queue.push(key);
			}
		}
	}
	for (const key of queue) {
		if (visited.has(key)) continue;
		visited.add(key);
		production.add(key.split('(')[0]);
		const { dependencies, optionalDependencies } = lock.snapshots[key];
		for (const [name, version] of Object.entries({ ...dependencies, ...optionalDependencies })) {
			queue.push(`${name}@${version}`);
		}
	}
	return { direct, devDirect, production };
}

function bundled(directory) {
	return JSON.parse(read(join(directory, 'bundled-licenses.json'))).map(
		({ name, version }) => `${name}@${version}`,
	);
}

function installedPackages() {
	const installed = new Map();
	for (const path of globSync('node_modules/.pnpm/*/node_modules/{*,@*/*}/package.json')) {
		const dir = dirname(path);
		if (lstatSync(dir).isSymbolicLink()) continue;
		const manifest = JSON.parse(read(path));
		installed.set(`${manifest.name}@${manifest.version}`, { dir, manifest });
	}
	return installed;
}

function notices(dir) {
	const files = readdirSync(dir).filter(
		(name) =>
			/^(?:licen[cs]e|rome-license|copying|notice|copyright|third[-_]?party)/i.test(name) &&
			!name.endsWith('.mjs'),
	);
	return files
		.flatMap((file) =>
			lstatSync(join(dir, file)).isDirectory()
				? readdirSync(join(dir, file)).map((child) => `${file}/${child}`)
				: file,
		)
		.sort();
}

function credits(text) {
	const lines = text.split('\n');
	return lines
		.filter((line) =>
			/^\s*(?:MIT License )?(?:Copyright (?:\([cC]\)|©|\d|[A-Z][A-Za-z]+ [A-Z])|© )/.test(line),
		)
		.map((line) => {
			let stripped = line
				.trim()
				.replace(/^(?:MIT License )?(?:Copyright )?(?:\(c\)|©)?\s*/i, '')
				.replace(
					/\[these people\]\(https:\/\/github.com\/([^/]+\/[^/]+)\/graphs\/contributors\)/g,
					'$1 contributors',
				)
				.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
			// Loop the tag/email strips to a fixed point so a removed sequence
			// cannot reassemble (CodeQL js/incomplete-multi-character-sanitization).
			let previous;
			do {
				previous = stripped;
				stripped = stripped
					.replace(/\s*(?:<[^>]+>|\(https?:\/\/[^)]+\))/g, '')
					.replace(/\s*[<(]?[\w.+-]+@[\w.-]+\.\w+[>)]?/g, '');
			} while (stripped !== previous);
			return escapeMarkdownTableCell(
				stripped.replace(/ All rights reserved\..*$/i, '').replace(/\. This software .*/, '.'),
			).trim();
		})
		.filter(Boolean);
}

async function generate() {
	const { direct, devDirect, production } = graph();
	const server = new Set(bundled('dist/server'));
	const web = new Set(
		Object.values(apps).flatMap((app) => bundled(`dist/pages/${app.destination}`)),
	);
	for (const id of [...web, ...server]) {
		if (!lock.packages[id]) throw new Error(`Bundle does not match lockfile: ${id}`);
	}
	const installed = installedPackages();
	const missing = packageIds.filter((key) => !installed.has(key));
	const required = missing.filter((key) => !lock.packages[key].os && !lock.packages[key].cpu);
	if (required.length) throw new Error(`Check the frozen install: ${required.join(', ')}`);
	if (missing.length && !process.argv.includes('--registry')) {
		throw new Error(`Missing packages (review before using --registry): ${missing.join(', ')}`);
	}
	const rows = [];
	for (const id of packageIds) {
		const name = id.slice(0, id.lastIndexOf('@'));
		const version = id.slice(name.length + 1);
		const source = `https://registry.npmjs.org/${encodeURIComponent(name)}/${version}`;
		let entry = installed.get(id);
		if (!entry) {
			const response = await fetch(source, {
				redirect: 'error',
				signal: AbortSignal.timeout(15000),
			});
			if (!response.ok) throw new Error(`${id}: registry returned ${response.status}`);
			const manifest = await response.json();
			if (
				manifest.name !== name ||
				manifest.version !== version ||
				manifest.dist.integrity !== lock.packages[id].resolution.integrity
			) {
				throw new Error(`${id}: registry metadata does not match lockfile`);
			}
			entry = { manifest };
		}
		const { manifest, dir } = entry;
		const files = dir ? notices(dir) : [];
		if (
			dir &&
			(name.startsWith('@img/sharp-libvips-') ||
				['am-i-vibing', 'detect-libc', 'sharp'].includes(name))
		)
			files.push('README.md');
		if (dir && name === 'typescript') files.push('lib/typescript.js');
		const texts = files.map((file) => {
			const text = read(join(dir, file));
			return file === 'README.md' ? text : text.split('\n', 80).join('\n');
		});
		const holders = [...new Set(texts.flatMap(credits))];
		const copyright = holders.join('; ') || '—';
		const license =
			manifest.license ??
			(texts.some((text) => /^The MIT License \(MIT\)/.test(text)) ? 'MIT' : 'Unknown');
		const role = [];
		if (web.has(id)) role.push('Web');
		if (server.has(id)) role.push('Node');
		if (
			name.startsWith('@fontsource-variable/') ||
			[
				'pagefind',
				'astro-mermaid',
				'astro-expressive-code',
				'@expressive-code/plugin-frames',
				'@expressive-code/core',
			].includes(name)
		)
			role.push('Assets');
		if (!role.length) role.push(production.has(id) ? 'Build' : 'Dev');
		if (lock.packages[id].cpu || lock.packages[id].os) role.push('platform');
		const evidence = files.length ? files.join(', ') : dir ? 'package.json' : 'npm metadata';
		const relationship = devDirect.has(id)
			? 'Direct (dev)'
			: direct.has(id)
				? 'Direct'
				: 'Transitive';
		rows.push(
			`| [\`${id}\`](${source}) | ${relationship} | ${role.join(', ')} | ${license} | ${evidence} | ${copyright.replaceAll('|', '\\|')} |`,
		);
	}
	const heading = `# Locked dependency inventory

Generated by \`node packages/content-tools/dependencies.mjs\`. See the
[notices and refresh procedure](../THIRD_PARTY_NOTICES.md#updating-the-inventory).
${rows.length} unique package versions from ${Object.keys(lock.snapshots).length} [lockfile](../pnpm-lock.yaml) snapshots.
Links open the exact npm record with source repository and distribution archive.
Direct means declared by a workspace importer; **Direct (dev)** identifies a devDependency
even if it is also a peer of build tooling. Local workspace links are not npm packages.

- **Web / Node**: reported by Vite in at least one static client / the standalone server bundle.
- **Assets**: also supplies generated or copied browser resources. These can bypass Vite.
- **Build**: reachable from non-dev dependencies, not identified above. Includes rendering, types and tooling; not proof of absence from every runtime.
- **Dev**: reachable only through development dependencies. **platform** marks CPU or OS restrictions.
  Docker can include installed packages in any category.

Paths are relative to each unpacked package. Credits are abbreviated from notice headers,
not inferred from author fields. A dash means no credit extracted, not public domain;
see also [upstream credits](../THIRD_PARTY_NOTICES.md#packages-with-separate-upstream-evidence).
Metadata alone does not supply license text. Preserve complete original files, including
secondary notices and source requirements described in the [redistribution notes](../THIRD_PARTY_NOTICES.md#redistribution-points).

| Package and version | Relationship | Use | License | Evidence | Copyright credit |
| --- | --- | --- | --- | --- | --- |
`;
	writeFileSync('docs/dependencies.md', `${heading}${rows.join('\n')}\n`);
}

if (import.meta.main) await generate();

export function escapeMarkdownTableCell(value) {
	return value
		.replace(/\\/g, '\\\\')
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/\|/g, '\\|');
}
