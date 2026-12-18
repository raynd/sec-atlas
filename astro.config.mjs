// @ts-check

import markdoc from '@astrojs/markdoc';
import node from '@astrojs/node';
import starlight from '@astrojs/starlight';
import { defineConfig } from 'astro/config';
import mermaid from 'astro-mermaid';

/**
 * The sidebar is a hand-curated hierarchy that references pages by their stable slugs.
 * Array order is the manual navigation order; do not generate or alphabetize these entries.
 * Locale folders live under `src/content/docs/`, while their internal directories mirror
 * the content architecture. Groups start collapsed unless specified otherwise.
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
export const sidebar = [
	group(
		'Security',
		{ de: 'Sicherheit' },
		[
			'introduction/overview',
			group('Foundations', { de: 'Grundlagen' }, [
				'introduction/core-concepts',
				'introduction/actors-and-motivations',
				'introduction/attacks-and-threats',
				'introduction/defense-and-resilience',
			]),
			group('Domains', { de: 'Sicherheitsbereiche' }, [
				'security-subdomains/overview',
				group('Cybersecurity', { de: 'Cybersicherheit' }, [
					'cybersecurity-domain/overview',
					'cybersecurity-domain/fundamentals/overview',
					'fundamentals/cia-triad',
					'fundamentals/security-principles',
					'fundamentals/phishing',
					'fundamentals/threat-actors',
					'fundamentals/threat-modeling',
					'technical-security/overview',
					'technical-security/cloud-security',
					'technical-security/endpoint-security',
					'devsecops/secure-sdlc',
					group('Frontend Security', { de: 'Frontend-Sicherheit' }, [
						'frontend/xss',
						'frontend/csrf-and-cookies',
						'frontend/security-headers-csp',
						'frontend/cors-and-cross-origin',
						'frontend/tokens-and-client-storage',
						'frontend/dependency-supply-chain',
						'frontend/prototype-pollution',
						'frontend/clickjacking',
						'frontend/xs-leaks',
						'frontend/reverse-tabnabbing',
						'frontend/svg-security',
					]),
					group('Backend Security', { de: 'Backend-Sicherheit' }, [
						'backend/injection',
						'backend/access-control',
						'backend/authentication-sessions',
						'backend/ssrf',
						'backend/files-and-deserialization',
						'backend/secrets-and-cryptography',
					]),
					group('Network Security', { de: 'Netzwerksicherheit' }, [
						'network/network-fundamentals',
						'network/network-attacks',
						'network/network-defense',
						'network/subdomain-takeover',
					]),
					group('Operations', { de: 'Betrieb' }, [
						'security-operations/overview',
						'backend/errors-logging-monitoring',
						'devsecops/vulnerability-management',
						'devsecops/incident-response',
					]),
				]),
				'security-subdomains/physical-security',
				'security-subdomains/personnel-security',
				group('OT, IoT and supply chains', { de: 'OT, IoT und Lieferketten' }, [
					'ot-iot-supply-chain/overview',
					'network/iot-security',
				]),
				'cybersecurity-domain/non-technical/overview',
				'fundamentals/hybrid-warfare',
			]),
		],
		false,
	),
	group('Learning', { de: 'Lernen' }, [
		group('Learning Paths', { de: 'Lernpfade' }, [
			'start/learning-path',
			'learning-paths/cybersecurity-fundamentals',
			'learning-paths/application-security',
			'learning-paths/secure-frontend',
			'learning-paths/secure-backend',
			'learning-paths/network-security',
			'learning-paths/cloud-security',
			'learning-paths/devsecops',
		]),
		group('Hands-on practice', { de: 'Praxisübungen' }, [
			'practice/frontend',
			'practice/clickjacking',
			'practice/prototype-pollution',
			'practice/reverse-tabnabbing',
			'practice/svg-security',
			'practice/xs-leaks',
			'practice/backend',
			'practice/network',
			'practice/subdomain-takeover',
			'practice/phishing',
		]),
	]),
	group('References', { de: 'Referenzen' }, [
		'reference/glossary',
		'start/quick-reference',
		'reference/standards-and-regulations',
		'reference/learning-resources',
		'reference/vulnerability-databases',
		group('Risks', { de: 'Risiken' }, [
			'risks/overview',
			'risks/owasp-top-10',
			'risks/owasp-api-top-10',
			'risks/owasp-llm-top-10',
			'risks/cwe-top-25',
		]),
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
				'A multilingual guide to the Security domain, its subdomains, and practical learning paths.',
			logo: { src: './src/assets/logo.svg' },
			favicon: '/favicon.svg',
			defaultLocale: 'default',
			locales: {
				default: { label: 'English', lang: 'en' },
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
