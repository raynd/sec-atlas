import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createServer } from 'node:http';
import { apps } from '../packages/ui/navigation.mjs';

// Exercise the compiled live endpoint without contacting CISA in CI.
const request = globalThis.fetch;
globalThis.fetch = async () =>
	Response.json({
		dateReleased: '2000-01-01T00:00:00Z',
		vulnerabilities: [
			{
				cveID: 'CVE-2000-0000',
				vulnerabilityName: 'Synthetic test fixture',
				vendorProject: 'Example',
				product: 'Example',
				dateAdded: '2000-01-01',
			},
		],
	});
process.env.ASTRO_NODE_AUTOSTART = 'disabled';
const { handler } = await import('../dist/server/entry.mjs');
const server = createServer(handler).listen(0, '127.0.0.1');
await once(server, 'listening');
try {
	const local = `http://127.0.0.1:${server.address().port}/`;
	const root = await request(local);
	assert.equal(root.url, `${local}default/`);
	assert.doesNotMatch(await root.text(), /data-snapshot=/);
	for (const app of Object.values(apps)) {
		for (const locale of Object.keys(app.locales)) {
			const url = `${local}${app.destination}${locale}/`;
			const page = await request(url);
			assert.equal(page.status, 200, url);
			await page.body.cancel();
		}
	}
	const response = await request(`${local}api/security-alerts`);
	assert.equal(response.status, 200);
	assert.equal(response.headers.get('cache-control'), 'no-store');
	assert.equal((await response.json()).vulnerabilities[0].cveID, 'CVE-2000-0000');
	console.log('Verified standalone app mounts and portal alert API.');
} finally {
	server.close();
	globalThis.fetch = request;
}
