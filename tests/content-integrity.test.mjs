import assert from 'node:assert/strict';
import { globSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { sidebar as cybersecurity } from '../apps/cybersecurity/sidebar.mjs';
import { sidebar } from '../apps/portal/sidebar.mjs';
import { escapeMarkdownTableCell } from '../packages/content-tools/dependencies.mjs';
import { inventory, internalLinks as markdownLinks } from '../packages/content-tools/inventory.mjs';
import { homeSections, quicklinks } from '../packages/ui/home-sections.mjs';
import { apps, appUrl, domains, locales } from '../packages/ui/navigation.mjs';
import { evidence, patterns } from '../packages/ui/patterns.mjs';

const staticRoot = 'apps/portal/public';
const applications = await Promise.all(Object.keys(apps).map(inventory));
const byUrl = new Map(applications.flatMap((app) => app.pages.map((page) => [page.url, page])));
const languages = Object.keys(locales);
// Editorial regression checks below key pages by slug, not filesystem location.
const pagesByLocale = new Map(
	languages.map((locale) => [
		locale,
		new Map(
			[...byUrl.values()]
				.filter((page) => page.locale === locale)
				.map((page) => [page.slug || 'index', page.path]),
		),
	]),
);
const englishPages = pagesByLocale.get('en');

test('dependency credits are escaped for Markdown table cells after normalization', () => {
	assert.equal(escapeMarkdownTableCell('<script'), '&lt;script');
	assert.equal(escapeMarkdownTableCell('A & B | <C>'), 'A &amp; B \\| &lt;C&gt;');
});

test('both design references demonstrate every panel and evidence distinction', () => {
	for (const locale of languages) {
		const page = byUrl.get(appUrl('portal', locale, 'reference/design-system/'));
		const examples = readFileSync(page.path, 'utf8').replace(/^```[\s\S]*?^```\s*$/gm, '');
		for (const kind of [
			...Object.keys(patterns),
			'do-dont',
			'severity',
			'linkcard',
			'related-concepts',
			'app-card',
			'external-resource',
		]) {
			assert.ok(page.tags.includes(kind), `${locale} example for ${kind}`);
		}
		for (const kind of Object.keys(evidence)) {
			assert.ok(examples.includes(`{% evidence kind="${kind}"`), `${locale} example for ${kind}`);
		}
	}
});

test('localized documentation has matching page slugs without page metadata cards', () => {
	assert.deepEqual(
		globSync('apps/*/package.json').sort(),
		applications.map((app) => `apps/${app.id}/package.json`).sort(),
		'Every workspace app must be registered for deployment',
	);
	assert.equal(byUrl.size, applications.flatMap((app) => app.pages).length);
	for (const { source, path } of byUrl.values()) {
		assert.ok(source.split('/').length <= 5, `${path}: source path exceeds five components`);
		assert.doesNotMatch(readFileSync(path, 'utf8'), /\{%\s*pagemeta\b/, path);
	}
});

test('Cybersecurity Fundamentals overview retains its established route in every locale', () => {
	for (const [locale, pages] of pagesByLocale) {
		assert.ok(
			pages.has('cybersecurity-domain/fundamentals/overview'),
			`${locale}: missing overview`,
		);
	}
});

test('cybersecurity domain topics use flat source files', () => {
	for (const locale of languages) {
		for (const topic of ['frontend/xss', 'backend/injection', 'network/network-fundamentals']) {
			assert.equal(byUrl.get(appUrl('cybersecurity', locale, `${topic}/`)).source, `${topic}.mdoc`);
		}
	}
});

test('absolute internal documentation and static links resolve locally', () => {
	const broken = [];
	for (const { path, links } of byUrl.values()) {
		for (const target of links) {
			if (!byUrl.has(target.split(/[?#]/)[0])) broken.push(`${path} -> ${target}`);
		}
	}
	assert.deepEqual(broken, []);
});

test('homepages expose domain entry points, learning paths and references', () => {
	// The home page renders its links from data modules, not from mdoc prose.
	const hrefsFor = (locale) => {
		const hrefs = new Set();
		const collect = (appId, suffix) => hrefs.add(appUrl(appId, locale, suffix));
		for (const { appId, paths } of apps.portal.topics) collect(appId ?? 'portal', paths[locale]);
		for (const app of domains) {
			collect(app.id, '');
			for (const { paths } of app.topics) collect(app.id, paths[locale]);
		}
		const { links } = homeSections.find((section) => section.kind === 'glossary');
		for (const { appId, suffix } of Object.values(links)) collect(appId, suffix);
		return hrefs;
	};
	for (const locale of languages) {
		const hrefs = hrefsFor(locale);
		// Every domain app is one click away from the home page.
		for (const app of domains) {
			assert.ok(hrefs.has(appUrl(app.id, locale, '')), `${locale} homepage missing ${app.id}`);
		}
		// Learning paths and references stay one click away.
		for (const route of ['start/learning-path/', 'reference/glossary/', 'start/quick-reference/']) {
			assert.ok(
				[...hrefs].some((href) => href.endsWith(`/${route}`)),
				`${locale} homepage missing ${route}`,
			);
		}
	}
	// The heads-up quicklink points at the cybersecurity app, which hosts the alerts panel.
	assert.ok(quicklinks.some((link) => link.appId === 'cybersecurity' && !link.anchor));
});

test('every application has a matching localized entry point and a default homepage', () => {
	for (const app of applications) {
		for (const locale of languages) {
			assert.equal(byUrl.get(appUrl(app.id, locale)).source, 'index.mdoc');
		}
	}
});

test('legacy pages redirect to canonical pages and retain query strings and fragments', () => {
	const script = readFileSync(join(staticRoot, 'legacy-redirect.js'), 'utf8');
	const routes = [
		['security-domain/overview', 'introduction/overview'],
		['domains/overview', 'security-subdomains/overview'],
	];
	for (const locale of languages) {
		for (const [oldRoute, newRoute] of routes) {
			const html = readFileSync(join(staticRoot, locale, oldRoute, 'index.html'), 'utf8');
			const href = html.match(/<a href="([^"]+)"/)?.[1];
			assert.equal(href, `../../${newRoute}/`);
			assert.match(html, /<noscript><meta http-equiv="refresh"/);
			assert.match(html, /src="\.\.\/\.\.\/\.\.\/legacy-redirect\.js"/);
			for (const base of ['', '/skis']) {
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
	assert.deepEqual(
		findGroup(cybersecurity, 'Cybersecurity')
			.items.slice(0, 4)
			.map((item) => (typeof item === 'string' ? item : item.label)),
		[
			'cybersecurity-domain/overview',
			'cybersecurity-domain/quick-dive',
			'cybersecurity-domain/cheat-sheet',
			'cybersecurity-domain/checklist',
		],
	);
	assert.deepEqual(domains.items, ['security-subdomains/overview']);
	const learning = findGroup(sidebar, 'Learning');
	assert.deepEqual(
		learning.items.map((item) => item.label),
		['Learning Paths', 'Hands-on practice'],
	);
});

test('sidebar page entries are unique and resolve across supported locales', async () => {
	function visit(items) {
		const labels = new Set();
		for (const item of items) {
			if (typeof item !== 'string') {
				if (item.label) {
					for (const locale of languages) {
						if (locale !== 'en') {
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
			}
		}
	}
	for (const app of applications) {
		const { sidebar } = await import(`../apps/${app.id}/sidebar.mjs`);
		visit(sidebar);
	}
});

test('published sources and assets do not contain the removed organization', () => {
	const forbidden = /dentsu/i;
	for (const file of globSync(['README.md', 'apps/**/*', 'packages/**/*'], {
		exclude: ['**/node_modules', '**/dist', '**/.astro'],
		withFileTypes: true,
	})) {
		const path = join(file.parentPath, file.name);
		assert.doesNotMatch(path, forbidden);
		if (file.isFile()) assert.doesNotMatch(readFileSync(path, 'latin1'), forbidden, path);
	}
});

test('English and German governance pages retain locale-specific guidance', () => {
	const english = readFileSync(
		pagesByLocale.get('en').get('reference/standards-and-regulations'),
		'utf8',
	);
	const german = readFileSync(
		pagesByLocale.get('de').get('reference/standards-and-regulations'),
		'utf8',
	);
	assert.match(english, /## Security governance documents/);
	assert.match(german, /## Dokumente der Sicherheits-Governance/);
	for (const [locale, text] of [
		['en', english],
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
	for (const [slug, englishPath] of englishPages) {
		const englishContent = readFileSync(englishPath, 'utf8');
		const englishBlocks = [
			...englishContent.matchAll(
				/\{% related-concepts\b[^%]*%\}([\s\S]*?)\{% \/related-concepts %\}/g,
			),
		].map((match) =>
			markdownLinks(match[1]).map((link) => link.replace(/^\/[^/]+\/[^/]+\//, '/en/')),
		);
		const blocks = (text) =>
			[...text.matchAll(/\{% related-concepts\b[^%]*%\}([\s\S]*?)\{% \/related-concepts %\}/g)].map(
				(match) => markdownLinks(match[1]).map((link) => link.replace(/^\/[^/]+\/[^/]+\//, '/en/')),
			);
		for (const [locale, pages] of pagesByLocale) {
			if (locale === 'en') continue;
			const localized = readFileSync(pages.get(slug), 'utf8');
			assert.deepEqual(
				blocks(localized),
				englishBlocks,
				`${locale}/${slug}: learning connections differ`,
			);
		}
	}
});
