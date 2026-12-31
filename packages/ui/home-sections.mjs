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
 *
 * Link-bearing sections (quicklinks, glossary) keep their entries in the
 * typed exports below and reference them from `links`, so renderers consume
 * precisely-shaped data instead of a union of every section's link shape.
 */

/**
 * @typedef {Object} LocalizedText
 * @property {string} en
 * @property {string} de
 */

/**
 * A start-here chip. `icon` is a Material Symbols ligature; the chip targets
 * an in-page `anchor` (locale-keyed) or an app route via `appId` + `suffix`
 * (resolved through appUrl).
 *
 * @typedef {Object} Quicklink
 * @property {string} icon
 * @property {LocalizedText} title
 * @property {LocalizedText} [anchor]
 * @property {string} [appId]
 * @property {string} [suffix]
 */

/**
 * A glossary/reference card link.
 *
 * @typedef {Object} GlossaryLink
 * @property {string} appId
 * @property {string} suffix
 * @property {LocalizedText} title
 * @property {LocalizedText} description
 */

/**
 * @typedef {Object} HomeSection
 * @property {string} id
 * @property {string} kind
 * @property {LocalizedText} [title]
 * @property {LocalizedText} [subtitle]
 * @property {LocalizedText} [label]
 * @property {LocalizedText} [anchor]
 * @property {Quicklink[] | GlossaryLink[]} [links]
 */

/**
 * The start-here chips, in display order. Reorder, add or remove entries to
 * reshape the rail; each chip carries a topic `icon` and a `title`.
 *
 * @type {Quicklink[]}
 */
export const quicklinks = [
	{
		icon: 'warning',
		anchor: { en: 'security-heads-up', de: 'security-hinweise' },
		title: { en: 'Security heads-up', de: 'Security-Hinweise' },
	},
	{
		icon: 'menu_book',
		appId: 'portal',
		suffix: 'introduction/core-concepts/',
		title: { en: 'Foundations', de: 'Grundlagen' },
	},
	{
		icon: 'route',
		appId: 'portal',
		suffix: 'start/learning-path/',
		title: { en: 'Learning paths', de: 'Lernpfade' },
	},
	{
		icon: 'bolt',
		appId: 'portal',
		suffix: 'start/quick-reference/',
		title: { en: 'Quick reference', de: 'Kurzreferenz' },
	},
	{
		icon: 'dictionary',
		appId: 'portal',
		suffix: 'reference/glossary/',
		title: { en: 'Glossary', de: 'Glossar' },
	},
	{
		icon: 'threat_intelligence',
		appId: 'portal',
		suffix: 'risks/overview/',
		title: { en: 'Risks & threats', de: 'Risiken & Bedrohungen' },
	},
	{
		icon: 'history',
		appId: 'incident-archive',
		suffix: '#latest-incidents',
		title: { en: 'Incident Archive', de: 'Vorfallsarchiv' },
	},
];

/**
 * The glossary/reference cards, in display order.
 *
 * @type {GlossaryLink[]}
 */
export const glossaryLinks = [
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
];

/** @type {HomeSection[]} */
export const homeSections = [
	{
		id: 'introduction',
		kind: 'introduction',
		label: { en: 'Introduction', de: 'Einführung' },
	},
	{
		id: 'quicklinks',
		kind: 'quicklinks',
		label: { en: 'Start here', de: 'Schnelleinstieg' },
		links: quicklinks,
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
		links: glossaryLinks,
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
