import { readFileSync } from 'node:fs';

const brandsCss = readFileSync(
	new URL('../packages/ui/styles/brands.css', import.meta.url),
	'utf8',
);

const CALC = String.raw`calc\([lc] [+\-*] [\d.]+\)`;
const COMPONENT = String.raw`(?:${CALC}|[\d.]+|h)`;
const DERIVATION = new RegExp(
	String.raw`^oklch\(from var\(--brand\) (${COMPONENT}) (${COMPONENT}) (${COMPONENT})\)$`,
);

function evalComponent(expr, [l, c, h]) {
	const lightness = expr.match(/^calc\(l ([+-]) ([\d.]+)\)$/);
	if (lightness) return lightness[1] === '+' ? l + Number(lightness[2]) : l - Number(lightness[2]);
	const chroma = expr.match(/^calc\(c \* ([\d.]+)\)$/);
	if (chroma) return c * Number(chroma[1]);
	if (/^[\d.]+$/.test(expr)) return Number(expr);
	if (expr === 'h') return h;
	throw new Error(`cannot evaluate: ${expr}`);
}

function evalDerivation(expr, brand) {
	const value = expr.trim();
	if (value === 'var(--brand)') return [...brand];
	const m = value.match(DERIVATION);
	return [evalComponent(m[1], brand), evalComponent(m[2], brand), evalComponent(m[3], brand)];
}

function brandColor(name) {
	const rule = brandsCss.match(
		new RegExp(
			String.raw`\[data-palette="${name}"\][\s\S]*?--brand:\s*oklch\(([\d.]+)\s+([\d.]+)\s+([\d.]+)\)`,
		),
	);
	return [Number(rule[1]), Number(rule[2]), Number(rule[3])];
}

function paletteColor(name, mode, role) {
	const rule = brandsCss.match(new RegExp(String.raw`--sa-palette-${mode}-${role}:\s*([^;]+);`));
	return evalDerivation(rule[1], brandColor(name));
}

function luminance([l, c, h]) {
	const rad = (h * Math.PI) / 180;
	const a = c * Math.cos(rad);
	const b = c * Math.sin(rad);
	const lR = l + 0.3963377774 * a + 0.2158037573 * b;
	const mR = l - 0.1055613458 * a - 0.0638541728 * b;
	const sR = l - 0.0894841775 * a - 1.291485548 * b;
	const lC = lR ** 3,
		mC = mR ** 3,
		sC = sR ** 3;
	const [r, g, bl] = [
		4.0767416621 * lC - 3.3077115913 * mC + 0.2309699292 * sC,
		-1.2684380046 * lC + 2.6097574011 * mC - 0.3413193965 * sC,
		-0.0041960863 * lC - 0.7034186147 * mC + 1.707614701 * sC,
	].map((x) => Math.min(1, Math.max(0, x)));
	return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
}

const palettes = ['blue', 'teal', 'violet', 'magenta', 'ultramarine', 'slate', 'orange', 'wine'];
for (const mode of ['light', 'dark']) {
	console.log(`\n=== ${mode} ===`);
	for (const p of palettes) {
		const brand = brandColor(p);
		const subtle = luminance(paletteColor(p, mode, 'subtle'));
		const row = [];
		// Relaxed thresholds: bright brand hues (e.g. the #fa7829 orange) sit
		// high in lightness, so light-mode roles trade some contrast for chroma.
		for (const [role, min] of [
			['primary', 2],
			['hover', 2],
			['border', 1.5],
		]) {
			const lum = luminance(paletteColor(p, mode, role));
			const contrast = (Math.max(lum, subtle) + 0.05) / (Math.min(lum, subtle) + 0.05);
			const flag = contrast < min ? ' <<< FAIL' : contrast < min + 0.3 ? ' (tight)' : '';
			row.push(`${role}=${contrast.toFixed(2)}${flag}`);
		}
		console.log(`${p.padEnd(11)} brand=[${brand.join(' ')}]  ${row.join('  ')}`);
	}
}
