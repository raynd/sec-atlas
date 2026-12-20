import assert from 'node:assert/strict';
import test from 'node:test';
import { isSnapshotStale } from '../packages/ui/scripts/snapshot-freshness.ts';

test('snapshot freshness handles age, invalid dates and future timestamps', () => {
	const now = Date.parse('2026-12-16T12:00:00Z');
	assert.equal(isSnapshotStale('2026-12-16T11:00:00Z', now), false);
	assert.equal(isSnapshotStale('2026-12-16T11:00:00Z', now, true), true);
	assert.equal(isSnapshotStale('2026-12-15T12:00:00Z', now), true);
	assert.equal(isSnapshotStale('invalid', now), true);
	assert.equal(isSnapshotStale('2026-12-16T12:00:01Z', now), true);
});
