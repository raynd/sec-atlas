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

export const apps = registry([
	application('portal', 4322, 'SecAtlas', 'SecAtlas', false),
	{
		...application('cybersecurity', 4323, 'Cybersecurity', 'Cybersicherheit'),
		aliases: { 'fundamentals/backups': 'fundamentals/cia-triad' },
	},
	application('governance', 4324, 'Governance', 'Governance'),
	application('physical-security', 4325, 'Physical Security', 'Physische Sicherheit'),
	application('personnel-security', 4326, 'Personnel Security', 'Personalsicherheit'),
	application('ot-iot-supply-chain', 4327, 'OT, IoT and supply chains', 'OT, IoT und Lieferketten'),
	application('strategic-security', 4328, 'Strategic Security', 'Strategische Sicherheit'),
]);

export function appUrl(id, locale, suffix = '', dev = false) {
	if (!Object.hasOwn(apps, id) || !Object.hasOwn(locales, locale)) {
		throw new Error(`Unknown application or locale: ${id}/${locale}`);
	}
	const { port, base } = apps[id];
	return `${dev ? `http://localhost:${port}` : ''}${base}${locale}/${suffix}`;
}
