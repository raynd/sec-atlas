// @ts-check
import starlight from '@astrojs/starlight';
import { apps, locales } from '@secatlas/ui/navigation';
import { defineConfig } from 'astro/config';

export default defineConfig({
	site: 'https://raynd.github.io',
	base: apps.portal.base,
	server: { port: apps.portal.port },
	output: 'static',
	outDir: './dist',
	trailingSlash: 'always',
	redirects: { '/': `${apps.portal.base}default/` },
	publicDir: '../../packages/ui/public',
	integrations: [
		starlight({
			title: 'SecAtlas',
			favicon: '/favicon.svg',
			disable404Route: true,
			defaultLocale: 'default',
			locales,
			customCss: ['@secatlas/ui/theme.css'],
		}),
	],
});
