// @ts-check
import { copyFile } from 'node:fs/promises';
import { basename } from 'node:path';
import markdoc from '@astrojs/markdoc';
import node from '@astrojs/node';
import starlight from '@astrojs/starlight';
import { apps, origin } from '@secatlas/ui/navigation';
import { defineConfig, fontProviders } from 'astro/config';
import mermaid from 'astro-mermaid';
import { monoLisa } from './monolisa.mjs';
import { writeNotices } from './notices.mjs';

/**
 * Dev-only convenience: locale URLs opened without the app base (for example
 * http://localhost:4322/en) would 404, because Astro resolves routes relative
 * to the base. Redirect them into the base so they land on the right page.
 *
 * @param {string} base
 * @param {Record<string, unknown>} locales
 * @returns {import('vite').Plugin}
 */
function baseLocaleRedirect(base, locales) {
	const localeKeys = new Set(Object.keys(locales));
	return {
		name: 'secatlas:base-locale-redirect',
		apply: 'serve',
		// Run after Astro's plugins so our post-hook unshifts to the very front
		// of the middleware stack — ahead of Astro's baseMiddleware, which would
		// otherwise 404 base-less locale URLs before we can redirect them.
		enforce: 'post',
		configureServer(server) {
			return () => {
				// Post-hook: runs after Vite internals and Astro's own post-hook.
				// unshift puts us at the front of the Connect stack.
				server.middlewares.stack.unshift({
					route: '',
					/**
					 * @param {Parameters<import('vite').Connect.NextHandleFunction>[0]} req
					 * @param {Parameters<import('vite').Connect.NextHandleFunction>[1]} res
					 * @param {Parameters<import('vite').Connect.NextHandleFunction>[2]} next
					 */
					handle(req, res, next) {
						if ((req.method !== 'GET' && req.method !== 'HEAD') || !req.url) return next();
						const { pathname, search } = new URL(req.url, 'http://localhost');
						// Skip Vite internals and anything already under the base.
						if (
							pathname.startsWith('/@') ||
							pathname.startsWith('/__') ||
							pathname.startsWith('/node_modules/') ||
							pathname.startsWith('/.well-known/')
						) {
							return next();
						}
						if (pathname === base || pathname.startsWith(base)) return next();
						const segments = pathname.split('/').filter(Boolean);
						let target;
						if (segments.length === 0) {
							target = `${base}en/`;
						} else if (localeKeys.has(segments[0])) {
							const rest = segments.slice(1);
							target = `${base}${segments[0]}/${rest.length ? `${rest.join('/')}/` : ''}`;
						}
						if (!target) return next();
						res.writeHead(301, { Location: `${target}${search}` });
						res.end();
					},
				});
			};
		},
	};
}

/**
 * @param {string} id
 * @param {Parameters<typeof starlight>[0]['sidebar']} sidebar
 * @param {string[]} [extraCss] App-local stylesheets loaded after the shared theme.
 */
export function siteConfig(id, sidebar, extraCss = []) {
	const app = apps[id];
	if (!app || basename(process.cwd()) !== id) throw new Error(`Wrong application root for ${id}`);
	const portal = id === 'portal';
	const standalone = portal && process.env.SECATLAS_NODE === 'true';
	const { labels } = app;
	return defineConfig({
		site: origin,
		base: app.base,
		server: { port: app.port },
		vite: {
			server: { strictPort: true },
			build: { license: { fileName: 'bundled-licenses.json' } },
			plugins: [baseLocaleRedirect(app.base, app.locales)],
		},
		output: 'static',
		outDir: './dist',
		publicDir: portal ? './public' : '../../packages/ui/public',
		build: { format: 'directory' },
		trailingSlash: 'always',
		redirects: {
			'/': `${app.base}en/`,
			'/default/': `${app.base}en/`,
		},
		adapter: standalone ? node({ mode: 'standalone' }) : undefined,
		fonts: [
			...(process.env.SECATLAS_MONOLISA === 'true' ? [monoLisa()] : []),
			{
				name: 'IBM Plex Sans',
				cssVariable: '--sa-plex',
				provider: fontProviders.local(),
				display: 'swap',
				weights: ['100 700'],
				options: {
					variants: [
						{
							src: [
								import.meta.resolve(
									'@fontsource-variable/ibm-plex-sans/files/ibm-plex-sans-latin-standard-normal.woff2',
								),
							],
							weight: '100 700',
							stretch: '75% 100%',
							style: 'normal',
						},
						{
							src: [
								import.meta.resolve(
									'@fontsource-variable/ibm-plex-sans/files/ibm-plex-sans-latin-wght-italic.woff2',
								),
							],
							weight: '100 700',
							style: 'italic',
						},
					],
				},
			},
			{
				name: 'Fira Code',
				cssVariable: '--sa-fira',
				provider: fontProviders.local(),
				display: 'swap',
				weights: ['300 700'],
				styles: ['normal'],
				fallbacks: ['ui-monospace', 'Menlo', 'Consolas', 'monospace'],
				options: {
					variants: [
						{
							src: [
								import.meta.resolve(
									'@fontsource-variable/fira-code/files/fira-code-latin-wght-normal.woff2',
								),
							],
							weight: '300 700',
							style: 'normal',
						},
					],
				},
			},
			{
				// Icon font: glyphs are addressed by ligature (e.g. "shield").
				// `block` keeps the ligature text invisible until the glyphs are
				// ready, so no raw icon names flash before the font loads.
				name: 'Material Symbols Outlined',
				cssVariable: '--sa-icons',
				provider: fontProviders.local(),
				display: 'block',
				weights: ['100 700'],
				styles: ['normal'],
				options: {
					variants: [
						{
							src: [
								import.meta.resolve(
									'@fontsource-variable/material-symbols-outlined/files/material-symbols-outlined-icons-wght-normal.woff2',
								),
							],
							weight: '100 700',
							style: 'normal',
						},
					],
				},
			},
		],
		integrations: [
			{
				name: 'secatlas:font-licenses',
				hooks: {
					'astro:build:done': async ({ dir }) => {
						await writeNotices(dir);
						for (const family of ['ibm-plex-sans', 'fira-code', 'material-symbols-outlined']) {
							await copyFile(
								new URL(import.meta.resolve(`@fontsource-variable/${family}/LICENSE`)),
								new URL(`${family}-OFL.txt`, dir),
							);
						}
					},
				},
			},
			portal && {
				name: 'secatlas:alerts',
				hooks: {
					'astro:config:setup': ({ command, injectRoute, updateConfig }) => {
						// The dev server doesn't resolve public directory indexes like Pages does.
						if (command === 'dev') {
							/** @type {Record<string, string>} */
							const redirects = {};
							for (const locale of Object.keys(app.locales)) {
								for (const name of ['security-domain', 'domains']) {
									const path = `/${locale}/${name}/overview/`;
									redirects[path] = `${app.base}${path.slice(1)}index.html`;
								}
							}
							updateConfig({ redirects });
						}
						if (command === 'dev' || standalone) {
							injectRoute({
								pattern: '/api/security-alerts',
								entrypoint: './src/api/security-alerts.ts',
								prerender: false,
							});
						}
					},
				},
			},
			mermaid({
				theme: 'default',
				autoTheme: true,
				mermaidConfig: { securityLevel: 'strict', flowchart: { curve: 'basis' } },
			}),
			starlight({
				title: portal ? app.name : { en: `SecAtlas · ${labels.en}`, de: `SecAtlas · ${labels.de}` },
				description: portal
					? 'A multilingual guide to the Security domain, its subdomains, and practical learning paths.'
					: app.name,
				logo: { src: '../../packages/ui/logo.svg' },
				favicon: '/favicon.svg',
				defaultLocale: 'en',
				locales: app.locales,
				disable404Route: true,
				head: [
					{ tag: 'meta', attrs: { name: 'secatlas-palette', content: app.palette } },
					{ tag: 'meta', attrs: { name: 'color-scheme', content: 'light dark' } },
					{ tag: 'meta', attrs: { name: 'text-scale', content: 'scale' } },
					{ tag: 'meta', attrs: { name: 'referrer', content: 'strict-origin-when-cross-origin' } },
				],
				customCss: ['@secatlas/ui/theme.css', ...extraCss],
				expressiveCode: {
					defaultProps: { wrap: true, overridesByLang: { text: { wrap: false } } },
					styleOverrides: {
						codeLineHeight: 'var(--sa-leading-code)',
						codePaddingBlock: 'var(--sa-space-4)',
						codePaddingInline: 'var(--sa-panel-pad)',
						frames: { frameBoxShadowCssValue: 'none' },
					},
				},
				components: {
					Head: '@secatlas/ui/components/Head.astro',
					ContentPanel: '@secatlas/ui/components/ContentPanel.astro',
					Hero: '@secatlas/ui/components/Hero.astro',
					Header: '@secatlas/ui/components/Header.astro',
					PageTitle: '@secatlas/ui/components/PageTitle.astro',
					Footer: '@secatlas/ui/components/Footer.astro',
					Sidebar: '@secatlas/ui/components/Sidebar.astro',
					MarkdownContent: '@secatlas/ui/components/MarkdownContent.astro',
				},
				tableOfContents: { minHeadingLevel: 2, maxHeadingLevel: 3 },
				sidebar,
			}),
			markdoc(),
		],
	});
}
