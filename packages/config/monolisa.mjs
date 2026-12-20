// @ts-check
import { readFileSync } from 'node:fs';
import { fontProviders } from 'astro/config';
import { create } from 'fontkitten';

/** @typedef {NonNullable<import('astro').AstroUserConfig<never, never, [ReturnType<typeof fontProviders.local>]>['fonts']>[0]} LocalFamily */

/**
 * @param {'normal' | 'italic'} style
 * @returns {LocalFamily['options']['variants'][number]}
 */
function variant(style) {
	const file = new URL(`../ui/fonts/monolisa/${style}.woff2`, import.meta.url);
	const font = create(readFileSync(file));
	if (font.isCollection || font.type !== 'WOFF2' || !/^mon[oa]\s*lisa\b/i.test(font.familyName)) {
		throw new Error(`${file.pathname}: expected a licensed MonoLisa or Mona Lisa WOFF2 face`);
	}
	const italic = font['OS/2'].fsSelection.italic || /italic/i.test(font.subfamilyName);
	const weight = font.variationAxes.wght;
	if (italic !== (style === 'italic') || !weight || weight.min > 400 || weight.max < 500) {
		throw new Error(`${file.pathname}: expected a ${style} variable face covering weights 400–500`);
	}
	return { src: [file], style, weight: `${weight.min} ${weight.max}` };
}

/** @returns {LocalFamily} */
export function monoLisa() {
	return {
		name: 'MonoLisa Variable',
		cssVariable: '--sa-monolisa',
		provider: fontProviders.local(),
		display: 'swap',
		fallbacks: [],
		options: { variants: [variant('normal'), variant('italic')] },
	};
}
