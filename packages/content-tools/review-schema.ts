import { z } from 'astro/zod';

export const reviewSchema = z.object({
	reviewer: z.string().trim().min(1),
	date: z.iso.date().refine((date) => date <= new Date().toISOString().slice(0, 10), {
		message: 'Review date cannot be in the future',
	}),
});
