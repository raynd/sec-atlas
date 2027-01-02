import { group } from '@skis/config/sidebar';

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
			group('Domains', { de: 'Sicherheitsbereiche' }, ['security-subdomains/overview']),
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
			'learning-paths/ai-security',
			'learning-paths/ai-agents',
			'learning-paths/secops',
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
		'reference/design-system',
		group('Risks', { de: 'Risiken' }, [
			'risks/overview',
			'risks/owasp-top-10',
			'risks/owasp-api-top-10',
			'risks/owasp-llm-top-10',
			'risks/cwe-top-25-2026',
			'risks/cwe-top-25',
		]),
	]),
];
