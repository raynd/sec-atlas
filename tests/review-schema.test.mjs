import assert from 'node:assert/strict';
import test from 'node:test';
import { reviewSchema } from '../packages/content-tools/review-schema.ts';

test('review metadata requires a named reviewer and a real, non-future date', () => {
	assert.deepEqual(reviewSchema.parse({ reviewer: ' Reviewer ', date: '2024-02-29' }), {
		reviewer: 'Reviewer',
		date: '2024-02-29',
	});

	for (const review of [
		{ reviewer: ' ', date: '2024-02-29' },
		{ reviewer: 'Reviewer', date: '2023-02-29' },
		{ reviewer: 'Reviewer', date: '9999-12-31' },
		{ reviewer: 'Reviewer' },
	]) {
		assert.equal(reviewSchema.safeParse(review).success, false);
	}
});
