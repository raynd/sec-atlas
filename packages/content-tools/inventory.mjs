import { globSync, readFileSync } from 'node:fs';
import { relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { sidebarSlugs } from '@secatlas/config/sidebar';
import { apps, appUrl, locales } from '@secatlas/ui/navigation';
import { z } from 'astro/zod';
import { parse } from 'yaml';
import { reviewSchema } from './review-schema.ts';
import { legacy, resolveLink } from './routes.mjs';

const frontmatter = z.object({
	title: z.string().trim().min(1),
	description: z.string().trim().min(1),
	slug: z.string().optional(),
	review: reviewSchema.optional(),
});

export function internalLinks(text) {
	const prose = text.replace(/^```[\s\S]*?^```\s*$/gm, '');
	return [...prose.matchAll(/(?:\]\(|\bhref=")(\/(?!\/)[^"\s)]+)/g)].map((match) => match[1]);
}

export async function inventory(id) {
	if (!Object.hasOwn(apps, id)) throw new Error(`Unknown application: ${id}`);
	const root = new URL(`../../apps/${id}/`, import.meta.url);
	const { sidebar } = await import(new URL('sidebar.mjs', root));
	const entries = sidebarSlugs(sidebar);
	if (new Set(entries).size !== entries.length) throw new Error(`${id}: duplicate sidebar entry`);
	const pages = [];
	const sources = new Map();
	const directory = new URL('src/content/docs/', root);
	for (const file of globSync('**/*.{mdoc,md,mdx}', { cwd: directory }).sort()) {
		const [locale, ...parts] = file.split('/');
		const source = parts.join('/');
		const location = new URL(file, directory);
		const path = relative(process.cwd(), fileURLToPath(location));
		const body = readFileSync(location, 'utf8');
		const raw = body.match(/^---\r?\n([\s\S]*?)^---\s*$/m)?.[1];
		if (!raw || !Object.hasOwn(locales, locale))
			throw new Error(`${path}: invalid header or locale`);
		const metadata = parse(raw);
		const result = frontmatter.safeParse(metadata);
		if (!result.success) throw new Error(`${path}: ${result.error.message}`);
		const declared = metadata.slug ?? file.replace(/\.\w+$/, '').replace(/\/index$/, '');
		if (!declared.startsWith(`${locale}/`) && declared !== locale) {
			throw new Error(`${path}: incorrect locale in slug ${declared}`);
		}
		const slug = declared.slice(locale.length + 1);
		if (slug && !/^[a-z0-9-]+(\/[a-z0-9-]+)*$/.test(slug)) throw new Error(`${path}: bad slug`);
		const url = appUrl(id, locale, slug ? `${slug}/` : '');
		if (sources.has(url)) throw new Error(`${path}: duplicate ${url}`);
		sources.set(url, source);
		const links = internalLinks(body).map((link) => resolveLink(link));
		if (
			links.some(
				(link) => !Object.values(apps).some((app) => link.startsWith(`${app.base}${locale}/`)),
			)
		) {
			throw new Error(`${path}: link switches language or leaves the registered applications`);
		}
		pages.push({
			path,
			source,
			locale,
			slug,
			url,
			metadata,
			links,
			diagrams: (body.match(/^```mermaid/gm) ?? []).length,
			tags: [
				...new Set(
					[...body.replace(/^```[\s\S]*?^```\s*$/gm, '').matchAll(/\{%\s*([\w-]+)/g)].map(
						(match) => match[1],
					),
				),
			],
		});
	}
	for (const locale of Object.keys(locales)) {
		for (const slug of ['', ...entries]) {
			const url = appUrl(id, locale, slug ? `${slug}/` : '');
			if (!sources.has(url)) throw new Error(`${id}: missing ${locale} page ${url}`);
			if (sources.get(url) !== sources.get(appUrl(id, 'default', slug ? `${slug}/` : ''))) {
				throw new Error(`${url}: localized source paths differ`);
			}
		}
	}
	for (const page of pages) {
		if (page.slug && !entries.includes(page.slug)) throw new Error(`${page.path}: not in sidebar`);
		for (const link of page.links) {
			const path = link.split(/[?#]/)[0];
			if (path.startsWith(`${apps[id].base}${page.locale}/`) && !sources.has(path)) {
				throw new Error(`${page.path}: missing local target ${path}`);
			}
		}
	}
	for (const old of legacy.filter((row) => row.owner === id)) {
		const page = pages.find((p) => p.locale === old.locale && p.slug === old.slug);
		if (!page || page.metadata.slug !== old.frontmatter.slug) {
			throw new Error(`Lost original route or explicit slug: ${old.url}`);
		}
	}
	return { ...apps[id], pages };
}
