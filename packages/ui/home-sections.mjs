/**
 * Data-driven home page sections.
 *
 * The portal home page renders one `<section>` landmark per entry, in order.
 * Reorder, add, or remove entries here to reshape the page; `kind` selects the
 * renderer in `MarkdownContent.astro`. Localized fields use `{ default, de }`.
 *
 * - `title`  visible `<h2>` heading (omit for heading-less sections).
 * - `anchor` heading id targeted by in-page links and legacy redirects.
 * - `label`  accessible name for sections without a visible heading.
 */
export const homeSections = [
	{ id: 'quicklinks', kind: 'quicklinks', label: { default: 'Start here', de: 'Schnelleinstieg' } },
	{
		id: 'introduction',
		kind: 'introduction',
		label: { default: 'Introduction', de: 'Einführung' },
	},
	{
		id: 'domains',
		kind: 'domains',
		title: { default: 'Security domains', de: 'Sicherheitsbereiche' },
		anchor: { default: 'domains', de: 'domains' },
	},
	{
		id: 'incident-archive',
		kind: 'incident-archive',
		label: { default: 'Incident Archive', de: 'Vorfallsarchiv' },
	},
	{
		id: 'heads-up',
		kind: 'heads-up',
		title: { default: 'Security heads-up', de: 'Security-Hinweise' },
		anchor: { default: 'security-heads-up', de: 'security-hinweise' },
	},
	{
		id: 'explore',
		kind: 'explore',
		title: { default: 'Explore SecAtlas', de: 'SecAtlas entdecken' },
		anchor: { default: 'explore-secatlas', de: 'secatlas-entdecken' },
	},
	{ id: 'gallery', kind: 'gallery', title: { default: 'Gallery', de: 'Galerie' } },
	{
		id: 'glossary',
		kind: 'glossary',
		title: { default: 'Glossary and references', de: 'Glossar und Referenzen' },
		anchor: { default: 'glossary-and-references', de: 'glossar-und-referenzen' },
		links: {
			glossary: { appId: 'portal', suffix: 'reference/glossary/' },
			references: { appId: 'portal', suffix: 'start/quick-reference/' },
		},
	},
];

/**
 * Cards for the `explore` section. `appId` + `suffix` resolve through `appUrl`.
 */
export const exploreCards = [
	{
		appId: 'portal',
		suffix: 'introduction/overview/',
		title: { default: 'Security', de: 'Sicherheit' },
		description: {
			default: 'Understand Security as the overarching domain and explore its scope.',
			de: 'Sicherheit als übergeordnete Domäne und ihren Umfang verstehen.',
		},
	},
	{
		appId: 'cybersecurity',
		suffix: 'cybersecurity-domain/overview/',
		title: { default: 'Cybersecurity', de: 'Cybersicherheit' },
		description: {
			default: 'Explore the digital subdomain, its fundamentals, technical areas and operations.',
			de: 'Den digitalen Teilbereich mit Grundlagen, technischen Bereichen und Betrieb erkunden.',
		},
	},
	{
		appId: 'incident-archive',
		suffix: '',
		title: { default: 'Incident Archive', de: 'Vorfallsarchiv' },
		description: {
			default: 'Explore documented cybersecurity incidents and lessons for better defense.',
			de: 'Dokumentierte Sicherheitsvorfälle und Erkenntnisse für eine bessere Verteidigung erkunden.',
		},
	},
	{
		appId: 'portal',
		suffix: 'start/learning-path/',
		title: { default: 'Learning Paths', de: 'Lernpfade' },
		description: {
			default: 'Apply security through focused, practical learning routes.',
			de: 'Sicherheit mit gezielten, praxisorientierten Lernpfaden anwenden.',
		},
	},
];
