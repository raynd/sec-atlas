const dateLocales = { default: 'en-GB', de: 'de-DE' };

function utcDate(value) {
	const [year, month, day] = value.split('-').map(Number);
	return new Date(Date.UTC(year, month - 1, day));
}

export function formatDate(value, locale) {
	return new Intl.DateTimeFormat(dateLocales[locale], {
		day: 'numeric',
		month: 'long',
		timeZone: 'UTC',
		year: 'numeric',
	}).format(utcDate(value));
}

export function formatMonth(value, locale) {
	return new Intl.DateTimeFormat(dateLocales[locale], {
		month: 'long',
		timeZone: 'UTC',
		year: 'numeric',
	}).format(utcDate(`${value}-15`));
}

export function publicationCutoff(now = new Date(), years = 5) {
	if (
		!(now instanceof Date) ||
		Number.isNaN(now.valueOf()) ||
		!Number.isInteger(years) ||
		years < 1
	) {
		throw new TypeError('Expected a valid current date and a positive integer year window');
	}
	const year = now.getUTCFullYear() - years;
	const month = now.getUTCMonth();
	const day = Math.min(now.getUTCDate(), new Date(Date.UTC(year, month + 1, 0)).getUTCDate());
	return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function isDefaultRecent(record, now = new Date()) {
	return !record.historical && record.publishedAt >= publicationCutoff(now);
}

export function isHistorical(record, now = new Date()) {
	return record.historical || record.publishedAt < publicationCutoff(now);
}

export function sortByPublicationDate(records) {
	return records.toSorted(
		(a, b) => b.publishedAt.localeCompare(a.publishedAt) || a.id.localeCompare(b.id),
	);
}
