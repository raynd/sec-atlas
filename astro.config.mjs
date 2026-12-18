// @ts-check

import markdoc from '@astrojs/markdoc';
import node from '@astrojs/node';
import starlight from '@astrojs/starlight';
import { defineConfig } from 'astro/config';
import mermaid from 'astro-mermaid';

/**
 * The sidebar is a hand-curated hierarchy that references pages by slug, so URLs stay flat
 * (`/frontend/xss/`) while the navigation is nested. Labels come from each page's
 * `sidebar.label`, unless overridden here, so German pages in `src/content/docs/de/`
 * are picked up automatically.
 * Groups start collapsed unless specified otherwise; the current page's ancestors are opened.
 * New pages must be added here.
 * @param {string} label
 * @param {Record<string, string>} translations
 * @param {any[]} items
 * @param {boolean} [collapsed]
 */
const group = (label, translations, items, collapsed = true) => ({
	label,
	translations,
	collapsed,
	items,
});
export const routeRedirects = {
	'/cybersecurity-domain/fundamentals/overview/': '/security-domain/overview/',
	'/de/cybersecurity-domain/fundamentals/overview/': '/de/security-domain/overview/',
};
export const sidebar = [
	group(
		'Start Here',
		{ de: 'Hier starten' },
		['start/learning-path', 'start/quick-reference'],
		false,
	),
	group(
		'Security Domain',
		{ de: 'Sicherheitsdomäne' },
		['security-domain/overview', 'fundamentals/security-principles'],
		false,
	),
	group('Security Subdomains', { de: 'Sicherheits-Teilbereiche' }, [
		'security-subdomains/overview',
		'security-subdomains/physical-security',
		'security-subdomains/personnel-security',
		'fundamentals/cia-triad',
		'network/iot-security',
	]),
	group('Technical Security', { de: 'Technische Sicherheit' }, [
		'technical-security/overview',
		'technical-security/cloud-security',
		'technical-security/endpoint-security',
		group('Frontend Security', { de: 'Frontend-Sicherheit' }, [
			'frontend/xss',
			'frontend/prototype-pollution',
			'frontend/clickjacking',
			'frontend/xs-leaks',
			'frontend/reverse-tabnabbing',
			'frontend/svg-security',
			'frontend/security-headers-csp',
			'frontend/cors-and-cross-origin',
			'frontend/csrf-and-cookies',
			'frontend/tokens-and-client-storage',
			'frontend/dependency-supply-chain',
		]),
		group('Backend Security', { de: 'Backend-Sicherheit' }, [
			'backend/injection',
			'backend/files-and-deserialization',
			'backend/authentication-sessions',
			'backend/access-control',
			'backend/ssrf',
			'backend/secrets-and-cryptography',
		]),
		group('Network Security', { de: 'Netzwerksicherheit' }, [
			'network/network-fundamentals',
			'network/network-attacks',
			'network/subdomain-takeover',
		]),
	]),
	group('Security Operations & Engineering', { de: 'Sicherheitsbetrieb & Engineering' }, [
		'security-operations/overview',
		'devsecops/secure-sdlc',
		'devsecops/vulnerability-management',
		'backend/errors-logging-monitoring',
		'network/network-defense',
		'devsecops/incident-response',
	]),
	group('Risks & Threat Intelligence', { de: 'Risiken & Threat Intelligence' }, [
		'risks/overview',
		group('Threats and adversaries', { de: 'Bedrohungen und Angreifer' }, [
			'fundamentals/threat-actors',
			'fundamentals/threat-modeling',
			'fundamentals/hybrid-warfare',
			'fundamentals/phishing',
		]),
		group('Risk lists', { de: 'Risikoklassifikationen' }, [
			'risks/owasp-top-10',
			'risks/owasp-api-top-10',
			'risks/owasp-llm-top-10',
			'risks/cwe-top-25',
		]),
	]),
	group('Practice', { de: 'Praxis' }, [
		group('Frontend exercises', { de: 'Frontend-Übungen' }, [
			'practice/frontend',
			'practice/clickjacking',
			'practice/prototype-pollution',
			'practice/reverse-tabnabbing',
			'practice/svg-security',
			'practice/xs-leaks',
		]),
		'practice/backend',
		'practice/network',
		'practice/subdomain-takeover',
		'practice/phishing',
	]),
	group('Reference', { de: 'Referenz' }, [
		'reference/vulnerability-databases',
		'reference/glossary',
		'reference/standards-and-regulations',
		'reference/learning-resources',
	]),
];

export default defineConfig({
	redirects: routeRedirects,
	...(process.env.SECATLAS_PAGES === 'true'
		? { site: 'https://raynd.github.io', base: '/sec-atlas' }
		: {}),
	adapter: node({ mode: 'standalone' }),
	integrations: [
		// Must be registered before Starlight so ```mermaid blocks are transformed first.
		mermaid({
			theme: 'default',
			autoTheme: true,
			mermaidConfig: {
				// 'strict' (Mermaid default) keeps diagram labels from executing HTML/JS.
				securityLevel: 'strict',
				flowchart: { curve: 'basis' },
			},
		}),
		starlight({
			title: 'SecAtlas',
			description:
				'A bilingual (EN/DE) guide to the Security Domain, its subdomains, technical security, risk and practical learning.',
			logo: { src: './src/assets/logo.svg' },
			favicon: '/favicon.svg',
			defaultLocale: 'root',
			locales: {
				root: { label: 'English', lang: 'en' },
				de: { label: 'Deutsch', lang: 'de' },
			},
			head: [
				// Declare both color schemes early to reduce un-themed flashes (Modern Web Guidance: dark-mode).
				{ tag: 'meta', attrs: { name: 'color-scheme', content: 'light dark' } },
				{ tag: 'meta', attrs: { name: 'referrer', content: 'strict-origin-when-cross-origin' } },
			],
			customCss: ['./src/styles/theme.css'],
			components: {
				Sidebar: './src/components/Sidebar.astro',
				MarkdownContent: './src/components/MarkdownContent.astro',
			},
			tableOfContents: { minHeadingLevel: 2, maxHeadingLevel: 3 },
			sidebar,
		}),
		markdoc(),
	],
});
