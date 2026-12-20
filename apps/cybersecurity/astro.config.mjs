// @ts-check
import starlight from '@astrojs/starlight';
import { apps, locales } from '@secatlas/ui/navigation';
import { defineConfig } from 'astro/config';

export default defineConfig({
	site: 'https://raynd.github.io',
	base: apps.cybersecurity.base,
	server: { port: apps.cybersecurity.port },
	output: 'static',
	outDir: './dist',
	trailingSlash: 'always',
	redirects: { '/': `${apps.cybersecurity.base}default/` },
	publicDir: '../../packages/ui/public',
	integrations: [
		starlight({
			title: { en: 'SecAtlas · Cybersecurity', de: 'SecAtlas · Cybersicherheit' },
			favicon: '/favicon.svg',
			disable404Route: true,
			defaultLocale: 'default',
			locales,
			customCss: ['./src/styles/theme.css'],
			sidebar: [
				{
					label: 'Fundamentals',
					translations: { de: 'Grundlagen' },
					items: ['fundamentals/cia-triad', 'fundamentals/backups'],
				},
			],
		}),
	],
});
