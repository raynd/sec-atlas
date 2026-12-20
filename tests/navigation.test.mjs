import assert from 'node:assert/strict';
import test from 'node:test';
import { resolveLink } from '../packages/content-tools/routes.mjs';
import { application, apps, appUrl, registry } from '../packages/ui/navigation.mjs';
import { palettes } from '../packages/ui/styles/palettes.mjs';

function luminance(hex) {
	const [r, g, b] = hex
		.slice(1)
		.match(/../g)
		.map((component) => {
			const c = Number.parseInt(component, 16) / 255;
			return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
		});
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

test('application palettes distinguish domains and meet contrast on the tinted surface in both themes', () => {
	for (const mode of ['light', 'dark']) {
		const colors = new Set();
		for (const app of Object.values(apps)) {
			const palette = palettes[app.palette][mode];
			assert.ok(!colors.has(palette.primary), `${app.id}: duplicate ${mode} primary`);
			colors.add(palette.primary);
			for (const [role, minimum] of [
				['primary', 4.5],
				['hover', 4.5],
				['border', 3],
			]) {
				const a = luminance(palette[role]);
				const b = luminance(palette.subtle);
				const contrast = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
				assert.ok(contrast >= minimum, `${app.id}/${mode}/${role}: ${contrast}`);
			}
		}
	}
});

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
