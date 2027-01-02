import { defineCollection } from 'astro:content';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema, i18nSchema } from '@astrojs/starlight/schema';
import { z } from 'astro/zod';
import de from './i18n/de.json';
import en from './i18n/en.json';
import { reviewSchema } from './review-schema';

export const collections = {
	docs: defineCollection({
		loader: docsLoader(),
		schema: docsSchema({
			extend: z.object({ review: reviewSchema.optional() }),
		}),
	}),
	i18n: defineCollection({
		loader: async () => [
			{ id: 'en', ...en },
			{ id: 'de', ...de },
		],
		schema: i18nSchema({
			extend: z.object({
				'skis.alerts.description': z.string().optional(),
				'skis.alerts.fallback': z.string().optional(),
				'skis.alerts.loading': z.string().optional(),
				'skis.alerts.error': z.string().optional(),
				'skis.alerts.stale': z.string().optional(),
				'skis.alerts.snapshot': z.string().optional(),
				'skis.alerts.snapshotStale': z.string().optional(),
				'skis.alerts.checked': z.string().optional(),
				'skis.alerts.catalog': z.string().optional(),
				'skis.alerts.added': z.string().optional(),
				'skis.alerts.source': z.string().optional(),
				'skis.graphic.enlargeDiagram': z.string().optional(),
				'skis.graphic.enlargeImage': z.string().optional(),
				'skis.graphic.title': z.string().optional(),
				'skis.graphic.close': z.string().optional(),
				'skis.home.caution.title': z.string().optional(),
				'skis.home.caution.text': z.string().optional(),
				'skis.home.caution.dismiss': z.string().optional(),
				'skis.home.intro.text': z.string().optional(),
				'skis.review.unreviewed': z.string().optional(),
				'skis.review.reviewed': z.string().optional(),
				'skis.review.by': z.string().optional(),
				'skis.review.note': z.string().optional(),
				'skis.severity.critical': z.string().optional(),
				'skis.severity.high': z.string().optional(),
				'skis.severity.medium': z.string().optional(),
				'skis.severity.low': z.string().optional(),
				'skis.severity.info': z.string().optional(),
			}),
		}),
	}),
};
