/**
 * Data-driven home page sections.
 *
 * The portal home page renders one `<section>` landmark per entry, in order.
 * Reorder, add, or remove entries here to reshape the page; `kind` selects the
 * renderer in `MarkdownContent.astro`. Localized fields use `{ en, de }`.
 *
 * - `title`  visible `<h2>` heading (omit for heading-less sections).
 * - `anchor` heading id targeted by in-page links and legacy redirects.
 * - `label`  accessible name for sections without a visible heading.
 */
export const homeSections = [
	{ id: 'quicklinks', kind: 'quicklinks', label: { en: 'Start here', de: 'Schnelleinstieg' } },
	{
		id: 'introduction',
		kind: 'introduction',
		label: { en: 'Introduction', de: 'Einführung' },
	},
	{
		id: 'domains',
		kind: 'domains',
		title: { en: 'Security domains', de: 'Sicherheitsbereiche' },
		subtitle: {
			en: 'Six domains cover the full breadth of Security, from digital systems to people, physical sites and supply chains.',
			de: 'Sechs Bereiche decken die gesamte Breite der Sicherheit ab – von digitalen Systemen bis zu Menschen, physischen Standorten und Lieferketten.',
		},
		anchor: { en: 'domains', de: 'domains' },
	},
	{
		id: 'incident-archive',
		kind: 'incident-archive',
		label: { en: 'Incident Archive', de: 'Vorfallsarchiv' },
	},
	{
		id: 'heads-up',
		kind: 'heads-up',
		title: { en: 'Security heads-up', de: 'Security-Hinweise' },
		anchor: { en: 'security-heads-up', de: 'security-hinweise' },
	},
	{
		id: 'explore',
		kind: 'explore',
		title: { en: 'Explore SecAtlas', de: 'SecAtlas entdecken' },
		anchor: { en: 'explore-secatlas', de: 'secatlas-entdecken' },
	},
	{
		id: 'glossary',
		kind: 'glossary',
		title: { en: 'Glossary and references', de: 'Glossar und Referenzen' },
		anchor: { en: 'glossary-and-references', de: 'glossar-und-referenzen' },
		links: [
			{
				appId: 'portal',
				suffix: 'reference/glossary/',
				title: { en: 'Glossary', de: 'Glossar' },
				description: {
					en: 'Look up the terminology used across the atlas.',
					de: 'Nach den Begriffen nachschlagen, die im Atlas verwendet werden.',
				},
			},
			{
				appId: 'portal',
				suffix: 'start/quick-reference/',
				title: { en: 'References', de: 'Referenzen' },
				description: {
					en: 'Standards, learning resources, vulnerability databases and risk lists.',
					de: 'Standards, Lernressourcen, Schwachstellendatenbanken und Risikolisten.',
				},
			},
		],
	},
];

/**
 * Cards for the `explore` section. `appId` + `suffix` resolve through `appUrl`.
 */
export const exploreCards = [
	{
		appId: 'portal',
		suffix: 'introduction/overview/',
		title: { en: 'Security', de: 'Sicherheit' },
		description: {
			en: 'Understand Security as the overarching domain and explore its scope.',
			de: 'Sicherheit als übergeordnete Domäne und ihren Umfang verstehen.',
		},
	},
	{
		appId: 'cybersecurity',
		suffix: 'cybersecurity-domain/overview/',
		title: { en: 'Cybersecurity', de: 'Cybersicherheit' },
		description: {
			en: 'Explore the digital subdomain, its fundamentals, technical areas and operations.',
			de: 'Den digitalen Teilbereich mit Grundlagen, technischen Bereichen und Betrieb erkunden.',
		},
	},
	{
		appId: 'incident-archive',
		suffix: '',
		title: { en: 'Incident Archive', de: 'Vorfallsarchiv' },
		description: {
			en: 'Explore documented cybersecurity incidents and lessons for better defense.',
			de: 'Dokumentierte Sicherheitsvorfälle und Erkenntnisse für eine bessere Verteidigung erkunden.',
		},
	},
	{
		appId: 'portal',
		suffix: 'start/learning-path/',
		title: { en: 'Learning Paths', de: 'Lernpfade' },
		description: {
			en: 'Apply security through focused, practical learning routes.',
			de: 'Sicherheit mit gezielten, praxisorientierten Lernpfaden anwenden.',
		},
	},
];
