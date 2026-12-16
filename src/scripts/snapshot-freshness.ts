const MAX_SNAPSHOT_AGE_MS = 24 * 60 * 60 * 1000;

export function isSnapshotStale(fetchedAt: string, now = Date.now()): boolean {
	const fetched = Date.parse(fetchedAt);
	return !Number.isFinite(fetched) || fetched > now || now - fetched >= MAX_SNAPSHOT_AGE_MS;
}
