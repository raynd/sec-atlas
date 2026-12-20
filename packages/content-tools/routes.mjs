import { apps, appUrl, locales } from '@secatlas/ui/navigation';
import legacy from '../../docs/migration.json' with { type: 'json' };

// The immutable pre-split inventory is also the compatibility contract for old links.
export { legacy };

const owners = new Map(legacy.map((row) => [`${row.locale}/${row.slug}`, row.owner]));
if (owners.size !== legacy.length) throw new Error('Duplicate URL in migration inventory');
for (const row of legacy) {
	if (!Object.hasOwn(apps, row.owner)) throw new Error(`Unregistered owner for ${row.url}`);
}

export function resolveLink(href, dev = false) {
	if (!href.startsWith('/') || href.startsWith('//')) return href;
	const url = new URL(href, 'https://secatlas.invalid');
	const parts = url.pathname.slice(1).split('/');
	const explicit = Object.hasOwn(apps, parts[0]) ? parts.shift() : undefined;
	const locale = parts.shift();
	if (!Object.hasOwn(locales, locale)) return href;
	const slug = parts.join('/').replace(/\/$/, '');
	const id = explicit ?? owners.get(`${locale}/${slug}`);
	if (!id) throw new Error(`Unknown legacy link: ${href}. Use /<app>/<locale>/<slug>/`);
	return appUrl(id, locale, (slug ? `${slug}/` : '') + url.search + url.hash, dev);
}
