import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const docs = new URL('../src/content/docs/', import.meta.url);
const examplePaths = [
	'practice/frontend',
	'practice/svg-security',
	'practice/prototype-pollution',
	'practice/backend',
	'practice/network',
];

function example(locale, path) {
	const file = new URL(`${locale}${path}.mdoc`, docs);
	const content = readFileSync(file, 'utf8');
	const match = content.match(/```js\n([\s\S]*?)\n```/);
	assert.ok(match, `Missing JavaScript example in ${file.pathname}`);
	return match[1];
}

for (const path of examplePaths) {
	test(`${path} examples match across languages`, () => {
		assert.equal(example('de/', path), example('', path));
	});

	if (!['practice/frontend', 'practice/svg-security'].includes(path)) {
		test(`${path} example runs in an isolated Node process`, () => {
			const result = spawnSync(process.execPath, ['--input-type=module'], {
				input: example('', path),
				encoding: 'utf8',
				timeout: 5000,
			});
			assert.equal(result.status, 0, result.stderr || result.error?.message);
		});
	}
}
