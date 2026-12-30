/**
 * @param {string} icon Material Symbols ligature name (see components/Icon.astro)
 * @param {'neutral'|'info'|'success'|'warning'|'danger'} tone
 * @param {string} en
 * @param {string} de
 */
function pattern(icon, tone, en, de) {
	return { icon, tone, labels: { en, de } };
}

// Markdoc 2.1 generates import identifiers by replacing only the first hyphen.
export const patterns = {
	'info-box': pattern('info', 'info', 'Information', 'Information'),
	'tip-box': pattern('star', 'success', 'Tip', 'Tipp'),
	'warning-box': pattern('warning', 'warning', 'Warning', 'Warnung'),
	'danger-box': pattern('error', 'danger', 'Danger', 'Gefahr'),
	'success-box': pattern('check_circle', 'success', 'Success', 'Erfolg'),
	'note-box': pattern('sticky_note_2', 'neutral', 'Note', 'Hinweis'),
	'key-takeaway': pattern('star', 'info', 'Key takeaway', 'Kernaussage'),
	'definition-card': pattern('menu_book', 'neutral', 'Definition', 'Definition'),
	'terminology-card': pattern('translate', 'neutral', 'Terminology', 'Begriffe'),
	'best-practice': pattern('task_alt', 'success', 'Best practice', 'Bewährte Praxis'),
	'checklist-card': pattern('list', 'neutral', 'Checklist', 'Checkliste'),
	'example-card': pattern('extension', 'neutral', 'Example', 'Beispiel'),
	'further-reading': pattern('menu_book', 'neutral', 'Further reading', 'Weiterlesen'),
	'security-alert': pattern('warning', 'warning', 'Security alert', 'Sicherheitshinweis'),
	'vulnerability-card': pattern('error', 'danger', 'Vulnerability', 'Schwachstelle'),
	'risk-summary': pattern('analytics', 'warning', 'Risk summary', 'Risikoübersicht'),
	'mitigation-card': pattern('check_circle', 'info', 'Mitigation', 'Gegenmaßnahme'),
	'incident-reference': pattern(
		'description',
		'neutral',
		'Incident reference',
		'Vorfallsübersicht',
	),
};

export const evidence = {
	fact: { en: 'Verified fact', de: 'Bestätigte Tatsache' },
	allegation: { en: 'Allegation', de: 'Behauptung' },
	assessment: { en: 'Attribution assessment', de: 'Einschätzung zur Urheberschaft' },
	question: { en: 'Open question', de: 'Offene Frage' },
};
