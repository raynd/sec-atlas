export const origin = 'https://raynd.github.io';
export const projectBase = process.env.SECATLAS_NODE === 'true' ? '/' : '/sec-atlas/';
export const locales = {
	default: { label: 'English', lang: 'en' },
	de: { label: 'Deutsch', lang: 'de' },
};

export function application(id, port, en, de, visible = true) {
	const destination = id === 'portal' ? '' : `${id}/`;
	return {
		id,
		name: en,
		labels: { default: en, de },
		base: projectBase + destination,
		port,
		destination,
		locales,
		visible,
	};
}

export function registry(entries) {
	const ids = new Set();
	const bases = new Set();
	const ports = new Set();
	for (const app of entries) {
		const { id, port, destination, base } = app;
		if (typeof id !== 'string' || !/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(id) || ids.has(id)) {
			throw new Error(`Invalid or duplicate application ID: ${id}`);
		}
		if (!Number.isInteger(port) || port < 1024 || port > 65535 || ports.has(port)) {
			throw new Error(`${id}: invalid or duplicate port ${port}`);
		}
		if (
			destination !== (id === 'portal' ? '' : `${id}/`) ||
			[...Object.keys(locales), 'pagefind', 'api', 'sec-atlas', 'client', 'server', 'all'].includes(
				id,
			) ||
			base !== projectBase + destination ||
			bases.has(base)
		) {
			throw new Error(`${id}: invalid or duplicate destination ${destination} (${base})`);
		}
		if (typeof app.visible !== 'boolean' || !app.name?.trim()) {
			throw new Error(`${id}: missing display name or visibility`);
		}
		for (const [locale, { lang }] of Object.entries(locales)) {
			if (
				!app.labels?.[locale]?.trim() ||
				app.locales?.[locale]?.lang !== lang ||
				!app.locales[locale].label?.trim()
			) {
				throw new Error(`${id}: missing ${locale} translation`);
			}
		}
		for (const [from, to] of Object.entries(app.aliases ?? {})) {
			if (
				![from, to].every((slug) => /^[a-z0-9-]+(\/[a-z0-9-]+)*$/.test(slug)) ||
				Object.hasOwn(app.aliases, to)
			) {
				throw new Error(`${id}: invalid or chained alias ${from} -> ${to}`);
			}
		}
		ids.add(id);
		ports.add(port);
		bases.add(base);
	}
	if (!ids.has('portal')) throw new Error('Missing portal');
	return Object.fromEntries(entries.map((app) => [app.id, app]));
}

function topic(path, en, de, fragment = '', germanFragment = '') {
	const route = path ? `${path}/` : '';
	return {
		appId: undefined,
		labels: { default: en, de },
		paths: {
			default: `${route}${fragment ? `#${fragment}` : ''}`,
			de: `${route}${germanFragment ? `#${germanFragment}` : ''}`,
		},
	};
}

function appTopic(id, en, de, fragment = '') {
	const destination = fragment ? `#${fragment}` : '';
	return {
		appId: id,
		labels: { default: en, de },
		paths: { default: destination, de: destination },
	};
}

export const cisaCatalog = 'https://www.cisa.gov/known-exploited-vulnerabilities-catalog';
export const learningPaths = topic('start/learning-path', 'Learning paths', 'Lernpfade');

/**
 * @typedef {ReturnType<typeof application> & {
 *   palette: 'indigo'|'teal'|'violet'|'amber'|'rose'|'green'|'slate-blue'|'cobalt',
 *   motif: 'atlas'|'network'|'framework'|'perimeter'|'roles'|'chain'|'terrain'|'archive',
 *   related?: string[],
 *   featureQuestion?: { default: string, de: string },
 *   icon: import('@astrojs/starlight/types').StarlightIcon,
 *   aliases?: Record<string, string>,
 *   description?: { default: string, de: string },
 *   topics: (ReturnType<typeof topic>|ReturnType<typeof appTopic>)[],
 *   resources?: { href: string, labels: { default: string, de: string } }[]
 * }} Application
 */

/** @type {Application[]} */
const entries = [
	{
		...application('portal', 4322, 'SecAtlas', 'SecAtlas', false),
		palette: 'indigo',
		motif: 'atlas',
		icon: 'open-book',
		topics: [
			topic('introduction/core-concepts', 'Foundations', 'Grundlagen'),
			learningPaths,
			topic('reference/glossary', 'Glossary', 'Glossar'),
			topic('reference/design-system', 'Design system', 'Designsystem'),
			appTopic('incident-archive', 'Incident Archive', 'Vorfallsarchiv', 'latest-incidents'),
		],
	},
	{
		...application('cybersecurity', 4323, 'Cybersecurity', 'Cybersicherheit'),
		aliases: { 'fundamentals/backups': 'fundamentals/cia-triad' },
		palette: 'teal',
		motif: 'network',
		related: ['governance', 'ot-iot-supply-chain'],
		featureQuestion: {
			default: 'Which assets does a service depend on, and what could put them at risk?',
			de: 'Von welchen Werten hängt ein Dienst ab und was könnte sie gefährden?',
		},
		icon: 'padlock',
		description: {
			default: 'Protect data, applications and networks throughout their lifecycle.',
			de: 'Schütze Daten, Anwendungen und Netzwerke über ihren gesamten Lebenszyklus.',
		},
		topics: [
			topic(
				'cybersecurity-domain/fundamentals/overview',
				'Security fundamentals',
				'Grundlagen der Sicherheit',
			),
			topic('ai-security/overview', 'AI Security', 'KI-Sicherheit'),
			topic('technical-security/overview', 'Infrastructure security', 'Infrastruktursicherheit'),
		],
		resources: [
			{
				href: cisaCatalog,
				labels: {
					default: 'CISA Known Exploited Vulnerabilities Catalog',
					de: 'CISA-Katalog ausgenutzter Schwachstellen',
				},
			},
			{
				href: 'https://www.cisa.gov/news-events/cybersecurity-advisories',
				labels: { default: 'CISA Cybersecurity Advisories', de: 'CISA-Sicherheitshinweise' },
			},
		],
	},
	{
		...application('governance', 4324, 'Governance', 'Governance'),
		palette: 'violet',
		motif: 'framework',
		related: ['personnel-security', 'strategic-security'],
		featureQuestion: {
			default: 'Who is responsible for protecting personal data and keeping services running?',
			de: 'Wer ist für den Schutz personenbezogener Daten und den laufenden Betrieb zuständig?',
		},
		resources: [
			{
				href: 'https://www.nist.gov/cyberframework',
				labels: { default: 'NIST Cybersecurity Framework', de: 'NIST Cybersecurity Framework' },
			},
		],
		icon: 'list-format',
		description: {
			default: 'Decide who owns risk, how decisions are made and what evidence to keep.',
			de: 'Kläre, wer Risiken verantwortet, wie Entscheidungen fallen und welche Nachweise zählen.',
		},
		topics: [
			topic(
				'cybersecurity-domain/non-technical/overview',
				'Privacy and continuity',
				'Datenschutz und Kontinuität',
			),
			topic(
				'cybersecurity-domain/non-technical/overview',
				'Ownership and evidence',
				'Zuständigkeiten und Nachweise',
				'establish-ownership-and-evidence',
				'zuständigkeiten-und-nachweise',
			),
		],
	},
	{
		...application('physical-security', 4325, 'Physical Security', 'Physische Sicherheit'),
		palette: 'amber',
		motif: 'perimeter',
		related: ['personnel-security', 'ot-iot-supply-chain'],
		featureQuestion: {
			default: 'How do you decide who can enter a restricted area?',
			de: 'Wie entscheidest du, wer einen geschützten Bereich betreten darf?',
		},
		resources: [
			{
				href: 'https://csrc.nist.gov/pubs/sp/800/116/r1/final',
				labels: { default: 'NIST · Facility access', de: 'NIST · Gebäudezutritt' },
			},
		],
		icon: 'setting',
		description: {
			default: 'Plan for safe access to facilities and protect the equipment inside.',
			de: 'Plane den sicheren Zutritt zu Standorten und schütze die Geräte vor Ort.',
		},
		topics: [
			topic(
				'security-subdomains/physical-security',
				'Visitors and access',
				'Besuche und Zutritt',
				'access-visitors-and-equipment',
				'zutritt-besuchende-und-geräte',
			),
			topic(
				'security-subdomains/physical-security',
				'Environmental resilience',
				'Resilienz und Vorfälle',
				'environmental-resilience-and-incidents',
				'resilienz-und-vorfälle',
			),
		],
	},
	{
		...application('personnel-security', 4326, 'Personnel Security', 'Personalsicherheit'),
		palette: 'rose',
		motif: 'roles',
		related: ['physical-security', 'governance'],
		featureQuestion: {
			default: 'What should happen to access rights when someone changes roles or leaves?',
			de: 'Was passiert mit Zugriffsrechten bei einem Rollenwechsel oder Austritt?',
		},
		resources: [
			{
				href: 'https://csrc.nist.gov/pubs/sp/800/50/r1/final',
				labels: {
					default: 'NIST · Security and privacy training',
					de: 'NIST · Sicherheits- und Datenschutzschulungen',
				},
			},
		],
		icon: 'comment',
		description: {
			default: 'Manage access as roles change and build a culture of safe reporting.',
			de: 'Passe Zugriffe bei Rollenwechseln an und fördere eine offene Meldekultur.',
		},
		topics: [
			topic(
				'security-subdomains/personnel-security',
				'Workforce lifecycle',
				'Eintritt, Wechsel und Austritt',
				'access-and-workforce-lifecycle',
				'zugriff-und-beschäftigungslebenszyklus',
			),
			topic(
				'security-subdomains/personnel-security',
				'Reporting and insider risk',
				'Meldekultur und Insider-Risiken',
				'culture-reporting-and-insider-risk-controls',
				'sicherheitskultur-und-risiken-durch-insider',
			),
		],
	},
	{
		...application(
			'ot-iot-supply-chain',
			4327,
			'OT, IoT and supply chains',
			'OT, IoT und Lieferketten',
		),
		palette: 'green',
		motif: 'chain',
		related: ['cybersecurity', 'physical-security'],
		featureQuestion: {
			default: 'How do suppliers and connected devices affect industrial operations?',
			de: 'Wie beeinflussen Lieferanten und vernetzte Geräte den Betrieb einer Anlage?',
		},
		resources: [
			{
				href: 'https://csrc.nist.gov/pubs/sp/800/82/r3/final',
				labels: {
					default: 'NIST · Guide to OT Security',
					de: 'NIST · Leitfaden zur OT-Sicherheit',
				},
			},
		],
		icon: 'server',
		description: {
			default: 'Trace dependencies between industrial systems, connected devices and suppliers.',
			de: 'Verfolge Abhängigkeiten zwischen Industrieanlagen, vernetzten Geräten und Lieferanten.',
		},
		topics: [
			topic(
				'ot-iot-supply-chain/overview',
				'Supplier dependencies',
				'Abhängigkeiten von Lieferanten',
			),
			topic('network/iot-security', 'Connected devices', 'Vernetzte Geräte'),
		],
	},
	{
		...application('strategic-security', 4328, 'Strategic Security', 'Strategische Sicherheit'),
		palette: 'slate-blue',
		motif: 'terrain',
		related: ['governance', 'cybersecurity'],
		featureQuestion: {
			default: 'How can cyber operations and information manipulation reinforce each other?',
			de: 'Wie können sich Cyberoperationen und Informationsmanipulation gegenseitig verstärken?',
		},
		resources: [
			{
				href: 'https://www.nato.int/en/what-we-do/deterrence-and-defence/countering-hybrid-threats',
				labels: {
					default: 'NATO · Countering hybrid threats',
					de: 'NATO · Abwehr hybrider Bedrohungen',
				},
			},
		],
		icon: 'analytics',
		description: {
			default: 'Understand hybrid threats and how societies can prepare for disruption.',
			de: 'Verstehe hybride Bedrohungen und wie sich Gesellschaften auf Störungen vorbereiten.',
		},
		topics: [
			topic('fundamentals/hybrid-warfare', 'Hybrid threats', 'Hybride Bedrohungen'),
			topic(
				'fundamentals/hybrid-warfare',
				'From assessment to resilience',
				'Von der Bewertung zur Resilienz',
				'lifecycle-from-assessment-to-resilience',
				'lebenszyklus-von-der-bewertung-zur-resilienz',
			),
		],
	},
	{
		...application('incident-archive', 4329, 'Incident Archive', 'Vorfallsarchiv'),
		palette: 'cobalt',
		motif: 'archive',
		related: ['cybersecurity', 'governance', 'ot-iot-supply-chain'],
		featureQuestion: {
			default: 'What can documented incidents teach us about prevention and recovery?',
			de: 'Was lehren dokumentierte Vorfälle über Prävention und Wiederherstellung?',
		},
		icon: 'document',
		description: {
			default:
				'Study source-checked incident reporting, understand control gaps and learn from recovery.',
			de: 'Untersuche quellengeprüfte Berichte, erkenne Kontrolllücken und lerne aus der Wiederherstellung.',
		},
		topics: [
			topic(
				'',
				'Browse recent incidents',
				'Aktuelle Vorfälle durchsuchen',
				'latest-incidents',
				'latest-incidents',
			),
			topic('', 'Historical cases', 'Historische Fälle', 'historical-cases', 'historical-cases'),
			topic('incidents/overview', 'Editorial approach', 'Redaktioneller Ansatz'),
		],
		resources: [
			{
				href: 'https://www.cisa.gov/news-events/cybersecurity-advisories',
				labels: {
					default: 'CISA Cybersecurity Advisories',
					de: 'CISA-Sicherheitshinweise',
				},
			},
		],
	},
];

/** @type {Record<string, Application>} */
export const apps = registry(entries);
export const domains = entries.filter((app) => app.visible);

/** @param {Application} app @param {keyof typeof locales} locale */
export function domainLabel(app, locale) {
	const index = domains.indexOf(app);
	if (index === -1) throw new Error(`Not a directory domain: ${app.id}`);
	return `${locale === 'de' ? 'Bereich' : 'Domain'} ${String(index + 1).padStart(2, '0')}`;
}

export function activeApp(base) {
	const app = entries.find((entry) => entry.base === base);
	if (!app) throw new Error(`Unregistered base: ${base}`);
	return app;
}

/** @param {string | undefined} locale @returns {keyof typeof locales} */
export function localeKey(locale) {
	if (locale === 'de') return 'de';
	if (locale === 'default') return 'default';
	throw new Error(`Unknown locale: ${locale}`);
}

export function appUrl(id, locale, suffix = '', dev = false) {
	if (!Object.hasOwn(apps, id) || !Object.hasOwn(locales, locale)) {
		throw new Error(`Unknown application or locale: ${id}/${locale}`);
	}
	const { port, base } = apps[id];
	return `${dev ? `http://localhost:${port}` : ''}${base}${locale}/${suffix}`;
}
