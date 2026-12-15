// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import markdoc from '@astrojs/markdoc';
import mermaid from 'astro-mermaid';
import node from '@astrojs/node';

/**
 * The sidebar is a hand-curated hierarchy that references pages by slug, so URLs stay flat
 * (`/frontend/xss/`) while the navigation is nested. Labels come from each page's
 * `sidebar.label`, so German pages in `src/content/docs/de/` are picked up automatically.
 * New pages must be added here.
 * @param {string} label
 * @param {string} de
 * @param {any[]} items
 * @param {boolean} [collapsed]
 */
const group = (label, de, items, collapsed = false) => ({
	label,
	translations: { de },
	collapsed,
	items,
});
/**
 * Nested sub-groups start collapsed; Starlight still opens the one containing the current page.
 * Topics with a single page are listed directly instead of in a one-item sub-group.
 */
const sub = (/** @type {string} */ label, /** @type {string} */ de, /** @type {any[]} */ items) =>
	group(label, de, items, true);

const DENTSU_SECURITY_HUB =
	'https://www.dentsudot.com/sites/security/SitePageModern/189850/global-security-policies-standards-guidelines-and-framework';

const sidebar = [
	group('Start here', 'Hier starten', ['start/learning-path', 'start/quick-reference']),
	group('Fundamentals', 'Grundlagen', [
		sub('Core concepts', 'Kernkonzepte', ['fundamentals/cia-triad', 'fundamentals/security-principles']),
		sub('Adversaries & threats', 'Angreifer & Bedrohungen', [
			'fundamentals/threat-actors',
			'fundamentals/threat-modeling',
		]),
	]),
	group('Top risk lists', 'Top-Risiko-Listen', [
		sub('OWASP', 'OWASP', ['risks/owasp-top-10', 'risks/owasp-api-top-10', 'risks/owasp-llm-top-10']),
		'risks/cwe-top-25',
	]),
	group('Application security', 'Anwendungssicherheit', [
		group('Frontend', 'Frontend', [
			'frontend/xss',
			sub('Browser policies', 'Browser-Richtlinien', [
				'frontend/security-headers-csp',
				'frontend/cors-and-cross-origin',
			]),
			sub('Sessions & client state', 'Sessions & Client-Zustand', [
				'frontend/csrf-and-cookies',
				'frontend/tokens-and-client-storage',
			]),
			'frontend/dependency-supply-chain',
		]),
		group('Backend', 'Backend', [
			sub('Injection & input', 'Injection & Eingaben', ['backend/injection', 'backend/files-and-deserialization']),
			sub('Identity & access', 'Identität & Zugriff', [
				'backend/authentication-sessions',
				'backend/access-control',
			]),
			'backend/ssrf',
			sub('Data protection & operations', 'Datenschutz & Betrieb', [
				'backend/secrets-and-cryptography',
				'backend/errors-logging-monitoring',
			]),
		]),
	]),
	group('Infrastructure & operations', 'Infrastruktur & Betrieb', [
		sub('Network security', 'Netzwerksicherheit', [
			'network/network-fundamentals',
			'network/network-attacks',
			'network/network-defense',
		]),
		sub('DevSecOps', 'DevSecOps', ['devsecops/secure-sdlc', 'devsecops/vulnerability-management']),
	]),
	group('Reference', 'Referenz', [
		sub('Look up', 'Nachschlagen', ['reference/vulnerability-databases', 'reference/glossary']),
		sub('Compliance & learning', 'Compliance & Lernen', [
			'reference/standards-and-regulations',
			'reference/learning-resources',
		]),
	]),
	group('dentsu guidelines', 'dentsu-Richtlinien', [
		'dentsu/security-policies',
		{
			label: 'Policy hub (intranet)',
			translations: { de: 'Richtlinien-Hub (Intranet)' },
			link: DENTSU_SECURITY_HUB,
			badge: { text: 'SSO', variant: 'caution' },
			attrs: { target: '_blank', rel: 'noopener noreferrer' },
		},
	]),
];

export default defineConfig({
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
			title: {
				en: 'SecAtlas · IT Security Knowledge Base',
				de: 'SecAtlas · IT-Security-Wissensbasis',
			},
			description:
				'A bilingual (EN/DE) quick-reference dashboard for IT security: OWASP risks, CIA triad, threat actors, frontend/backend/network vulnerabilities and vulnerability databases.',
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
			tableOfContents: { minHeadingLevel: 2, maxHeadingLevel: 3 },
			sidebar,
		}),
		markdoc(),
	],
});
