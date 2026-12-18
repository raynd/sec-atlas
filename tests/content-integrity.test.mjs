import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { extname, join, relative, resolve, sep } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';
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

test('localized documentation has matching page slugs without page metadata cards', () => {
	assert.ok(defaultPages, 'missing default-locale documentation');

	for (const [locale, pages] of pagesByLocale) {
		const localeFiles = files.filter((path) => path.startsWith(`${localeRoots.get(locale)}${sep}`));
		assert.equal(pages.size, localeFiles.length, `${locale}: duplicate page slug`);
		assert.deepEqual(
			localeFiles.map((path) => relative(localeRoots.get(locale), path)).sort(),
			files
				.filter((path) => path.startsWith(`${localeRoots.get('default')}${sep}`))
				.map((path) => relative(localeRoots.get('default'), path))
				.sort(),
			`${locale}: source paths do not match the default locale`,
		);
		for (const path of localeFiles) {
			assert.ok(
				relative(localeRoots.get(locale), path).split(sep).length <= 5,
				`${path}: source path exceeds five components`,
			);
		}
		assert.deepEqual(
			[...pages.keys()].sort(),
			[...defaultPages.keys()].sort(),
			`${locale}: page slugs do not match the default locale`,
		);
		for (const [slug, path] of pages) {
			assert.doesNotMatch(
				readFileSync(path, 'utf8'),
				/\{%\s*pagemeta\b/,
				`${locale}/${slug}: unexpected page metadata card`,
			);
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
		'introduction/overview': 'security/overview.mdoc',
		'security-subdomains/overview': 'security/domains.mdoc',
		'introduction/core-concepts': 'security/foundations/core-concepts.mdoc',
		'introduction/actors-and-motivations': 'security/foundations/actors-and-motivations.mdoc',
		'introduction/attacks-and-threats': 'security/foundations/attacks-and-threats.mdoc',
		'introduction/defense-and-resilience': 'security/foundations/defense-and-resilience.mdoc',
		'cybersecurity-domain/overview': 'security/cybersecurity/overview.mdoc',
		'cybersecurity-domain/fundamentals/overview': 'security/cybersecurity/fundamentals.mdoc',
		'fundamentals/cia-triad': 'security/cybersecurity/cia-triad.mdoc',
		'fundamentals/security-principles': 'security/cybersecurity/security-principles.mdoc',
		'fundamentals/phishing': 'security/cybersecurity/threat-landscape/phishing.mdoc',
		'fundamentals/threat-actors': 'security/cybersecurity/threat-landscape/threat-actors.mdoc',
		'fundamentals/threat-modeling': 'security/cybersecurity/threat-modeling.mdoc',
		'cybersecurity-domain/non-technical/overview': 'security/governance/overview.mdoc',
		'technical-security/overview': 'security/cybersecurity/technical/overview.mdoc',
		'technical-security/cloud-security': 'security/cybersecurity/technical/cloud.mdoc',
		'technical-security/endpoint-security': 'security/cybersecurity/technical/endpoint.mdoc',
		'frontend/xss': 'security/cybersecurity/technical/frontend/xss.mdoc',
		'backend/injection': 'security/cybersecurity/technical/backend/injection.mdoc',
		'network/network-fundamentals':
			'security/cybersecurity/technical/network/network-fundamentals.mdoc',
		'devsecops/secure-sdlc': 'security/cybersecurity/secure-development/secure-sdlc.mdoc',
		'security-operations/overview': 'security/cybersecurity/operations/overview.mdoc',
		'security-subdomains/personnel-security': 'security/personnel/overview.mdoc',
		'security-subdomains/physical-security': 'security/physical/overview.mdoc',
		'network/iot-security': 'security/ot-iot-supply-chain/iot-security.mdoc',
		'ot-iot-supply-chain/overview': 'security/ot-iot-supply-chain/overview.mdoc',
		'fundamentals/hybrid-warfare': 'security/strategic/hybrid-warfare.mdoc',
		'risks/owasp-top-10': 'reference/risks/owasp-top-10.mdoc',
		'start/learning-path': 'learning/overview.mdoc',
		'learning-paths/application-security': 'learning/paths/application-security.mdoc',
		'practice/clickjacking': 'learning/labs/clickjacking.mdoc',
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
		'/introduction/overview/',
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

test('legacy pages redirect to canonical pages and retain query strings and fragments', () => {
	const script = readFileSync(join(staticRoot, 'legacy-redirect.js'), 'utf8');
	const routes = [
		['security-domain/overview', 'introduction/overview'],
		['domains/overview', 'security-subdomains/overview'],
	];
	for (const locale of localeRoots.keys()) {
		for (const [oldRoute, newRoute] of routes) {
			const html = readFileSync(join(staticRoot, locale, oldRoute, 'index.html'), 'utf8');
			const href = html.match(/<a href="([^"]+)"/)?.[1];
			assert.equal(href, `../../${newRoute}/`);
			assert.match(html, /<noscript><meta http-equiv="refresh"/);
			assert.match(html, /src="\.\.\/\.\.\/\.\.\/legacy-redirect\.js"/);
			for (const base of ['', '/sec-atlas']) {
				for (const [fragment, expected] of [
					['#purpose-and-scope', '#purpose-and-scope'],
					['#security-and-safety', '#safety-and-security'],
					['#sicherheit-und-safety', '#safety-und-security'],
					['', ''],
				]) {
					const current = new URL(
						`https://example.test${base}/${locale}/${oldRoute}/?test=1${fragment}`,
					);
					let redirected;
					runInNewContext(script, {
						URL,
						document: { querySelector: () => ({ getAttribute: () => href }) },
						window: {
							location: {
								href: current.href,
								search: current.search,
								hash: current.hash,
								replace: (value) => {
									redirected = value;
								},
							},
						},
					});
					const targetFragment = newRoute === 'introduction/overview' ? expected : fragment;
					assert.equal(
						redirected,
						`https://example.test${base}/${locale}/${newRoute}/?test=1${targetFragment}`,
					);
				}
			}
		}
	}
});

test('sidebar pages follow the hand-curated order', () => {
	assert.deepEqual(
		sidebar.map((item) => (typeof item === 'string' ? item : item.label)),
		['Security', 'Learning', 'References'],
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
	const security = findGroup(sidebar, 'Security');
	assert.deepEqual(
		security.items.map((item) => (typeof item === 'string' ? item : item.label)),
		['introduction/overview', 'Foundations', 'Domains'],
	);
	assert.deepEqual(findGroup(security.items, 'Foundations').items, [
		'introduction/core-concepts',
		'introduction/actors-and-motivations',
		'introduction/attacks-and-threats',
		'introduction/defense-and-resilience',
	]);
	const domains = findGroup(security.items, 'Domains');
	assert.ok(domains, 'missing Domains sidebar group');
	assert.deepEqual(findGroup(domains.items, 'Cybersecurity').items.slice(0, 4), [
		'cybersecurity-domain/overview',
		'cybersecurity-domain/fundamentals/overview',
		'fundamentals/cia-triad',
		'fundamentals/security-principles',
	]);
	assert.deepEqual(
		domains.items.map((item) => (typeof item === 'string' ? item : item.label)),
		[
			'security-subdomains/overview',
			'Cybersecurity',
			'security-subdomains/physical-security',
			'security-subdomains/personnel-security',
			'OT, IoT and supply chains',
			'cybersecurity-domain/non-technical/overview',
			'fundamentals/hybrid-warfare',
		],
	);
	const learning = findGroup(sidebar, 'Learning');
	assert.deepEqual(
		learning.items.map((item) => item.label),
		['Learning Paths', 'Hands-on practice'],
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
