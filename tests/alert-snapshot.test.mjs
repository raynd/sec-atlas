import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { generateSnapshot } from '../scripts/generate-alert-snapshot.mjs';

const now = Date.parse('2026-12-15T12:00:00Z');
const feed = {
	catalogUpdatedAt: '2026-12-15T00:00:00Z',
	fetchedAt: '2026-12-15T11:00:00Z',
	stale: false,
	vulnerabilities: [
		{
			cveID: 'CVE-2026-1000',
			vulnerabilityName: 'Synthetic example',
			vendorProject: 'Example',
			product: 'Example',
			dateAdded: '2026-12-15',
		},
	],
};

test('snapshot refresh, fallback, and unavailable states never publish invalid data', async (t) => {
	const dir = await mkdtemp(join(tmpdir(), 'skis-snapshot-'));
	t.after(() => rm(dir, { recursive: true, force: true }));
	const output = join(dir, 'output.json');
	const cache = join(dir, 'cache.json');
	const offline = async () => {
		throw new Error('offline');
	};
	const options = { output, cache, now };

	assert.equal(await generateSnapshot({ ...options, fetchAlerts: offline }), false);
	await assert.rejects(readFile(output), { code: 'ENOENT' });
	assert.equal(await generateSnapshot({ ...options, fetchAlerts: async () => feed }), true);
	assert.deepEqual(JSON.parse(await readFile(output, 'utf8')), feed);
	assert.equal(await generateSnapshot({ ...options, fetchAlerts: offline }), true);
	const fallback = JSON.parse(await readFile(output, 'utf8'));
	assert.equal(fallback.stale, true);
	assert.equal(fallback.fetchedAt, feed.fetchedAt);
	assert.equal(
		await generateSnapshot({
			...options,
			fetchAlerts: async () => ({ ...feed, vulnerabilities: [] }),
		}),
		true,
	);
	assert.equal(JSON.parse(await readFile(output, 'utf8')).stale, true);
	assert.equal(await generateSnapshot({ ...options, fetchAlerts: async () => feed }), true);
	assert.equal(JSON.parse(await readFile(output, 'utf8')).stale, false);
	await writeFile(cache, JSON.stringify({ ...feed, vulnerabilities: [{ cveID: 'invalid' }] }));
	assert.equal(await generateSnapshot({ ...options, fetchAlerts: offline }), false);
	await assert.rejects(readFile(output), { code: 'ENOENT' });
	await writeFile(cache, JSON.stringify({ ...feed, fetchedAt: '2099-01-01T00:00:00Z' }));
	assert.equal(await generateSnapshot({ ...options, fetchAlerts: offline }), false);
	await writeFile(cache, JSON.stringify({ ...feed, catalogUpdatedAt: '2026-12-16T00:00:00Z' }));
	assert.equal(await generateSnapshot({ ...options, fetchAlerts: offline }), false);
	await writeFile(
		cache,
		JSON.stringify({
			...feed,
			vulnerabilities: [{ ...feed.vulnerabilities[0], dateAdded: '2026-02-31' }],
		}),
	);
	assert.equal(await generateSnapshot({ ...options, fetchAlerts: offline }), false);
});
