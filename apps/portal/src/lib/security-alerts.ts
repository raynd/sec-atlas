const FEED_URL =
	'https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json';
const FRESH_MS = 60 * 60 * 1000;
const MAX_STALE_MS = 24 * 60 * 60 * 1000;
const RETRY_MS = 5 * 60 * 1000;
const TIMEOUT_MS = 8_000;

export interface SecurityAlert {
	cveID: string;
	vulnerabilityName: string;
	vendorProject: string;
	product: string;
	dateAdded: string;
}

export interface AlertFeed {
	catalogUpdatedAt: string;
	fetchedAt: string;
	stale: boolean;
	vulnerabilities: SecurityAlert[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parseFeed(value: unknown, now: number): AlertFeed {
	if (
		!isRecord(value) ||
		typeof value.dateReleased !== 'string' ||
		!Number.isFinite(Date.parse(value.dateReleased)) ||
		!Array.isArray(value.vulnerabilities) ||
		value.vulnerabilities.length === 0
	) {
		throw new Error('Invalid CISA KEV catalog');
	}

	const vulnerabilities = value.vulnerabilities.map((entry: unknown): SecurityAlert => {
		if (
			!isRecord(entry) ||
			typeof entry.cveID !== 'string' ||
			!/^CVE-\d{4}-\d{4,}$/.test(entry.cveID) ||
			typeof entry.vulnerabilityName !== 'string' ||
			!entry.vulnerabilityName.trim() ||
			typeof entry.vendorProject !== 'string' ||
			!entry.vendorProject.trim() ||
			typeof entry.product !== 'string' ||
			!entry.product.trim() ||
			typeof entry.dateAdded !== 'string' ||
			!/^\d{4}-\d{2}-\d{2}$/.test(entry.dateAdded) ||
			!Number.isFinite(Date.parse(entry.dateAdded)) ||
			new Date(entry.dateAdded).toISOString().slice(0, 10) !== entry.dateAdded
		) {
			throw new Error('Invalid CISA KEV vulnerability entry');
		}
		return {
			cveID: entry.cveID,
			vulnerabilityName: entry.vulnerabilityName,
			vendorProject: entry.vendorProject,
			product: entry.product,
			dateAdded: entry.dateAdded,
		};
	});

	vulnerabilities.sort(
		(a, b) => b.dateAdded.localeCompare(a.dateAdded) || a.cveID.localeCompare(b.cveID),
	);
	return {
		catalogUpdatedAt: value.dateReleased,
		fetchedAt: new Date(now).toISOString(),
		stale: false,
		vulnerabilities: vulnerabilities.slice(0, 5),
	};
}

export function parseAlertSnapshot(value: unknown, now = Date.now()): AlertFeed {
	if (
		!isRecord(value) ||
		typeof value.fetchedAt !== 'string' ||
		!Number.isFinite(Date.parse(value.fetchedAt)) ||
		Date.parse(value.fetchedAt) > now ||
		typeof value.stale !== 'boolean' ||
		!Array.isArray(value.vulnerabilities) ||
		value.vulnerabilities.length > 5
	) {
		throw new Error('Invalid CISA KEV snapshot');
	}
	const parsed = parseFeed(
		{
			dateReleased: value.catalogUpdatedAt,
			vulnerabilities: value.vulnerabilities,
		},
		Date.parse(value.fetchedAt),
	);
	if (
		Date.parse(parsed.catalogUpdatedAt) > Date.parse(value.fetchedAt) ||
		new Set(parsed.vulnerabilities.map((entry) => entry.cveID)).size !==
			parsed.vulnerabilities.length
	) {
		throw new Error('Invalid CISA KEV snapshot');
	}
	return { ...parsed, fetchedAt: value.fetchedAt, stale: value.stale };
}

export function createAlertService(fetcher: typeof fetch = fetch, clock: () => number = Date.now) {
	let cached: AlertFeed | undefined;
	let lastFailure = -Infinity;
	let pending: Promise<AlertFeed> | undefined;

	async function refresh(): Promise<AlertFeed> {
		try {
			const response = await fetcher(FEED_URL, { signal: AbortSignal.timeout(TIMEOUT_MS) });
			if (!response.ok) throw new Error(`CISA KEV returned HTTP ${response.status}`);
			cached = parseFeed(await response.json(), clock());
			return cached;
		} catch (error) {
			lastFailure = clock();
			console.error('Failed to refresh CISA KEV alerts:', error);
			throw error;
		}
	}

	return async function getAlerts(): Promise<AlertFeed> {
		const now = clock();
		const age = cached ? now - Date.parse(cached.fetchedAt) : Infinity;
		if (cached && age < FRESH_MS) return cached;

		if (now - lastFailure >= RETRY_MS) {
			pending ??= refresh().finally(() => {
				pending = undefined;
			});
			try {
				return await pending;
			} catch {
				// Return a visibly stale snapshot only within the allowed age window.
			}
		}
		if (cached && age < MAX_STALE_MS) return { ...cached, stale: true };
		throw new Error('CISA KEV alerts are unavailable');
	};
}

export const getAlerts = createAlertService();
