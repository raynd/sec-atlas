import assert from 'node:assert/strict';
import test from 'node:test';
import { resolveLink } from '../packages/content-tools/routes.mjs';
import { application, apps, appUrl, registry } from '../packages/ui/navigation.mjs';

test('invalid registrations cannot claim an existing app, port, locale or output directory', () => {
	const extra = application('another-domain', 5000, 'Another domain', 'Weiterer Bereich');
	const existing = Object.values(apps);
	for (const invalid of [
		{ ...extra, id: 'a/b' },
		{ ...apps.portal, port: extra.port },
		{ ...extra, port: apps.portal.port },
		{ ...extra, labels: { default: extra.name } },
		{ ...extra, destination: '../' },
		{ ...extra, base: apps.portal.base },
		{ ...extra, aliases: { a: 'b', b: 'a' } },
		application('de', extra.port, 'Other', 'Anderer'),
	]) {
		assert.throws(() => registry([...existing, invalid]));
	}
	assert.throws(() => registry([extra]), /Missing portal/);
});

test('old and explicit article links retain language, query and fragment across applications', () => {
	const path = 'fundamentals/cia-triad/?source=portal#integrit%C3%A4t';
	const old = `/de/${path}`;
	assert.equal(resolveLink(old), `${apps.cybersecurity.base}de/${path}`);
	assert.equal(resolveLink(`/cybersecurity${old}`), resolveLink(old));
	assert.equal(
		resolveLink(old, true),
		`http://localhost:${apps.cybersecurity.port}${resolveLink(old)}`,
	);
	assert.equal(resolveLink('/portal/default/'), appUrl('portal', 'default'));
	assert.throws(() => resolveLink('/de/nonexistent/'), /Unknown legacy link/);
	assert.throws(() => appUrl('portal', 'unknown'), /Unknown application or locale/);
	for (const link of ['../overview/', '#heading', 'https://example.org/', '//example.org/']) {
		assert.equal(resolveLink(link), link);
	}
});
