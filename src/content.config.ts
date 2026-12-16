import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { docsLoader, i18nLoader } from '@astrojs/starlight/loaders';
import { docsSchema, i18nSchema } from '@astrojs/starlight/schema';
import { reviewSchema } from './lib/review-schema';

export const collections = {
	docs: defineCollection({
		loader: docsLoader(),
		schema: docsSchema({ extend: z.object({ review: reviewSchema.optional() }) }),
	}),
	i18n: defineCollection({
		loader: i18nLoader(),
		schema: i18nSchema({
			extend: z.object({
				'secatlas.alerts.description': z.string().optional(),
				'secatlas.alerts.fallback': z.string().optional(),
				'secatlas.alerts.loading': z.string().optional(),
				'secatlas.alerts.error': z.string().optional(),
				'secatlas.alerts.stale': z.string().optional(),
				'secatlas.alerts.snapshot': z.string().optional(),
				'secatlas.alerts.snapshotStale': z.string().optional(),
				'secatlas.alerts.checked': z.string().optional(),
				'secatlas.alerts.catalog': z.string().optional(),
				'secatlas.alerts.added': z.string().optional(),
				'secatlas.alerts.source': z.string().optional(),
				'secatlas.graphic.enlargeDiagram': z.string().optional(),
				'secatlas.graphic.enlargeImage': z.string().optional(),
				'secatlas.graphic.title': z.string().optional(),
				'secatlas.graphic.close': z.string().optional(),
				'secatlas.meta.audience': z.string().optional(),
				'secatlas.meta.time': z.string().optional(),
				'secatlas.meta.level': z.string().optional(),
				'secatlas.review.unreviewed': z.string().optional(),
				'secatlas.review.reviewed': z.string().optional(),
				'secatlas.review.by': z.string().optional(),
				'secatlas.review.note': z.string().optional(),
				'secatlas.severity.critical': z.string().optional(),
				'secatlas.severity.high': z.string().optional(),
				'secatlas.severity.medium': z.string().optional(),
				'secatlas.severity.low': z.string().optional(),
				'secatlas.severity.info': z.string().optional(),
			}),
		}),
	}),
};
