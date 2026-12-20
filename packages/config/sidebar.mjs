export function group(label, translations, items, collapsed = true) {
	return { label, translations, items, collapsed };
}

export function sidebarSlugs(items) {
	return items.flatMap((item) => (typeof item === 'string' ? item : sidebarSlugs(item.items)));
}
