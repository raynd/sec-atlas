import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { extname, join, relative, resolve, sep } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { routeRedirects, sidebar } from '../astro.config.mjs';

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
			assert.equal(
				englishMeta,
				undefined,
				'the English home page intentionally omits page metadata',
			);
			assert.equal(germanMeta, undefined, 'the German home page intentionally omits page metadata');
			continue;
		}
		assert.ok(englishMeta, `${slug}: missing English page metadata`);
		assert.ok(germanMeta, `${slug}: missing German page metadata`);

		const englishLevel = englishMeta.match(/\blevel="([^"]+)"/)?.[1];
		const germanLevel = germanMeta.match(/\blevel="([^"]+)"/)?.[1];
		assert.ok(
			Object.hasOwn(levelTranslations, englishLevel),
			`${slug}: unsupported English difficulty`,
		);
		assert.equal(
			germanLevel,
			levelTranslations[englishLevel],
			`${slug}: translated difficulty mismatch`,
		);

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

test('former cybersecurity overview routes redirect to the Security Domain overview', () => {
	assert.deepEqual(routeRedirects, {
		'/cybersecurity-domain/fundamentals/overview/': '/security-domain/overview/',
		'/de/cybersecurity-domain/fundamentals/overview/': '/de/security-domain/overview/',
	});
	for (const [source, destination] of Object.entries(routeRedirects)) {
		assert.ok(localTargetExists(destination), `missing redirect destination: ${destination}`);
		const route = source.replace(/^\/|\/$/g, '');
		const page = join(staticRoot, route, 'index.html');
		assert.ok(existsSync(page), `missing static redirect page: ${source}`);
		assert.match(readFileSync(page, 'utf8'), /http-equiv="refresh"/);
	}
});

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

test('homepages expose the new architecture and retain their separate entry points', () => {
	const homepages = [
		readFileSync(englishPages.get('index'), 'utf8'),
		readFileSync(germanPages.get('index'), 'utf8'),
	];
	const routes = [
		'/security-domain/overview/',
		'/security-subdomains/overview/',
		'/technical-security/overview/',
		'/security-operations/overview/',
	];
	for (const [index, home] of homepages.entries()) {
		for (const route of routes) {
			const localizedRoute = index === 0 ? route : `/de${route}`;
			assert.ok(home.includes(localizedRoute), `homepage missing ${localizedRoute}`);
		}
		assert.match(home, /start\/learning-path\//);
		assert.match(home, /\{% security-alerts \/%\}/);
	}
});

test('sidebar page entries are unique and resolve in both languages', () => {
	const slugs = [];
	function visit(items) {
		const labels = new Set();
		for (const item of items) {
			if (typeof item === 'string') slugs.push(item);
			else {
				if (item.label) {
					assert.ok(item.translations?.de, `${item.label}: missing German sidebar label`);
					assert.ok(!labels.has(item.label), `${item.label}: duplicate sidebar label`);
					labels.add(item.label);
				}
				if (item.items) visit(item.items);
				else if (item.slug) slugs.push(item.slug);
			}
		}
	}
	visit(sidebar);
	assert.equal(new Set(slugs).size, slugs.length, 'duplicate sidebar slug');
	for (const slug of slugs) {
		assert.ok(englishPages.has(slug), `${slug}: missing English sidebar page`);
		assert.ok(germanPages.has(slug), `${slug}: missing German sidebar page`);
	}
	assert.deepEqual(
		[...slugs].sort(),
		[...englishPages.keys()].filter((slug) => slug !== 'index').sort(),
		'every documentation page must appear in the sidebar',
	);
});

test('published sources and assets do not contain the removed organization', () => {
	const forbidden = /dentsu/i;
	const roots = ['src', 'public', 'README.md', 'astro.config.mjs', 'markdoc.config.mjs'];
	function inspect(path) {
		assert.doesNotMatch(
			relative(projectRoot, path),
			forbidden,
			`removed organization in path: ${path}`,
		);
		const entries = readdirSync(path, { withFileTypes: true, recursive: true });
		for (const entry of entries) {
			const entryPath = join(entry.parentPath, entry.name);
			assert.doesNotMatch(
				relative(projectRoot, entryPath),
				forbidden,
				`removed organization in path: ${entryPath}`,
			);
			if (entry.isFile()) {
				assert.doesNotMatch(
					readFileSync(entryPath).toString('latin1'),
					forbidden,
					`removed organization in ${entryPath}`,
				);
			}
		}
	}
	for (const root of roots) {
		const path = join(projectRoot, root);
		if (extname(root)) {
			assert.doesNotMatch(
				readFileSync(path).toString('latin1'),
				forbidden,
				`removed organization in ${path}`,
			);
		} else {
			inspect(path);
		}
	}
});

test('general security governance guidance remains available in both locales', () => {
	const english = readFileSync(englishPages.get('reference/standards-and-regulations'), 'utf8');
	const german = readFileSync(germanPages.get('reference/standards-and-regulations'), 'utf8');
	assert.match(english, /## Security governance documents/);
	assert.match(german, /## Dokumente der Sicherheits-Governance/);
	for (const text of [english, german]) {
		for (const term of ['Framework', 'Policy', 'Standard', 'Guideline', 'Procedure']) {
			assert.ok(text.includes(term), `governance guidance missing ${term}`);
		}
		assert.ok(text.includes('/devsecops/incident-response/'));
	}
});

test('priority technical pages cite an authoritative primary source in each locale', () => {
	const priority = [
		'frontend/xss',
		'backend/injection',
		'backend/ssrf',
		'backend/access-control',
		'backend/authentication-sessions',
		'frontend/csrf-and-cookies',
		'risks/owasp-api-top-10',
		'frontend/dependency-supply-chain',
	];
	const hosts = new Set([
		'owasp.org',
		'cheatsheetseries.owasp.org',
		'cwe.mitre.org',
		'nvd.nist.gov',
		'pages.nist.gov',
		'www.cisa.gov',
		'datatracker.ietf.org',
		'www.rfc-editor.org',
	]);
	for (const pages of [englishPages, germanPages]) {
		for (const slug of priority) {
			const content = readFileSync(pages.get(slug), 'utf8').replace(/^```[\s\S]*?^```\s*$/gm, '');
			const urls = [...content.matchAll(/\]\((https:\/\/[^)\s]+)\)/g)].map((match) => match[1]);
			assert.ok(
				urls.some((url) => {
					try {
						const parsed = new URL(url);
						return parsed.protocol === 'https:' && hosts.has(parsed.hostname);
					} catch {
						return false;
					}
				}),
				`${slug}: missing valid primary-source URL`,
			);
		}
	}
});

test('translated learning connections link to matching localized concepts', () => {
	for (const [slug, englishPath] of englishPages) {
		const english = readFileSync(englishPath, 'utf8');
		const german = readFileSync(germanPages.get(slug), 'utf8');
		const blocks = (text) =>
			[...text.matchAll(/\{% related-concepts\b[^%]*%\}([\s\S]*?)\{% \/related-concepts %\}/g)].map(
				(match) => markdownLinks(match[1]).map((link) => link.replace(/^\/de\//, '/')),
			);
		assert.deepEqual(blocks(german), blocks(english), `${slug}: learning connections differ`);
	}
});
