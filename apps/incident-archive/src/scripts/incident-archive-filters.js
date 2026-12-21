import { filterIncidents } from '../data/filters.mjs';

for (const archive of document.querySelectorAll('[data-incident-archive]')) {
	const form = archive.querySelector('[data-filter-form]');
	const cards = [...archive.querySelectorAll('[data-incident-card]')];
	const status = archive.querySelector('[data-result-count]');
	const emptyState = archive.querySelector('[data-empty-state]');
	const historicalIndex = archive.querySelector('[data-historical-index]');
	const groups = [...archive.querySelectorAll('[data-results-group]')];

	if (!form || !cards.length || !status || !emptyState || !historicalIndex) continue;

	const filters = Object.fromEntries(
		[...form.querySelectorAll('[data-filter]')].map((control) => [control.dataset.filter, control]),
	);
	const records = cards.map((element) => ({
		element,
		publishedAt: element.dataset.published,
		historical: element.dataset.editorialHistorical === 'true',
		categories: element.dataset.category.split(' '),
		attackTypes: element.dataset.attackType.split(' '),
		industries: element.dataset.industry.split(' '),
		technologies: JSON.parse(element.dataset.technology),
		publisher: element.dataset.publisher,
		searchable: element.dataset.search,
	}));

	function updateResults() {
		const visibleRecords = new Set(
			filterIncidents(records, {
				query: filters.query.value,
				year: filters.year.value,
				from: filters.from.value,
				to: filters.to.value,
				category: filters.category.value,
				attackType: filters.attackType.value,
				industry: filters.industry.value,
				technology: filters.technology.value,
				publisher: filters.publisher.value,
				includeHistorical: filters.historical.checked,
			}),
		);
		const count = visibleRecords.size;
		for (const record of records) record.element.hidden = !visibleRecords.has(record);

		for (const group of groups) {
			group.hidden = !group.querySelector('[data-incident-card]:not([hidden])');
		}
		historicalIndex.hidden = filters.historical.checked;
		emptyState.hidden = count > 0;
		status.textContent =
			count === 1
				? status.dataset.resultOne
				: status.dataset.resultMany.replace('{count}', String(count));
	}

	form.addEventListener('submit', (event) => {
		event.preventDefault();
		updateResults();
	});
	form.addEventListener('input', updateResults);
	form.addEventListener('change', updateResults);
	form.addEventListener('reset', () => requestAnimationFrame(updateResults));
	updateResults();
}
