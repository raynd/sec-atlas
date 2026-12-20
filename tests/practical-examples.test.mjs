import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const docs = new URL('../apps/portal/src/content/docs/', import.meta.url);
const examples = [
	['practice/frontend', 'learning/labs/frontend'],
	['practice/svg-security', 'learning/labs/svg-security'],
	['practice/prototype-pollution', 'learning/labs/prototype-pollution'],
	['practice/backend', 'learning/labs/backend'],
	['practice/network', 'learning/labs/network'],
];

function example(locale, sourcePath) {
	const file = new URL(`${locale}${sourcePath}.mdoc`, docs);
	const content = readFileSync(file, 'utf8');
	const match = content.match(/```js\n([\s\S]*?)\n```/);
	assert.ok(match, `Missing JavaScript example in ${file.pathname}`);
	return match[1];
}

for (const [path, sourcePath] of examples) {
	test(`${path} examples match across languages`, () => {
		assert.equal(example('de/', sourcePath), example('default/', sourcePath));
	});

	if (!['practice/frontend', 'practice/svg-security'].includes(path)) {
		test(`${path} example runs in an isolated Node process`, () => {
			const result = spawnSync(process.execPath, ['--input-type=module'], {
				input: example('default/', sourcePath),
				encoding: 'utf8',
				timeout: 5000,
			});
			assert.equal(result.status, 0, result.stderr || result.error?.message);
		});
	}
}
