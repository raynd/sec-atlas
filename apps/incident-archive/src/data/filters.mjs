import { isHistorical } from './dates.mjs';

function normalize(value = '') {
	return value.normalize('NFKC').toLowerCase();
}

export function filterIncidents(records, filters = {}, now = new Date()) {
	const query = normalize(filters.query?.trim());
	return records.filter((record) => {
		const publishedAt = record.publishedAt;
		return (
			(!query || normalize(record.searchable).includes(query)) &&
			(!filters.year || publishedAt.startsWith(filters.year)) &&
			(!filters.from || publishedAt >= filters.from) &&
			(!filters.to || publishedAt <= filters.to) &&
			(!filters.category || record.categories.includes(filters.category)) &&
			(!filters.attackType || record.attackTypes.includes(filters.attackType)) &&
			(!filters.industry || record.industries.includes(filters.industry)) &&
			(!filters.technology || record.technologies.includes(filters.technology)) &&
			(!filters.publisher || record.publisher === filters.publisher) &&
			(filters.includeHistorical || !isHistorical(record, now))
		);
	});
}
