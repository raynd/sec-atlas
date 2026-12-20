import assert from 'node:assert/strict';
import test from 'node:test';

const originalDocument = globalThis.document;
globalThis.document = { querySelector: () => null };
const { moveDiagramToViewer } = await import('../packages/ui/scripts/graphic-viewer.ts');
if (originalDocument === undefined) delete globalThis.document;
else globalThis.document = originalDocument;

function fixture(originalStyle = 'max-width: 400px;') {
	let parentChild;
	let stageChild;
	let currentStyle = originalStyle;
	let removed = false;
	const placeholder = {
		isConnected: true,
		style: {},
		setAttribute() {},
		replaceWith(node) {
			parentChild = node;
			stageChild = undefined;
		},
	};
	const svg = {
		style: {},
		getAttribute: () => currentStyle,
		setAttribute: (_name, value) => {
			currentStyle = value;
		},
		removeAttribute: () => {
			currentStyle = null;
		},
		getBoundingClientRect: () => ({ width: 400, height: 600 }),
		replaceWith(node) {
			parentChild = node;
		},
		remove() {
			removed = true;
			stageChild = undefined;
		},
	};
	parentChild = svg;
	const stage = {
		style: { setProperty() {} },
		replaceChildren(node) {
			stageChild = node;
		},
	};
	return {
		svg,
		stage,
		placeholder,
		document: { createElement: () => placeholder },
		state: () => ({ parentChild, stageChild, currentStyle, removed }),
	};
}

test('moving a diagram preserves its identity and restores its original position and style', () => {
	const f = fixture();
	globalThis.document = f.document;
	try {
		const restore = moveDiagramToViewer(f.svg, f.stage);
		assert.equal(f.state().parentChild, f.placeholder);
		assert.equal(f.state().stageChild, f.svg);
		assert.equal(f.placeholder.style.width, '400px');
		assert.equal(f.placeholder.style.height, '600px');
		assert.equal(f.svg.style.maxWidth, 'none');
		restore();
		assert.equal(f.state().parentChild, f.svg);
		assert.equal(f.state().stageChild, undefined);
		assert.equal(f.state().currentStyle, 'max-width: 400px;');
	} finally {
		if (originalDocument === undefined) delete globalThis.document;
		else globalThis.document = originalDocument;
	}
});

test('does not reinsert an old diagram if its source was replaced while viewing', () => {
	const f = fixture(null);
	globalThis.document = f.document;
	try {
		const restore = moveDiagramToViewer(f.svg, f.stage);
		f.placeholder.isConnected = false;
		restore();
		assert.equal(f.state().removed, true);
		assert.equal(f.state().currentStyle, null);
	} finally {
		if (originalDocument === undefined) delete globalThis.document;
		else globalThis.document = originalDocument;
	}
});
