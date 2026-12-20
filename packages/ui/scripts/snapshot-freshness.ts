const MAX_SNAPSHOT_AGE_MS = 24 * 60 * 60 * 1000;

export function isSnapshotStale(
	fetchedAt: string,
	now = Date.now(),
	refreshFailed = false,
): boolean {
	const fetched = Date.parse(fetchedAt);
	return (
		refreshFailed ||
		!Number.isFinite(fetched) ||
		fetched > now ||
		now - fetched >= MAX_SNAPSHOT_AGE_MS
	);
}
