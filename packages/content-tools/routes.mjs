import { apps, appUrl, locales } from '@secatlas/ui/navigation';
export function resolveLink(href, dev = false) {
	if (!href.startsWith('/') || href.startsWith('//')) return href;
	const url = new URL(href, 'https://secatlas.invalid');
	const parts = url.pathname.slice(1).split('/');
	const id = Object.hasOwn(apps, parts[0]) ? parts.shift() : undefined;
	const locale = parts.shift();
	if (!id || !Object.hasOwn(locales, locale)) return href;
	const slug = parts.join('/').replace(/\/$/, '');
	return appUrl(id, locale, (slug ? `${slug}/` : '') + url.search + url.hash, dev);
}
