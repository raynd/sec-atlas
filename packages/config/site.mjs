// @ts-check
import { basename } from 'node:path';
import markdoc from '@astrojs/markdoc';
import node from '@astrojs/node';
import starlight from '@astrojs/starlight';
import { apps, origin } from '@secatlas/ui/navigation';
import { paletteStyle } from '@secatlas/ui/palettes';
import { defineConfig } from 'astro/config';
import mermaid from 'astro-mermaid';

/** @param {string} id @param {Parameters<typeof starlight>[0]['sidebar']} sidebar */
export function siteConfig(id, sidebar) {
	const app = apps[id];
	if (!app || basename(process.cwd()) !== id) throw new Error(`Wrong application root for ${id}`);
	const portal = id === 'portal';
	const standalone = portal && process.env.SECATLAS_NODE === 'true';
	const { labels } = app;
	return defineConfig({
		site: origin,
		base: app.base,
		server: { port: app.port },
		vite: { server: { strictPort: true } },
		output: 'static',
		outDir: './dist',
		publicDir: portal ? './public' : '../../packages/ui/public',
		build: { format: 'directory' },
		trailingSlash: 'always',
		redirects: { '/': `${app.base}default/` },
		adapter: standalone ? node({ mode: 'standalone' }) : undefined,
		integrations: [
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
				title: portal
					? app.name
					: { en: `SecAtlas · ${labels.default}`, de: `SecAtlas · ${labels.de}` },
				description: portal
					? 'A multilingual guide to the Security domain, its subdomains, and practical learning paths.'
					: app.name,
				logo: { src: '../../packages/ui/logo.svg' },
				favicon: '/favicon.svg',
				defaultLocale: 'default',
				locales: app.locales,
				disable404Route: true,
				head: [
					{ tag: 'style', content: `:root{${paletteStyle(app.palette)}}` },
					{ tag: 'meta', attrs: { name: 'color-scheme', content: 'light dark' } },
					{ tag: 'meta', attrs: { name: 'referrer', content: 'strict-origin-when-cross-origin' } },
				],
				customCss: ['@secatlas/ui/theme.css'],
				components: {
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
