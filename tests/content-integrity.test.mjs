import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { extname, join, relative, resolve, sep } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { sidebar } from '../astro.config.mjs';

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

function pageSlug(path, localeRoot, locale) {
	const content = readFileSync(path, 'utf8');
	const frontmatter = content.match(/^---\r?\n([\s\S]*?)^---\s*$/m)?.[1];
	const declaredSlug = frontmatter?.match(/^slug:\s*["']?([^"'\n]+)["']?\s*$/m)?.[1];
	if (!declaredSlug) {
		return relative(localeRoot, path).slice(0, -extname(path).length).split(sep).join('/');
	}
	assert.ok(declaredSlug.startsWith(`${locale}/`), `${path}: slug must include its locale`);
	return declaredSlug.slice(locale.length + 1);
}

const files = docFiles(docsRoot);
const localeRoots = new Map(
	readdirSync(docsRoot, { withFileTypes: true })
		.filter((entry) => entry.isDirectory())
		.map((entry) => [entry.name, join(docsRoot, entry.name)]),
);
const pagesByLocale = new Map(
	[...localeRoots].map(([locale, root]) => [
		locale,
		new Map(
			files
				.filter((path) => relative(docsRoot, path).split(sep)[0] === locale)
				.map((path) => [pageSlug(path, root, locale), path]),
		),
	]),
);
const defaultPages = pagesByLocale.get('default');

test('localized documentation has matching page slugs and metadata', () => {
	assert.ok(defaultPages, 'missing default-locale documentation');

	const levelTranslations = {
		de: {
			Beginner: 'Einsteiger',
			Intermediate: 'Mittelstufe',
			Advanced: 'Fortgeschritten',
		},
	};

	for (const [slug, defaultPath] of defaultPages) {
		const defaultContent = readFileSync(defaultPath, 'utf8');
		const defaultMeta = defaultContent.match(/\{% pagemeta\b([^%]+)%\}/)?.[1];
		if (slug === 'index') {
			assert.equal(defaultMeta, undefined, 'the default-locale home page omits page metadata');
			for (const [locale, pages] of pagesByLocale) {
				assert.equal(
					readFileSync(pages.get(slug), 'utf8').match(/\{% pagemeta\b([^%]+)%\}/)?.[1],
					undefined,
					`${locale}: home page should omit page metadata`,
				);
			}
			continue;
		}
		assert.ok(defaultMeta, `${slug}: missing default-locale page metadata`);
		const defaultLevel = defaultMeta.match(/\blevel="([^"]+)"/)?.[1];
		const defaultMinutes = defaultMeta.match(/\btime="(\d+)/)?.[1];
		assert.ok(
			['Beginner', 'Intermediate', 'Advanced'].includes(defaultLevel),
			`${slug}: unsupported default-locale difficulty`,
		);
		assert.ok(defaultMinutes, `${slug}: missing default-locale reading time`);

		for (const [locale, pages] of pagesByLocale) {
			assert.deepEqual(
				[...pages.keys()].sort(),
				[...defaultPages.keys()].sort(),
				`${locale}: page slugs do not match the default locale`,
			);
			const localized = readFileSync(pages.get(slug), 'utf8');
			const metadata = localized.match(/\{% pagemeta\b([^%]+)%\}/)?.[1];
			assert.ok(metadata, `${locale}/${slug}: missing page metadata`);
			const level = metadata.match(/\blevel="([^"]+)"/)?.[1];
			const minutes = metadata.match(/\btime="(\d+)/)?.[1];
			assert.ok(level, `${locale}/${slug}: missing difficulty`);
			assert.equal(minutes, defaultMinutes, `${locale}/${slug}: reading-time mismatch`);
			const expectedLevel =
				levelTranslations[locale]?.[defaultLevel] ??
				(locale === 'default' ? defaultLevel : undefined);
			if (expectedLevel) {
				assert.equal(level, expectedLevel, `${locale}/${slug}: translated difficulty mismatch`);
			}
		}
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
	const [locale, ...slugParts] = route.split('/');
	const slug = slugParts.join('/') || 'index';
	if (pagesByLocale.get(locale)?.has(slug)) return true;

	const staticPath = resolve(join(staticRoot, route));
	return (
		(staticPath === staticRoot || staticPath.startsWith(`${staticRoot}${sep}`)) &&
		existsSync(staticPath)
	);
}

test('Cybersecurity Fundamentals overview retains its established route in every locale', () => {
	for (const [locale, pages] of pagesByLocale) {
		assert.ok(
			pages.has('cybersecurity-domain/fundamentals/overview'),
			`${locale}: missing overview`,
		);
	}
});

test('domain content follows the new source hierarchy without changing its routes', () => {
	const expectedSources = {
		'domains/overview': 'security/fundamentals/domains.mdoc',
		'security-domain/overview': 'security/introduction/domain-overview.mdoc',
		'introduction/overview': 'security/introduction/overview.mdoc',
		'security-subdomains/overview': 'security/fundamentals/subdomains.mdoc',
		'cybersecurity-domain/overview': 'security/subdomains/cybersecurity/introduction/overview.mdoc',
		'cybersecurity-domain/fundamentals/overview':
			'security/subdomains/cybersecurity/fundamentals/overview.mdoc',
		'cybersecurity-domain/non-technical/overview':
			'security/subdomains/cybersecurity/non-technical/overview.mdoc',
		'technical-security/overview':
			'security/subdomains/cybersecurity/technical-domains/overview.mdoc',
		'security-operations/overview': 'security/subdomains/cybersecurity/operations/overview.mdoc',
		'risks/owasp-top-10': 'security/subdomains/cybersecurity/risks/owasp-top-10.mdoc',
	};
	for (const [locale, pages] of pagesByLocale) {
		for (const [route, source] of Object.entries(expectedSources)) {
			assert.ok(pages.has(route), `${locale}: missing preserved route ${route}`);
			assert.equal(
				relative(localeRoots.get(locale), pages.get(route)).split(sep).join('/'),
				source,
				`${locale}/${route}: unexpected source location`,
			);
		}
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

test('homepages expose domain entry points, learning paths and references', () => {
	const routes = [
		'/security-domain/overview/',
		'/cybersecurity-domain/overview/',
		'/start/learning-path/',
		'/reference/glossary/',
		'/start/quick-reference/',
	];
	for (const [locale, pages] of pagesByLocale) {
		const home = readFileSync(pages.get('index'), 'utf8');
		for (const route of routes) {
			const localizedRoute = `/${locale}${route}`;
			assert.ok(home.includes(localizedRoute), `homepage missing ${localizedRoute}`);
		}
		assert.match(home, /\{% security-alerts \/%\}/);
	}
});

test('site root forwards visitors to the default-locale homepage', () => {
	const rootPage = readFileSync(join(staticRoot, 'index.html'), 'utf8');
	assert.match(rootPage, /http-equiv="refresh"[^>]+url=default\//);
	assert.match(rootPage, /href="default\/"/);
});

test('sidebar pages follow the hand-curated order', () => {
	assert.deepEqual(
		sidebar.map((item) => (typeof item === 'string' ? item : item.label)),
		['Security', 'reference/glossary', 'References'],
	);
	const findGroup = (items, label) => {
		for (const item of items) {
			if (typeof item === 'string') continue;
			if (item.label === label) return item;
			const nested = item.items && findGroup(item.items, label);
			if (nested) return nested;
		}
		return undefined;
	};
	const cybersecurity = findGroup(sidebar, 'Cybersecurity');
	assert.ok(cybersecurity, 'missing Cybersecurity sidebar group');
	assert.deepEqual(
		cybersecurity.items.map((item) => (typeof item === 'string' ? item : item.label)),
		[
			'Introduction',
			'Fundamentals',
			'Technical Domains',
			'Non-Technical Domains',
			'Cybersecurity Operations',
			'Risks',
			'Learning Paths',
		],
	);
	const security = findGroup(sidebar, 'Security');
	assert.deepEqual(
		security.items.map((item) => (typeof item === 'string' ? item : item.label)),
		['Introduction', 'Fundamentals', 'Learning Paths', 'Subdomains'],
	);
	const subdomains = findGroup(sidebar, 'Subdomains');
	assert.deepEqual(
		subdomains.items.map((item) => (typeof item === 'string' ? item : item.label)),
		['Cybersecurity', 'Physical Security', 'Personnel Security'],
	);
});

test('sidebar page entries are unique and resolve across supported locales', () => {
	const slugs = [];
	function visit(items) {
		const labels = new Set();
		for (const item of items) {
			if (typeof item === 'string') slugs.push(item);
			else {
				if (item.label) {
					for (const locale of localeRoots.keys()) {
						if (locale !== 'default') {
							assert.ok(
								item.translations?.[locale],
								`${item.label}: missing ${locale} sidebar label`,
							);
						}
					}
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
		for (const [locale, pages] of pagesByLocale) {
			assert.ok(pages.has(slug), `${slug}: missing ${locale} sidebar page`);
		}
	}
	assert.deepEqual(
		[...slugs].sort(),
		[...defaultPages.keys()].filter((slug) => slug !== 'index').sort(),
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

test('English and German governance pages retain locale-specific guidance', () => {
	const english = readFileSync(
		pagesByLocale.get('default').get('reference/standards-and-regulations'),
		'utf8',
	);
	const german = readFileSync(
		pagesByLocale.get('de').get('reference/standards-and-regulations'),
		'utf8',
	);
	assert.match(english, /## Security governance documents/);
	assert.match(german, /## Dokumente der Sicherheits-Governance/);
	for (const [locale, text] of [
		['default', english],
		['de', german],
	]) {
		for (const term of ['Framework', 'Policy', 'Standard', 'Guideline', 'Procedure']) {
			assert.ok(text.includes(term), `governance guidance missing ${term}`);
		}
		assert.ok(text.includes(`/${locale}/devsecops/incident-response/`));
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
	for (const pages of pagesByLocale.values()) {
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

test('learning connections link to matching localized concepts', () => {
	for (const [slug, defaultPath] of defaultPages) {
		const defaultContent = readFileSync(defaultPath, 'utf8');
		const defaultBlocks = [
			...defaultContent.matchAll(
				/\{% related-concepts\b[^%]*%\}([\s\S]*?)\{% \/related-concepts %\}/g,
			),
		].map((match) =>
			markdownLinks(match[1]).map((link) => link.replace(/^\/[^/]+\//, '/default/')),
		);
		const blocks = (text) =>
			[...text.matchAll(/\{% related-concepts\b[^%]*%\}([\s\S]*?)\{% \/related-concepts %\}/g)].map(
				(match) => markdownLinks(match[1]).map((link) => link.replace(/^\/[^/]+\//, '/default/')),
			);
		for (const [locale, pages] of pagesByLocale) {
			if (locale === 'default') continue;
			const localized = readFileSync(pages.get(slug), 'utf8');
			assert.deepEqual(
				blocks(localized),
				defaultBlocks,
				`${locale}/${slug}: learning connections differ`,
			);
		}
	}
});
