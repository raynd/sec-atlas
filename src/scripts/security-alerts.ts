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
	if (!status || !list) continue;

	status.textContent = container.dataset.loading ?? '';
	fetch(`${import.meta.env.BASE_URL}api/security-alerts`)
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
			status.textContent = `${feed.stale ? `${container.dataset.stale} ` : ''}${container.dataset.catalog}: ${feed.catalogUpdatedAt}. ${container.dataset.checked}: ${feed.fetchedAt}`;
		})
		.catch((error: unknown) => {
			console.error('Failed to load security alerts:', error);
			list.replaceChildren();
			status.textContent = container.dataset.error ?? '';
		});
}
