import assert from 'node:assert/strict';
import test from 'node:test';

function fixture(storage, current = false) {
	const listeners = new Map();
	const makeGroup = (id, collapsed, containsCurrent = false) => {
		const attrs = new Map();
		const events = new Map();
		const button = {
			hidden: true,
			setAttribute: (name, value) => attrs.set(name, value),
			getAttribute: (name) => attrs.get(name),
			addEventListener: (name, fn) => events.set(name, fn),
			click: () => events.get('click')(),
		};
		const fallback = { hidden: false };
		const children = { id, hidden: false };
		const group = {
			dataset: { current: String(containsCurrent), collapsed: String(collapsed) },
			querySelector(selector) {
				if (selector.includes('toggle')) return button;
				if (selector.includes('fallback')) return fallback;
				if (selector.includes('children')) return children;
				return null;
			},
		};
		return { group, button, fallback, children };
	};
	const active = makeGroup('nav-0', true, true);
	const reference = makeGroup('nav-1', true, current);
	const scroller = { scrollTop: 0 };
	const nav = {
		dataset: { locale: 'en', base: '/portal/' },
		querySelectorAll: () => [active.group, reference.group],
	};
	const globals = {
		document: {
			querySelector: () => nav,
			getElementById: () => scroller,
		},
		sessionStorage: storage,
		matchMedia: () => ({ matches: true }),
		window: { addEventListener: (name, fn) => listeners.set(name, fn) },
	};
	return { active, reference, scroller, listeners, globals };
}

async function runWithGlobals(globals, action) {
	const previous = new Map(Object.keys(globals).map((key) => [key, globalThis[key]]));
	Object.assign(globalThis, globals);
	try {
		await import(`../packages/ui/scripts/sidebar.ts?test=${Math.random()}`);
		await action();
	} finally {
		for (const [key, value] of previous) {
			if (value === undefined) delete globalThis[key];
			else globalThis[key] = value;
		}
	}
}

test('sidebar opens the active path and persists user disclosure and scroll state', async () => {
	const values = new Map();
	const storage = {
		getItem: (key) => values.get(key) ?? null,
		setItem: (key, value) => values.set(key, value),
	};
	const first = fixture(storage);
	await runWithGlobals(first.globals, () => {
		assert.equal(first.active.button.getAttribute('aria-expanded'), 'true');
		assert.equal(first.active.children.hidden, false);
		assert.equal(first.reference.button.getAttribute('aria-expanded'), 'false');
		assert.equal(first.reference.children.hidden, true);
		assert.equal(first.reference.fallback.hidden, true);
		assert.equal(first.reference.button.hidden, false);
		first.reference.button.click();
		assert.equal(first.reference.button.getAttribute('aria-expanded'), 'true');
		assert.equal(first.reference.children.hidden, false);
		first.scroller.scrollTop = 42;
		first.listeners.get('pagehide')();
	});

	const second = fixture(storage);
	await runWithGlobals(second.globals, () => {
		assert.equal(second.reference.button.getAttribute('aria-expanded'), 'true');
		assert.equal(second.scroller.scrollTop, 42);
		second.reference.button.click();
		assert.equal(second.reference.children.hidden, true);
	});

	const third = fixture(storage, true);
	await runWithGlobals(third.globals, () => {
		assert.equal(third.reference.button.getAttribute('aria-expanded'), 'true');
		assert.equal(third.reference.children.hidden, false);
	});
	const domain = fixture(storage);
	domain.globals.document.querySelector().dataset.base = '/other/';
	await runWithGlobals(domain.globals, () => {
		assert.equal(domain.scroller.scrollTop, 0);
	});
});

test('sidebar remains usable if session storage is unavailable', async () => {
	const storage = {
		getItem: () => {
			throw new Error('Storage unavailable');
		},
		setItem: () => {
			throw new Error('Storage unavailable');
		},
	};
	const page = fixture(storage);
	const originalWarn = console.warn;
	const warnings = [];
	console.warn = (...args) => warnings.push(args);
	try {
		await runWithGlobals(page.globals, () => {
			page.reference.button.click();
			assert.equal(page.reference.children.hidden, false);
			assert.equal(page.reference.button.getAttribute('aria-expanded'), 'true');
			assert.equal(warnings.length, 2);
		});
	} finally {
		console.warn = originalWarn;
	}
});

test('sidebar ignores disclosure state saved for the previous hierarchy', async () => {
	const values = new Map([
		['secatlas-sidebar-v5-en', JSON.stringify({ groups: { 'nav-1': true }, scroll: 42 })],
	]);
	const page = fixture({
		getItem: (key) => values.get(key) ?? null,
		setItem: (key, value) => values.set(key, value),
	});

	await runWithGlobals(page.globals, () => {
		assert.equal(page.reference.button.getAttribute('aria-expanded'), 'false');
		assert.equal(page.scroller.scrollTop, 0);
	});
});
