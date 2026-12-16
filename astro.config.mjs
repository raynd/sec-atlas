// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import markdoc from '@astrojs/markdoc';
import mermaid from 'astro-mermaid';
import node from '@astrojs/node';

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
const DENTSU_SECURITY_HUB =
	'https://www.dentsudot.com/sites/security/SitePageModern/189850/global-security-policies-standards-guidelines-and-framework';

const sidebar = [
	group('Start here', { de: 'Hier starten' }, ['start/learning-path', 'start/quick-reference'], false),
	group('Fundamentals', { de: 'Grundlagen' }, [
		group('Core concepts', { de: 'Kernkonzepte' }, ['fundamentals/cia-triad', 'fundamentals/security-principles']),
		group('Adversaries & threats', { de: 'Angreifer & Bedrohungen' }, [
			'fundamentals/threat-actors',
			'fundamentals/threat-modeling',
			group('Phishing', { de: 'Phishing' }, [
				{ slug: 'fundamentals/phishing', label: 'Phishing overview', translations: { de: 'Phishing-Überblick' } },
				'practice/phishing',
			]),
		]),
	]),
	group('Frontend', { de: 'Frontend' }, [
		group('XSS', { de: 'XSS' }, [
			{ slug: 'frontend/xss', label: 'XSS overview', translations: { de: 'XSS-Überblick' } },
			'practice/frontend',
		]),
		group('Prototype pollution', { de: 'Prototype Pollution' }, [
			{
				slug: 'frontend/prototype-pollution',
				label: 'Prototype pollution overview',
				translations: { de: 'Prototype-Pollution-Überblick' },
			},
			'practice/prototype-pollution',
		]),
		group('Clickjacking', { de: 'Clickjacking' }, [
			{ slug: 'frontend/clickjacking', label: 'Clickjacking overview', translations: { de: 'Clickjacking-Überblick' } },
			'practice/clickjacking',
		]),
		group('XS-Leaks', { de: 'XS-Leaks' }, [
			{ slug: 'frontend/xs-leaks', label: 'XS-Leaks overview', translations: { de: 'XS-Leaks-Überblick' } },
			'practice/xs-leaks',
		]),
		group('Reverse tabnabbing', { de: 'Reverse Tabnabbing' }, [
			{ slug: 'frontend/reverse-tabnabbing', label: 'Reverse tabnabbing overview', translations: { de: 'Reverse-Tabnabbing-Überblick' } },
			'practice/reverse-tabnabbing',
		]),
		group('SVG security', { de: 'SVG-Sicherheit' }, [
			{ slug: 'frontend/svg-security', label: 'SVG security overview', translations: { de: 'SVG-Sicherheit: Überblick' } },
			'practice/svg-security',
		]),
		group('Browser policies', { de: 'Browser-Richtlinien' }, [
			'frontend/security-headers-csp',
			'frontend/cors-and-cross-origin',
		]),
		group('Sessions & client state', { de: 'Sessions & Client-Zustand' }, [
			'frontend/csrf-and-cookies',
			'frontend/tokens-and-client-storage',
		]),
		'frontend/dependency-supply-chain',
	]),
	group('Backend', { de: 'Backend' }, [
		group('Injection & input', { de: 'Injection & Eingaben' }, ['backend/injection', 'backend/files-and-deserialization']),
		group('Identity & access', { de: 'Identität & Zugriff' }, [
			'backend/authentication-sessions',
			group('Access control', { de: 'Zugriffskontrolle' }, [
				{
					slug: 'backend/access-control',
					label: 'Access control overview',
					translations: { de: 'Zugriffskontrolle: Überblick' },
				},
				'practice/backend',
			]),
		]),
		'backend/ssrf',
		group('Data protection & operations', { de: 'Datenschutz & Betrieb' }, [
			'backend/secrets-and-cryptography',
			'backend/errors-logging-monitoring',
		]),
	]),
	group('Network security', { de: 'Netzwerksicherheit' }, [
		'network/network-fundamentals',
		'network/network-attacks',
		group('Subdomain takeover', { de: 'Subdomain Takeover' }, [
			{ slug: 'network/subdomain-takeover', label: 'Subdomain takeover overview', translations: { de: 'Subdomain-Takeover-Überblick' } },
			'practice/subdomain-takeover',
		]),
		group('Network defense', { de: 'Netzwerkverteidigung' }, [
			{
				slug: 'network/network-defense',
				label: 'Network defense overview',
				translations: { de: 'Netzwerkverteidigung: Überblick' },
			},
			'practice/network',
		]),
	]),
	group('DevSecOps', { de: 'DevSecOps' }, [
		'devsecops/secure-sdlc',
		'devsecops/vulnerability-management',
		'devsecops/incident-response',
	]),
	group('Top risk lists', { de: 'Top-Risiko-Listen' }, [
		group('OWASP', { de: 'OWASP' }, ['risks/owasp-top-10', 'risks/owasp-api-top-10', 'risks/owasp-llm-top-10']),
		'risks/cwe-top-25',
	]),
	group('Reference', { de: 'Referenz' }, [
		group('Look up', { de: 'Nachschlagen' }, ['reference/vulnerability-databases', 'reference/glossary']),
		group('Compliance & learning', { de: 'Compliance & Lernen' }, [
			'reference/standards-and-regulations',
			'reference/learning-resources',
		]),
	]),
	group('dentsu guidelines', { de: 'dentsu-Richtlinien' }, [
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
