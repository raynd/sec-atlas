import { formatAlertTimestamp } from './format-alert-timestamp';
import { isSnapshotStale } from './snapshot-freshness';

interface SecurityAlert {
	cveID: string;
	vulnerabilityName: string;
	vendorProject: string;
	product: string;
	dateAdded: string;
}

interface AlertFeed {
	catalogUpdatedAt: string;
	fetchedAt: string;
	stale: boolean;
	vulnerabilities: SecurityAlert[];
}

for (const container of document.querySelectorAll<HTMLElement>('[data-security-alerts]')) {
	const status = container.querySelector<HTMLElement>('[data-alert-status]');
	const list = container.querySelector<HTMLOListElement>('[data-alert-list]');
	const meta = container.querySelector<HTMLElement>('[data-alert-meta]');
	if (!status || !list || !meta) continue;

	status.textContent = container.dataset.loading ?? '';
	const snapshot = container.dataset.snapshot !== undefined;
	// The build-time snapshot lives at the site root, while the live API route
	// is app-relative, so snapshot mode needs the site-root base explicitly.
	const base = (
		snapshot ? (container.dataset.siteBase ?? import.meta.env.BASE_URL) : import.meta.env.BASE_URL
	).replace(/\/?$/, '/');
	fetch(`${base}${snapshot ? 'security-alerts.json' : 'api/security-alerts/'}`)
		.then(async (response) => {
			if (!response.ok) throw new Error(`Alerts endpoint returned HTTP ${response.status}`);
			const feed: AlertFeed = await response.json();
			for (const alert of feed.vulnerabilities) {
				const item = document.createElement('li');
				const link = document.createElement('a');
				link.href = `https://nvd.nist.gov/vuln/detail/${encodeURIComponent(alert.cveID)}`;
				link.textContent = alert.cveID;
				const details = document.createElement('span');
				details.lang = 'en';
				details.textContent = ` — ${alert.vendorProject} ${alert.product}: ${alert.vulnerabilityName}`;
				const date = document.createElement('time');
				date.dateTime = alert.dateAdded;
				date.textContent = ` (${container.dataset.added}: ${alert.dateAdded})`;
				item.append(link, details, date);
				list.append(item);
			}
			const locale = document.documentElement.lang;
			const catalogTime = document.createElement('time');
			catalogTime.dateTime = feed.catalogUpdatedAt;
			catalogTime.textContent = formatAlertTimestamp(feed.catalogUpdatedAt, locale);
			const fetchedTime = document.createElement('time');
			fetchedTime.dateTime = feed.fetchedAt;
			fetchedTime.textContent = formatAlertTimestamp(feed.fetchedAt, locale);
			meta.replaceChildren(
				`${container.dataset.checked}: `,
				fetchedTime,
				`. ${container.dataset.catalog}: `,
				catalogTime,
			);
			meta.hidden = false;
			status.textContent = snapshot
				? isSnapshotStale(feed.fetchedAt, Date.now(), feed.stale)
					? (container.dataset.snapshotStale ?? '')
					: (container.dataset.snapshot ?? '')
				: feed.stale
					? (container.dataset.stale ?? '')
					: '';
			status.hidden = !snapshot && !feed.stale;
		})
		.catch((error: unknown) => {
			console.error('Failed to load security alerts:', error);
			list.replaceChildren();
			status.textContent = container.dataset.error ?? '';
		});
}
