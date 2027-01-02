import assert from 'node:assert/strict';
import test from 'node:test';

function fixture(cookie = '') {
	const listeners = new Map();
	const properties = new Map();
	const root = {
		style: {
			setProperty: (name, value) => properties.set(name, value),
			removeProperty: (name) => properties.delete(name),
		},
	};
	const dismiss = {
		addEventListener: (name, fn) => listeners.set(name, fn),
		click: () => listeners.get('click')(),
	};
	const notice = {
		hidden: false,
		offsetHeight: 64,
		querySelector: (selector) => (selector.includes('dismiss') ? dismiss : null),
	};
	const document = {
		cookie,
		documentElement: root,
		querySelector: (selector) => (selector.includes('ai-notice') ? notice : null),
	};
	const window = { addEventListener: () => {} };
	return { notice, dismiss, root, document, window, properties, listeners };
}

async function runWithGlobals(globals, action) {
	const previous = new Map(Object.keys(globals).map((key) => [key, globalThis[key]]));
	Object.assign(globalThis, globals);
	try {
		await import(`../packages/ui/scripts/ai-notice.ts?test=${Math.random()}`);
		await action();
	} finally {
		for (const [key, value] of previous) {
			if (value === undefined) delete globalThis[key];
			else globalThis[key] = value;
		}
	}
}

test('the notice stays visible and reports its height until it is dismissed', async () => {
	const f = fixture();
	await runWithGlobals({ document: f.document, window: f.window }, () => {
		assert.equal(f.notice.hidden, false);
		assert.equal(f.properties.get('--sa-notice-height'), '64px');
		f.dismiss.click();
		assert.equal(f.notice.hidden, true);
		assert.equal(f.properties.has('--sa-notice-height'), false);
		assert.match(f.document.cookie, /^skis-ai-notice-dismissed=true;/);
		assert.match(f.document.cookie, /Max-Age=259200/);
		assert.match(f.document.cookie, /Path=\//);
		assert.match(f.document.cookie, /SameSite=Lax/);
	});
});

test('the notice stays hidden when the dismissal cookie is present', async () => {
	const f = fixture('other=1; skis-ai-notice-dismissed=true');
	await runWithGlobals({ document: f.document, window: f.window }, () => {
		assert.equal(f.notice.hidden, true);
		assert.equal(f.properties.has('--sa-notice-height'), false);
	});
});

test('an unrelated cookie does not hide the notice', async () => {
	const f = fixture('skis-ai-notice-dismissedx=true');
	await runWithGlobals({ document: f.document, window: f.window }, () => {
		assert.equal(f.notice.hidden, false);
	});
});

test('the notice still dismisses when cookies are unavailable', async () => {
	const f = fixture();
	const document = {
		get cookie() {
			throw new Error('Cookies unavailable');
		},
		set cookie(_value) {
			throw new Error('Cookies unavailable');
		},
		documentElement: f.root,
		querySelector: f.document.querySelector,
	};
	const originalWarn = console.warn;
	const warnings = [];
	console.warn = (...args) => warnings.push(args);
	try {
		await runWithGlobals({ document, window: f.window }, () => {
			assert.equal(f.notice.hidden, false);
			f.dismiss.click();
			assert.equal(f.notice.hidden, true);
			assert.equal(warnings.length, 2);
		});
	} finally {
		console.warn = originalWarn;
	}
});
