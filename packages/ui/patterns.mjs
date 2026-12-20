/**
 * @param {import('@astrojs/starlight/types').StarlightIcon} icon
 * @param {'neutral'|'info'|'success'|'warning'|'danger'} tone
 * @param {string} en
 * @param {string} de
 */
function pattern(icon, tone, en, de) {
	return { icon, tone, labels: { default: en, de } };
}

// Markdoc 2.1 generates import identifiers by replacing only the first hyphen.
export const patterns = {
	'info-box': pattern('information', 'info', 'Information', 'Information'),
	'tip-box': pattern('star', 'success', 'Tip', 'Tipp'),
	'warning-box': pattern('warning', 'warning', 'Warning', 'Warnung'),
	'danger-box': pattern('error', 'danger', 'Danger', 'Gefahr'),
	'success-box': pattern('approve-check-circle', 'success', 'Success', 'Erfolg'),
	'note-box': pattern('notes', 'neutral', 'Note', 'Hinweis'),
	'key-takeaway': pattern('star', 'info', 'Key takeaway', 'Kernaussage'),
	'definition-card': pattern('open-book', 'neutral', 'Definition', 'Definition'),
	'terminology-card': pattern('translate', 'neutral', 'Terminology', 'Begriffe'),
	'best-practice': pattern('approve-check', 'success', 'Best practice', 'Bewährte Praxis'),
	'checklist-card': pattern('list-format', 'neutral', 'Checklist', 'Checkliste'),
	'example-card': pattern('puzzle', 'neutral', 'Example', 'Beispiel'),
	'further-reading': pattern('open-book', 'neutral', 'Further reading', 'Weiterlesen'),
	'security-alert': pattern('warning', 'warning', 'Security alert', 'Sicherheitshinweis'),
	'vulnerability-card': pattern('error', 'danger', 'Vulnerability', 'Schwachstelle'),
	'risk-summary': pattern('analytics', 'warning', 'Risk summary', 'Risikoübersicht'),
	'mitigation-card': pattern('approve-check-circle', 'info', 'Mitigation', 'Gegenmaßnahme'),
	'incident-reference': pattern('document', 'neutral', 'Incident reference', 'Vorfallsübersicht'),
};

export const evidence = {
	fact: { default: 'Verified fact', de: 'Bestätigte Tatsache' },
	allegation: { default: 'Allegation', de: 'Behauptung' },
	assessment: { default: 'Attribution assessment', de: 'Einschätzung zur Urheberschaft' },
	question: { default: 'Open question', de: 'Offene Frage' },
};
