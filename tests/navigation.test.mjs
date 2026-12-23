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

const brandsCss = readFileSync(
	new URL('../packages/ui/styles/brands.css', import.meta.url),
	'utf8',
);

// Palette roles are derived from each app's --brand via relative color syntax
// (see brands.css). These helpers re-evaluate that derivation in JS so the
// contrast guarantees below are checked against the real CSS, not a copy.
const CALC = String.raw`calc\([lc] [+\-*] [\d.]+\)`;
const COMPONENT = String.raw`(?:${CALC}|[\d.]+|h)`;
const DERIVATION = new RegExp(
	String.raw`^oklch\(from var\(--brand\) (${COMPONENT}) (${COMPONENT}) (${COMPONENT})\)$`,
);

function evalComponent(expr, [l, c, h]) {
	const lightness = expr.match(/^calc\(l ([+-]) ([\d.]+)\)$/);
	if (lightness) {
		return lightness[1] === '+' ? l + Number(lightness[2]) : l - Number(lightness[2]);
	}
	const chroma = expr.match(/^calc\(c \* ([\d.]+)\)$/);
	if (chroma) {
		return c * Number(chroma[1]);
	}
	if (/^[\d.]+$/.test(expr)) {
		return Number(expr);
	}
	if (expr === 'h') {
		return h;
	}
	throw new Error(`cannot evaluate palette component: ${expr}`);
}

function evalDerivation(expr, brand) {
	const value = expr.trim();
	if (value === 'var(--brand)') {
		return [...brand];
	}
	const match = value.match(DERIVATION);
	assert.ok(match, `unparseable palette derivation: ${value}`);
	return [
		evalComponent(match[1], brand),
		evalComponent(match[2], brand),
		evalComponent(match[3], brand),
	];
}

function brandColor(name) {
	const rule = brandsCss.match(
		new RegExp(
			String.raw`\[data-palette="${name}"\][\s\S]*?--brand:\s*oklch\(([\d.]+)\s+([\d.]+)\s+([\d.]+)\)`,
		),
	);
	assert.ok(rule, `${name}: missing --brand in brands.css`);
	return [Number(rule[1]), Number(rule[2]), Number(rule[3])];
}

function paletteColor(name, mode, role) {
	const rule = brandsCss.match(new RegExp(String.raw`--sa-palette-${mode}-${role}:\s*([^;]+);`));
	assert.ok(rule, `${name}/${mode}/${role}: missing derivation in brands.css`);
	return evalDerivation(rule[1], brandColor(name));
}

function luminance([l, c, h]) {
	const radians = (h * Math.PI) / 180;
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
			const primary = paletteColor(app.palette, mode, 'primary')
				.map((value) => value.toFixed(4))
				.join(' ');
			assert.ok(!colors.has(primary), `${app.id}: duplicate ${mode} primary`);
			colors.add(primary);
			// Relaxed thresholds: bright brand hues (e.g. the #fa7829 orange) sit
			// high in lightness, so light-mode roles trade some contrast for chroma.
			for (const [role, minimum] of [
				['primary', 2],
				['hover', 2],
				['border', 1.5],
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

test('explicit article links retain language, query and fragment across applications', () => {
	const path = 'fundamentals/cia-triad/?source=portal#integrit%C3%A4t';
	const explicit = `/cybersecurity/de/${path}`;
	assert.equal(resolveLink(explicit), `${apps.cybersecurity.base}de/${path}`);
	assert.equal(
		resolveLink(explicit, true),
		`http://localhost:${apps.cybersecurity.port}${resolveLink(explicit)}`,
	);
	assert.equal(resolveLink('/portal/en/'), appUrl('portal', 'en'));
	assert.throws(() => appUrl('portal', 'unknown'), /Unknown application or locale/);
	// Links without a registered app prefix, or with an unknown locale, pass through.
	for (const link of [
		`/de/${path}`,
		'/de/nonexistent/',
		'/unknown/en/x/',
		'/portal/fr/',
		'../overview/',
		'#heading',
		'https://example.org/',
		'//example.org/',
	]) {
		assert.equal(resolveLink(link), link);
	}
});
