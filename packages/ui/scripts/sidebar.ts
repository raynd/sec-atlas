const nav = document.querySelector<HTMLElement>('[data-sidebar-nav]');

if (nav) {
	const scroller = document.getElementById('starlight__sidebar');
	const storageKey = `secatlas-sidebar-v7-${nav.dataset.base}-${nav.dataset.locale}`;
	const groups = [...nav.querySelectorAll<HTMLElement>('[data-sidebar-group]')];
	const saved: Record<string, boolean> = Object.create(null);
	let savedScroll = 0;

	try {
		const raw = sessionStorage.getItem(storageKey);
		if (raw) {
			const state = JSON.parse(raw);
			if (state && typeof state === 'object') {
				if (state.groups && typeof state.groups === 'object') Object.assign(saved, state.groups);
				if (typeof state.scroll === 'number' && Number.isFinite(state.scroll))
					savedScroll = state.scroll;
			}
		}
	} catch (error) {
		console.warn('Could not restore sidebar state.', error);
	}

	const save = () => {
		try {
			sessionStorage.setItem(
				storageKey,
				JSON.stringify({ groups: saved, scroll: scroller?.scrollTop ?? 0 }),
			);
		} catch (error) {
			console.warn('Could not save sidebar state.', error);
		}
	};

	for (const group of groups) {
		const button = group.querySelector<HTMLButtonElement>(':scope > [data-sidebar-toggle]');
		const fallback = group.querySelector<HTMLElement>(':scope > [data-sidebar-fallback]');
		const children = group.querySelector<HTMLElement>(':scope > [data-sidebar-children]');
		if (!button || !fallback || !children) continue;

		const expanded =
			group.dataset.current === 'true' ||
			(typeof saved[children.id] === 'boolean'
				? saved[children.id]
				: group.dataset.collapsed !== 'true');
		button.setAttribute('aria-expanded', String(expanded));
		children.hidden = !expanded;
		fallback.hidden = true;
		button.hidden = false;

		button.addEventListener('click', () => {
			const open = button.getAttribute('aria-expanded') !== 'true';
			button.setAttribute('aria-expanded', String(open));
			children.hidden = !open;
			saved[children.id] = open;
			save();
		});
	}

	if (scroller && matchMedia('(min-width: 50rem)').matches) scroller.scrollTop = savedScroll;
	window.addEventListener('pagehide', save);
}
