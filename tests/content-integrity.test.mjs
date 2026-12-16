import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { extname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = resolve(fileURLToPath(new URL('..', import.meta.url)));
const docsRoot = join(projectRoot, 'src/content/docs');
const staticRoot = join(projectRoot, 'public');

function docFiles(directory) {
	return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
		const path = join(directory, entry.name);
		if (entry.isDirectory()) return docFiles(path);
		return extname(path) === '.mdoc' ? [path] : [];
	});
}

function pageSlug(path, localeRoot) {
	return relative(localeRoot, path).slice(0, -extname(path).length).split(sep).join('/');
}

const files = docFiles(docsRoot);
const englishPages = new Map(
	files
		.filter((path) => !relative(docsRoot, path).split(sep).includes('de'))
		.map((path) => [pageSlug(path, docsRoot), path]),
);
const germanRoot = join(docsRoot, 'de');
const germanPages = new Map(
	files
		.filter((path) => relative(docsRoot, path).split(sep)[0] === 'de')
		.map((path) => [pageSlug(path, germanRoot), path]),
);

test('English and German documentation have matching page slugs and metadata', () => {
	assert.deepEqual([...germanPages.keys()].sort(), [...englishPages.keys()].sort());

	const levelTranslations = {
		Beginner: 'Einsteiger',
		Intermediate: 'Mittelstufe',
		Advanced: 'Fortgeschritten',
	};

	for (const [slug, englishPath] of englishPages) {
		const germanPath = germanPages.get(slug);
		const english = readFileSync(englishPath, 'utf8');
		const german = readFileSync(germanPath, 'utf8');
		const englishMeta = english.match(/\{% pagemeta\b([^%]+)%\}/)?.[1];
		const germanMeta = german.match(/\{% pagemeta\b([^%]+)%\}/)?.[1];
		if (slug === 'index') {
			assert.equal(englishMeta, undefined, 'the English home page intentionally omits page metadata');
			assert.equal(germanMeta, undefined, 'the German home page intentionally omits page metadata');
			continue;
		}
		assert.ok(englishMeta, `${slug}: missing English page metadata`);
		assert.ok(germanMeta, `${slug}: missing German page metadata`);

		const englishLevel = englishMeta.match(/\blevel="([^"]+)"/)?.[1];
		const germanLevel = germanMeta.match(/\blevel="([^"]+)"/)?.[1];
		assert.ok(Object.hasOwn(levelTranslations, englishLevel), `${slug}: unsupported English difficulty`);
		assert.equal(germanLevel, levelTranslations[englishLevel], `${slug}: translated difficulty mismatch`);

		const englishMinutes = englishMeta.match(/\btime="(\d+)/)?.[1];
		const germanMinutes = germanMeta.match(/\btime="(\d+)/)?.[1];
		assert.ok(englishMinutes, `${slug}: missing English reading time`);
		assert.equal(germanMinutes, englishMinutes, `${slug}: reading-time mismatch`);
	}
});

function markdownLinks(content) {
	const withoutCode = content.replace(/^```[\s\S]*?^```\s*$/gm, '');
	return [
		...[...withoutCode.matchAll(/\]\((\/[^)\s]*)/g)].map((match) => match[1]),
		...[...withoutCode.matchAll(/\bhref="(\/[^"]*)"/g)].map((match) => match[1]),
	];
}

function localTargetExists(rawTarget) {
	let pathname;
	try {
		pathname = decodeURIComponent(new URL(rawTarget, 'https://secatlas.invalid').pathname);
	} catch {
		return false;
	}

	const route = pathname.replace(/^\/+|\/+$/g, '');
	const candidates = [
		join(docsRoot, `${route}.mdoc`),
		join(docsRoot, route, 'index.mdoc'),
		join(staticRoot, route),
	];
	return candidates.some((candidate) => {
		const absolute = resolve(candidate);
		return absolute.startsWith(`${docsRoot}${sep}`) || absolute.startsWith(`${staticRoot}${sep}`)
			? existsSync(absolute)
			: false;
	});
}

test('absolute internal documentation and static links resolve locally', () => {
	const broken = [];
	for (const path of files) {
		const content = readFileSync(path, 'utf8');
		for (const target of markdownLinks(content)) {
			if (!localTargetExists(target)) {
				broken.push(`${relative(docsRoot, path)} -> ${target}`);
			}
		}
	}
	assert.deepEqual(broken, []);
});
