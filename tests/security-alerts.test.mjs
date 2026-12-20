import assert from 'node:assert/strict';
import test from 'node:test';
import { createAlertService } from '../apps/portal/src/lib/security-alerts.ts';

const entry = (cveID, dateAdded) => ({
	cveID,
	dateAdded,
	vulnerabilityName: 'Example vulnerability',
	vendorProject: 'Example vendor',
	product: 'Example product',
});

const catalog = {
	dateReleased: '2026-12-15T00:00:00Z',
	vulnerabilities: [
		entry('CVE-2026-1000', '2026-12-01'),
		entry('CVE-2026-1001', '2026-12-15'),
		entry('CVE-2026-1002', '2026-12-14'),
		entry('CVE-2026-1003', '2026-12-13'),
		entry('CVE-2026-1004', '2026-12-12'),
		entry('CVE-2026-1005', '2026-12-11'),
	],
};

test('sorts recent entries, limits output and deduplicates concurrent fetches', async () => {
	let requests = 0;
	const getAlerts = createAlertService(
		async () => {
			requests++;
			return Response.json(catalog);
		},
		() => Date.parse('2026-12-15T12:00:00Z'),
	);
	const [first, second] = await Promise.all([getAlerts(), getAlerts()]);
	assert.equal(requests, 1);
	assert.deepEqual(first, second);
	assert.equal(first.vulnerabilities.length, 5);
	assert.equal(first.vulnerabilities[0].cveID, 'CVE-2026-1001');
	assert.equal(first.fetchedAt, '2026-12-15T12:00:00.000Z');
	assert.equal(first.stale, false);
	await getAlerts();
	assert.equal(requests, 1);
});

test('marks stale data after a failed refresh, then rejects data older than 24 hours', async () => {
	let now = Date.parse('2026-12-15T12:00:00Z');
	let requests = 0;
	const getAlerts = createAlertService(
		async () => {
			requests++;
			return requests === 1 ? Response.json(catalog) : new Response(null, { status: 503 });
		},
		() => now,
	);
	await getAlerts();
	now += 60 * 60 * 1000;
	assert.equal((await getAlerts()).stale, true);
	await getAlerts();
	assert.equal(requests, 2);
	now += 23 * 60 * 60 * 1000;
	await assert.rejects(getAlerts(), /unavailable/);
});

test('rejects malformed or unavailable upstream data and retries after backoff', async () => {
	let now = Date.parse('2026-12-15T12:00:00Z');
	let requests = 0;
	const getAlerts = createAlertService(
		async () => {
			requests++;
			return Response.json(requests === 1 ? { ...catalog, vulnerabilities: [{}] } : catalog);
		},
		() => now,
	);
	await assert.rejects(getAlerts(), /unavailable/);
	await assert.rejects(getAlerts(), /unavailable/);
	assert.equal(requests, 1);
	now += 5 * 60 * 1000;
	assert.equal((await getAlerts()).stale, false);
	assert.equal(requests, 2);
});
