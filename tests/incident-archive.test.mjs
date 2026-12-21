import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { filterIncidents } from '../apps/incident-archive/src/data/filters.mjs';
import {
	incidents,
	isDefaultRecent,
	publicationCutoff,
	sortByPublicationDate,
	validateIncidentCatalog,
} from '../apps/incident-archive/src/data/incidents.mjs';
import { inventory } from '../packages/content-tools/inventory.mjs';
import { apps } from '../packages/ui/navigation.mjs';

const now = new Date('2026-12-21T12:00:00Z');
const archiveRecords = incidents.map((incident) => ({
	...incident,
	searchable: [
		incident.translations.default.title,
		incident.translations.default.summary,
		incident.source.title,
		incident.source.publisher,
	].join(' '),
	publisher: incident.source.publisher,
}));

test('incident catalog has unique IDs, valid sources, localized editorial data, and explicit historical exceptions', () => {
	assert.equal(validateIncidentCatalog(incidents).length, 13);
	assert.equal(new Set(incidents.map(({ id }) => id)).size, incidents.length);
	for (const incident of incidents) {
		assert.equal(incident.source.publishedAt, incident.publishedAt, incident.id);
		assert.equal(new URL(incident.source.url).protocol, 'https:', incident.id);
		for (const category of incident.categories) assert.ok(category.trim(), incident.id);
		for (const concept of incident.relatedConcepts) {
			assert.ok(
				Object.hasOwn(apps, concept.appId),
				`${incident.id}: unregistered concept application`,
			);
		}
		if (incident.historical) {
			assert.ok(incident.historicalNote.default, incident.id);
			assert.ok(incident.translations.de.historicalNotice, incident.id);
			assert.ok(incident.translations.default.historicalNotice, incident.id);
			assert.ok(incident.publishedAt < publicationCutoff(now), incident.id);
		}
	}
});

test('five-year publication window uses a rolling UTC calendar cutoff', () => {
	assert.equal(publicationCutoff(now), '2021-12-21');
	assert.equal(publicationCutoff(new Date('2024-02-29T12:00:00Z')), '2019-02-28');
	assert.equal(isDefaultRecent({ publishedAt: '2021-12-21', historical: false }, now), true);
	assert.equal(isDefaultRecent({ publishedAt: '2021-12-20', historical: false }, now), false);
	assert.equal(isDefaultRecent({ publishedAt: '2024-01-01', historical: true }, now), false);
	assert.throws(() => publicationCutoff(now, 0), TypeError);
});

test('archive sorts by publication date and keeps older exceptions out of the default chronology', () => {
	const sorted = sortByPublicationDate(incidents);
	assert.equal(sorted[0].id, 'woolworths-customer-database-2026');
	assert.deepEqual(
		sorted.map(({ publishedAt }) => publishedAt),
		sorted
			.map(({ publishedAt }) => publishedAt)
			.toSorted()
			.reverse(),
	);
	const recent = filterIncidents(archiveRecords, {}, now);
	assert.equal(recent.length, 10);
	assert.ok(recent.every((incident) => isDefaultRecent(incident, now)));
	assert.equal(filterIncidents(archiveRecords, { year: '2017' }, now).length, 0);
	assert.equal(
		filterIncidents(archiveRecords, { year: '2017', includeHistorical: true }, now).length,
		2,
	);

	const oldNonException = {
		...archiveRecords[0],
		id: 'old-non-exception',
		publishedAt: '2020-01-01',
		historical: false,
	};
	assert.equal(filterIncidents([oldNonException], {}, now).length, 0);
	assert.equal(filterIncidents([oldNonException], { includeHistorical: true }, now).length, 1);
});

test('search and selected filters compose with AND semantics and reset restores recent results', () => {
	const filtered = filterIncidents(
		archiveRecords,
		{
			query: 'CHANGED-files',
			year: '2025',
			from: '2025-03-15',
			to: '2025-03-15',
			category: 'supply-chain',
			attackType: 'malicious-action',
			industry: 'technology',
			technology: 'GitHub Actions',
			publisher: 'GitHub Advisory Database',
		},
		now,
	);
	assert.deepEqual(
		filtered.map(({ id }) => id),
		['tj-actions-supply-chain-2025'],
	);
	assert.equal(filterIncidents(archiveRecords, {}, now).length, 10);
});

test('all catalog entries have aligned English and German article routes', async () => {
	const app = await inventory('incident-archive');
	assert.equal(app.pages.length, 30);
	for (const incident of incidents) {
		for (const locale of ['default', 'de']) {
			const page = app.pages.find(
				({ slug, locale: pageLocale }) =>
					slug === `incidents/${incident.slug}` && pageLocale === locale,
			);
			assert.ok(page, `Missing ${locale}/${incident.slug}`);
			assert.ok(
				readFileSync(page.path, 'utf8').includes(`incident-article id="${incident.id}"`),
				`${locale}/${incident.slug} must render its catalog entry`,
			);
		}
	}
});
