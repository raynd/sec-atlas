import { generateSnapshot } from '../../scripts/generate-alert-snapshot.mjs';

// Synthetic fixture for pull-request builds only; never use in a deployment.
const success = await generateSnapshot({
	cache: '.cache/ci-fixture/security-alerts.json',
	fetchAlerts: async () => ({
		catalogUpdatedAt: '2000-01-01T00:00:00Z',
		fetchedAt: '2000-01-01T00:00:00Z',
		stale: false,
		vulnerabilities: [
			{
				cveID: 'CVE-2000-0000',
				vulnerabilityName: 'Synthetic test fixture',
				vendorProject: 'Example',
				product: 'Example',
				dateAdded: '2000-01-01',
			},
		],
	}),
});
if (!success) throw new Error('Failed to generate synthetic test snapshot');
