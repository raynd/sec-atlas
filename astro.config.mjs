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
			group('Introduction', { de: 'Einführung' }, [
				'introduction/overview',
				'security-domain/overview',
				'domains/overview',
				'introduction/core-concepts',
				'introduction/actors-and-motivations',
				'introduction/attacks-and-threats',
				'introduction/defense-and-resilience',
			]),
			group('Fundamentals', { de: 'Grundlagen' }, ['security-subdomains/overview']),
			group('Learning Paths', { de: 'Lernpfade' }, ['start/learning-path']),
			group('Subdomains', { de: 'Teilbereiche' }, [
				group('Cybersecurity', { de: 'Cybersicherheit' }, [
					group('Introduction', { de: 'Einführung' }, ['cybersecurity-domain/overview']),
					group('Fundamentals', { de: 'Grundlagen' }, [
						'cybersecurity-domain/fundamentals/overview',
						'fundamentals/cia-triad',
						'fundamentals/security-principles',
						'fundamentals/hybrid-warfare',
						'fundamentals/threat-actors',
						'fundamentals/threat-modeling',
						'fundamentals/phishing',
					]),
					group('Technical Domains', { de: 'Technische Bereiche' }, [
						'technical-security/overview',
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
							'network/iot-security',
						]),
						group('Cloud Security', { de: 'Cloud-Sicherheit' }, [
							'technical-security/cloud-security',
						]),
						group('Endpoint Security', { de: 'Endpoint-Sicherheit' }, [
							'technical-security/endpoint-security',
						]),
						group('DevSecOps', { de: 'DevSecOps' }, ['devsecops/secure-sdlc']),
					]),
					group('Non-Technical Domains', { de: 'Nicht-technische Bereiche' }, [
						'cybersecurity-domain/non-technical/overview',
					]),
					group('Cybersecurity Operations', { de: 'Cybersecurity-Betrieb' }, [
						'security-operations/overview',
						'backend/errors-logging-monitoring',
						'devsecops/vulnerability-management',
						'devsecops/incident-response',
					]),
					group('Risks', { de: 'Risiken' }, [
						'risks/overview',
						'risks/owasp-top-10',
						'risks/owasp-api-top-10',
						'risks/owasp-llm-top-10',
						'risks/cwe-top-25',
					]),
					group('Learning Paths', { de: 'Lernpfade' }, [
						'learning-paths/cybersecurity-fundamentals',
						'learning-paths/application-security',
						'learning-paths/secure-frontend',
						'learning-paths/secure-backend',
						'learning-paths/network-security',
						'learning-paths/cloud-security',
						'learning-paths/devsecops',
						group('Hands-on practice', { de: 'Praxisübungen' }, [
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
					]),
				]),
				group('Physical Security', { de: 'Physische Sicherheit' }, [
					'security-subdomains/physical-security',
				]),
				group('Personnel Security', { de: 'Personalsicherheit' }, [
					'security-subdomains/personnel-security',
				]),
			]),
		],
		false,
	),
	'reference/glossary',
	group('References', { de: 'Referenzen' }, [
		'start/quick-reference',
		'reference/standards-and-regulations',
		'reference/learning-resources',
		'reference/vulnerability-databases',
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
