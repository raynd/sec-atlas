import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { json } from 'node:stream/consumers';
import { preview } from 'astro';
import { evidence, patterns } from '../packages/ui/patterns.mjs';

const { applications, projectBase, origin } = await json(process.stdin);
const server = await preview({
	root: './apps/portal',
	configFile: false,
	base: projectBase,
	outDir: '../../dist/pages',
	trailingSlash: 'always',
	server: { host: '127.0.0.1', port: 0 },
	logLevel: 'error',
});
const local = `http://127.0.0.1:${server.port}`;

async function get(path, status = 200) {
	const response = await fetch(local + path, { redirect: 'manual' });
	assert.equal(response.status, status, `HTTP ${response.status} for ${path}`);
	return response.text();
}

async function checkSearch(app, locale, lang) {
	// Each browser document initializes Pagefind's WASM module in its own language.
	const pagefind = await import(`../dist/pages/${app.destination}pagefind/pagefind.js?${lang}`);
	globalThis.document = {
		currentScript: null,
		querySelector: () => ({ getAttribute: () => lang }),
	};
	const index = pagefind.createInstance({
		basePath: `${local}${app.base}pagefind/`,
		baseUrl: app.base,
	});
	try {
		const pages = app.pages.filter((page) => page.locale === locale);
		const home = pages.find((page) => !page.slug);
		const term = home.metadata.title.match(/\p{L}{3,}/u)?.[0] ?? home.metadata.title;
		const results = await index.search(term);
		const urls = await Promise.all(results.results.map(async (hit) => (await hit.data()).url));
		assert.ok(urls.includes(home.url), `No ${home.url} result for "${term}"`);
		const all = await index.search(null);
		const indexed = await Promise.all(all.results.map(async (hit) => (await hit.data()).url));
		assert.deepEqual(
			indexed.sort(),
			pages.map((page) => page.url).sort(),
			`${app.id}/${lang} search`,
		);
	} finally {
		delete globalThis.document;
		await index.destroy();
	}
}

try {
	for (const app of applications) {
		await get(app.base);
		for (const page of app.pages) {
			const html = await get(page.url);
			assert.ok(html.includes(`href="${origin}${page.url}"`), `Wrong document for ${page.url}`);
			if (app.id === 'portal' && page.slug === 'reference/design-system') {
				for (const name of [...Object.keys(patterns), 'do-dont', 'external-resource']) {
					assert.ok(html.includes(`data-pattern="${name}"`), `Missing ${name} on ${page.url}`);
				}
				for (const [kind, labels] of Object.entries(evidence)) {
					assert.ok(html.includes(`data-evidence="${kind}"`), `Missing ${kind} on ${page.url}`);
					assert.ok(
						html.includes(`>${labels[page.locale]}</strong>`),
						`Wrong ${kind} label on ${page.url}`,
					);
				}
			}
		}
		for (const [locale, { lang }] of Object.entries(app.locales)) {
			await checkSearch(app, locale, lang);
		}
		const missing = await get(`${app.base}not-a-secatlas-page/`, 404);
		assert.ok(missing.includes('404 — SecAtlas'), `Unexpected 404 for ${app.id}`);
	}
	if (existsSync('dist/pages/security-alerts.json')) {
		JSON.parse(await get(`${projectBase}security-alerts.json`));
	}
	console.log('Verified direct HTTP navigation, project 404s and localized Pagefind searches.');
} finally {
	await server.stop();
}
