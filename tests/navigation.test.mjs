import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { resolveLink } from '../packages/content-tools/routes.mjs';
import {
	application,
	apps,
	appUrl,
	domainLabel,
	domains,
	registry,
} from '../packages/ui/navigation.mjs';

const tokens = readFileSync(new URL('../packages/ui/styles/tokens.css', import.meta.url), 'utf8');

function paletteColor(name, mode, role) {
	const rule = tokens.match(new RegExp(`\\[data-palette="${name}"\\][\\s\\S]*?\\{([^}]*)\\}`));
	assert.ok(rule, `${name}: missing CSS palette rule`);
	const color = rule[1].match(
		new RegExp(`--sa-palette-${mode}-${role}:\\s*(oklch\\([^)]*\\))`),
	)?.[1];
	assert.ok(color, `${name}/${mode}/${role}: missing OKLCH token`);
	return color;
}

function luminance(oklch) {
	const [, lightness, chroma, hue] = oklch.match(/^oklch\(([\d.]+)\s+([\d.]+)\s+([\d.]+)\)$/);
	const l = Number(lightness);
	const c = Number(chroma);
	const radians = (Number(hue) * Math.PI) / 180;
	const a = c * Math.cos(radians);
	const b = c * Math.sin(radians);
	const lRoot = l + 0.3963377774 * a + 0.2158037573 * b;
	const mRoot = l - 0.1055613458 * a - 0.0638541728 * b;
	const sRoot = l - 0.0894841775 * a - 1.291485548 * b;
	const lCube = lRoot ** 3;
	const mCube = mRoot ** 3;
	const sCube = sRoot ** 3;
	const [r, g, blue] = [
		4.0767416621 * lCube - 3.3077115913 * mCube + 0.2309699292 * sCube,
		-1.2684380046 * lCube + 2.6097574011 * mCube - 0.3413193965 * sCube,
		-0.0041960863 * lCube - 0.7034186147 * mCube + 1.707614701 * sCube,
	].map((channel) => Math.min(1, Math.max(0, channel)));
	return 0.2126 * r + 0.7152 * g + 0.0722 * blue;
}

test('application palettes distinguish domains and meet contrast on the tinted surface in both themes', () => {
	for (const mode of ['light', 'dark']) {
		const colors = new Set();
		for (const app of Object.values(apps)) {
			const primary = paletteColor(app.palette, mode, 'primary');
			assert.ok(!colors.has(primary), `${app.id}: duplicate ${mode} primary`);
			colors.add(primary);
			for (const [role, minimum] of [
				['primary', 4.5],
				['hover', 4.5],
				['border', 3],
			]) {
				const a = luminance(paletteColor(app.palette, mode, role));
				const b = luminance(paletteColor(app.palette, mode, 'subtle'));
				const contrast = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
				assert.ok(contrast >= minimum, `${app.id}/${mode}/${role}: ${contrast}`);
			}
		}
	}
});

test('landing identities, featured topics and related links are complete in both languages', () => {
	const motifs = new Set([apps.portal.motif]);
	for (const app of domains) {
		assert.ok(app.motif && !motifs.has(app.motif), `${app.id}: missing or repeated motif`);
		motifs.add(app.motif);
		assert.ok(app.related.length && !app.related.includes(app.id), app.id);
		for (const id of app.related) assert.ok(domains.includes(apps[id]), `${app.id} → ${id}`);
		assert.ok(app.resources.length, app.id);
		for (const { href } of app.resources) assert.equal(new URL(href).protocol, 'https:');
		for (const locale of Object.keys(app.locales)) {
			assert.ok(app.description[locale].trim() && app.featureQuestion[locale].trim(), app.id);
			for (const link of [...app.topics, ...app.resources]) {
				assert.ok(link.labels[locale].trim(), `${app.id}: missing ${locale} label`);
			}
		}
	}
	for (const locale of Object.keys(apps.portal.locales)) {
		const labels = domains.map((app) => domainLabel(app, locale));
		assert.equal(new Set(labels).size, domains.length);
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
