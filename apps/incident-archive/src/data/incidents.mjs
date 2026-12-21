import { attackTypes, categories, environments, industries } from './taxonomy.mjs';

export {
	isDefaultRecent,
	isHistorical,
	publicationCutoff,
	sortByPublicationDate,
} from './dates.mjs';

/** @typedef {import('./types').Incident} Incident */
const locales = ['default', 'de'];
const isoDate = /^\d{4}-\d{2}-\d{2}$/;
const attributionStates = [
	'company-attributed',
	'government-attributed',
	'reported',
	'disputed',
	'unknown',
];
const vectorStates = [
	'confirmed',
	'reported',
	'disputed',
	'not-disclosed',
	'not-applicable',
	'unknown',
];
const vulnerabilityStates = ['identified', 'none-identified', 'not-disclosed', 'not-applicable'];
const findingKinds = ['reported', 'editorial'];

const source = (publisher, title, url, publishedAt, updatedAt) => ({
	publisher,
	title,
	url,
	publishedAt,
	...(updatedAt ? { updatedAt } : {}),
});

const reference = (publisher, title, url, publishedAt) => ({
	publisher,
	title,
	url,
	...(publishedAt ? { publishedAt } : {}),
});

const concept = (slug, en, de, appId = 'cybersecurity') => ({
	slug,
	appId,
	labels: { default: en, de },
});
const text = (en, de) => ({ default: en, de });

/** @type {Incident[]} */
export const incidents = [
	{
		id: 'moveit-transfer-2023',
		slug: 'moveit-transfer-2023',
		featured: true,
		historical: false,
		historicalNote: null,
		publishedAt: '2023-06-07',
		incidentPeriod: { status: 'known', start: '2023-05-27', end: null },
		source: source(
			'CISA and FBI',
			'#StopRansomware: CL0P Ransomware Gang Exploits CVE-2023-34362 MOVEit Vulnerability',
			'https://www.cisa.gov/news-events/cybersecurity-advisories/aa23-158a',
			'2023-06-07',
			'2023-06-16',
		),
		references: [
			reference(
				'CISA',
				'Known Exploited Vulnerabilities Catalog: CVE-2023-34362',
				'https://www.cisa.gov/known-exploited-vulnerabilities-catalog',
			),
		],
		organizations: ['Progress Software', 'MOVEit Transfer customers'],
		region: text('International', 'International'),
		categories: ['supply-chain', 'data-breach', 'zero-day', 'vulnerability-exploitation'],
		attackTypes: ['mass-exploitation', 'data-exfiltration'],
		environments: ['enterprise-it', 'web-applications'],
		industries: ['cross-industry', 'technology'],
		technologies: ['MOVEit Transfer', 'Managed file transfer', 'SQL injection'],
		vulnerabilities: { status: 'identified', ids: ['CVE-2023-34362'] },
		actor: {
			status: 'government-attributed',
			name: text('CL0P (also identified as TA505)', 'CL0P (auch als TA505 bezeichnet)'),
			note: text(
				'CISA and the FBI attribute the campaign to CL0P/TA505 in their joint advisory.',
				'CISA und FBI ordnen die Kampagne in ihrem gemeinsamen Hinweis CL0P/TA505 zu.',
			),
		},
		attackVector: {
			status: 'confirmed',
			text: text(
				'The advisory describes exploitation of an unauthenticated SQL injection flaw in internet-facing MOVEit Transfer servers.',
				'Der Hinweis beschreibt die Ausnutzung einer nicht authentifizierten SQL-Injection-Schwachstelle in internetseitig erreichbaren MOVEit-Transfer-Servern.',
			),
		},
		facts: {
			summary: text(
				'CL0P exploited a MOVEit Transfer zero-day to access exposed file-transfer systems and steal data from underlying databases.',
				'CL0P nutzte eine Zero-Day-Schwachstelle in MOVEit Transfer aus, um auf exponierte Dateiübertragungssysteme zuzugreifen und Daten aus den zugrunde liegenden Datenbanken zu stehlen.',
			),
			impact: text(
				'Organizations using affected MOVEit systems faced data theft and downstream disclosure. The advisory does not provide a complete victim count.',
				'Organisationen mit betroffenen MOVEit-Systemen waren Datendiebstahl und späteren Offenlegungen ausgesetzt. Der Hinweis nennt keine vollständige Zahl der Betroffenen.',
			),
			response: text(
				'CISA and the FBI published mitigations and indicators; Progress issued fixes and guidance. Organizations were advised to investigate exposed systems and affected data.',
				'CISA und FBI veröffentlichten Gegenmaßnahmen und Indikatoren; Progress stellte Fehlerkorrekturen und Hinweise bereit. Organisationen sollten exponierte Systeme und betroffene Daten untersuchen.',
			),
			timeline: [
				{
					date: '2023-05-27',
					text: text(
						'CISA reports the start of observed exploitation.',
						'CISA zufolge beginnt die beobachtete Ausnutzung.',
					),
				},
				{
					date: '2023-06-07',
					text: text(
						'CISA and the FBI publish joint guidance.',
						'CISA und FBI veröffentlichen einen gemeinsamen Sicherheitshinweis.',
					),
				},
			],
		},
		controlFindings: [
			{
				kind: 'reported',
				text: text(
					'The attackers targeted internet-facing file-transfer servers before a patch was available; the advisory recommends prompt patching and inventory of exposed assets.',
					'Die Angreifer zielten auf internetseitig erreichbare Dateiübertragungsserver, bevor ein Patch verfügbar war. Der Hinweis empfiehlt zeitnahes Patchen und eine Bestandsaufnahme exponierter Assets.',
				),
			},
			{
				kind: 'editorial',
				text: text(
					'An externally reachable data-transfer service can expose many organizations at once. Reduce exposure, limit service credentials, and monitor unexpected data access.',
					'Ein extern erreichbarer Datentransferdienst kann gleichzeitig viele Organisationen betreffen. Begrenze die Exposition und Dienstberechtigungen und überwache unerwartete Datenzugriffe.',
				),
			},
		],
		analysis: text(
			'This was mass exploitation of a software vulnerability, not evidence that every affected organization had the same internal compromise.',
			'Dies war die massenhafte Ausnutzung einer Softwareschwachstelle und kein Beleg dafür, dass jede betroffene Organisation intern auf dieselbe Weise kompromittiert wurde.',
		),
		lessons: [
			text(
				'Treat internet-facing file-transfer services as high-value assets.',
				'Behandle internetseitig erreichbare Dateiübertragungsdienste als besonders schützenswerte Assets.',
			),
			text(
				'Prepare a process to identify affected records and notify downstream partners.',
				'Bereite ein Verfahren vor, um betroffene Datensätze zu erkennen und nachgelagerte Partner zu informieren.',
			),
		],
		defenses: [
			text(
				'Patch promptly, restrict administrative access, and review logs for unexpected database reads or exports.',
				'Spiele Patches zeitnah ein, beschränke administrative Zugriffe und prüfe Protokolle auf unerwartete Datenbankabfragen oder Exporte.',
			),
		],
		relatedConcepts: [
			concept(
				'devsecops/vulnerability-management',
				'Vulnerability management',
				'Schwachstellenmanagement',
			),
			concept(
				'devsecops/incident-response',
				'Incident response',
				'Reaktion auf Sicherheitsvorfälle',
			),
		],
		verification: { status: 'source-checked', checkedOn: '2026-12-21' },
		translations: {
			default: {
				title: 'MOVEit Transfer mass exploitation',
				summary:
					'A zero-day in an internet-facing file-transfer product enabled data theft across affected organizations.',
				historicalNotice: '',
			},
			de: {
				title: 'Massenhafte Ausnutzung von MOVEit Transfer',
				summary:
					'Eine Zero-Day-Schwachstelle in einem internetseitigen Dateiübertragungsprodukt ermöglichte Datendiebstahl bei betroffenen Organisationen.',
				historicalNotice: '',
			},
		},
	},
	{
		id: 'okta-support-system-2023',
		slug: 'okta-support-system-2023',
		featured: false,
		historical: false,
		historicalNote: null,
		publishedAt: '2023-11-03',
		incidentPeriod: { status: 'known', start: '2023-09-28', end: '2023-10-17' },
		source: source(
			'Okta Security',
			'Unauthorized Access to Okta’s Support Case Management System: Root Cause and Remediation',
			'https://sec.okta.com/articles/2023/11/unauthorized-access-oktas-support-case-management-system-root-cause/',
			'2023-11-03',
		),
		references: [],
		organizations: ['Okta', 'Customers whose support files were accessed'],
		region: text('International', 'International'),
		categories: ['data-breach', 'identity-access', 'cloud', 'network-intrusion'],
		attackTypes: ['credential-compromise', 'data-exfiltration'],
		environments: ['enterprise-it', 'cloud', 'identity-infrastructure'],
		industries: ['technology', 'cross-industry'],
		technologies: ['Okta Support Case Management System', 'HAR files', 'Session tokens'],
		vulnerabilities: { status: 'none-identified', ids: [] },
		actor: {
			status: 'unknown',
			name: null,
			note: text(
				'Okta did not publicly identify the threat actor in this report.',
				'Okta identifizierte den Angreifer in diesem Bericht nicht öffentlich.',
			),
		},
		attackVector: {
			status: 'reported',
			text: text(
				'Okta said a support-system service account had been saved in an employee’s personal Google account; the precise compromise of that personal account or device was described as the most likely exposure route.',
				'Okta zufolge waren Zugangsdaten eines Dienstkontos im persönlichen Google-Konto eines Mitarbeiters gespeichert. Eine Kompromittierung dieses Kontos oder Geräts wurde als wahrscheinlichster Offenlegungsweg bezeichnet.',
			),
		},
		facts: {
			summary: text(
				'An attacker accessed customer support files, including HAR files that contained session tokens. Okta said tokens were used to hijack five customers’ sessions.',
				'Ein Angreifer griff auf Supportdateien zu, darunter HAR-Dateien mit Sitzungstokens. Okta zufolge wurden Tokens verwendet, um Sitzungen von fünf Kunden zu übernehmen.',
			),
			impact: text(
				'Files associated with 134 customers were accessed. Okta reported that session tokens were used to hijack five customer sessions.',
				'Dateien mit Bezug zu 134 Kunden wurden aufgerufen. Okta berichtete, dass Sitzungstokens zur Übernahme von fünf Kundensitzungen verwendet wurden.',
			),
			response: text(
				'Okta disabled the service account, terminated its sessions, revoked embedded tokens, and expanded its investigation after receiving an indicator from a customer.',
				'Okta deaktivierte das Dienstkonto, beendete dessen Sitzungen, widerrief enthaltene Tokens und erweiterte die Untersuchung nach einem Hinweis eines Kunden.',
			),
			timeline: [
				{
					date: '2023-09-28',
					text: text(
						'Start of the access period identified by Okta.',
						'Beginn des von Okta ermittelten Zugriffszeitraums.',
					),
				},
				{
					date: '2023-10-13',
					text: text(
						'BeyondTrust shares a suspicious IP address with Okta.',
						'BeyondTrust teilt Okta eine verdächtige IP-Adresse mit.',
					),
				},
				{
					date: '2023-10-17',
					text: text(
						'Okta disables the service account and revokes session tokens.',
						'Okta deaktiviert das Dienstkonto und widerruft Sitzungstokens.',
					),
				},
			],
		},
		controlFindings: [
			{
				kind: 'reported',
				text: text(
					'Okta reported that the service-account credential was stored in a personal Google account and that support-system file access produced different log event types depending on the navigation path.',
					'Okta berichtete, dass die Zugangsdaten des Dienstkontos in einem persönlichen Google-Konto gespeichert waren und Dateizugriffe im Supportsystem je nach Navigationsweg unterschiedliche Protokollereignisse erzeugten.',
				),
			},
			{
				kind: 'editorial',
				text: text(
					'Support exports can contain reusable session material. Treat uploaded diagnostic files as sensitive and make their access and download events consistently observable.',
					'Supportexporte können wiederverwendbares Sitzungsmaterial enthalten. Behandle hochgeladene Diagnosedateien als sensibel und sorge dafür, dass Zugriffe und Downloads konsistent sichtbar sind.',
				),
			},
		],
		analysis: text(
			'The incident crossed a boundary between employee identity, a support platform, and customer sessions. Detection depended in part on an external customer report.',
			'Der Vorfall überschritt die Grenzen zwischen Mitarbeiteridentität, Supportplattform und Kundensitzungen. Die Erkennung hing teilweise von einem externen Kundenhinweis ab.',
		),
		lessons: [
			text(
				'Keep service credentials out of personal accounts and rotate them when exposure is suspected.',
				'Bewahre Dienstzugangsdaten nicht in persönlichen Konten auf und rotiere sie bei vermuteter Offenlegung.',
			),
			text(
				'Minimize and expire session tokens in support artifacts.',
				'Reduziere Sitzungstokens in Supportartefakten und lasse sie ablaufen.',
			),
		],
		defenses: [
			text(
				'Use managed credential storage, short-lived sessions, consistent audit events, and controls that redact secrets from support files.',
				'Nutze verwaltete Anmeldedatenspeicher, kurzlebige Sitzungen, konsistente Audit-Ereignisse und Maßnahmen, die Geheimnisse aus Supportdateien entfernen.',
			),
		],
		relatedConcepts: [
			concept(
				'backend/authentication-sessions',
				'Authentication and sessions',
				'Authentifizierung und Sitzungen',
			),
			concept(
				'devsecops/incident-response',
				'Incident response',
				'Reaktion auf Sicherheitsvorfälle',
			),
		],
		verification: { status: 'source-checked', checkedOn: '2026-12-21' },
		translations: {
			default: {
				title: 'Okta support system compromise',
				summary:
					'Support files containing session tokens were accessed, and some customer sessions were subsequently hijacked.',
				historicalNotice: '',
			},
			de: {
				title: 'Kompromittierung des Okta-Supportsystems',
				summary:
					'Supportdateien mit Sitzungstokens wurden aufgerufen; anschließend wurden einige Kundensitzungen übernommen.',
				historicalNotice: '',
			},
		},
	},
	{
		id: 'mgm-resorts-2023',
		slug: 'mgm-resorts-2023',
		featured: false,
		historical: false,
		historicalNote: null,
		publishedAt: '2023-09-13',
		lastUpdatedAt: '2023-10-05',
		incidentPeriod: { status: 'known', start: '2023-09-12', end: null },
		source: source(
			'MGM Resorts International via SEC',
			'Form 8-K: Cybersecurity incident',
			'https://www.sec.gov/Archives/edgar/data/789570/000119312523233855/d502352d8k.htm',
			'2023-09-13',
			'2023-10-05',
		),
		references: [
			reference(
				'MGM Resorts International via SEC',
				'Form 8-K: Updated impact and customer information',
				'https://www.sec.gov/Archives/edgar/data/789570/000119312523251667/d461062d8k.htm',
				'2023-10-05',
			),
		],
		organizations: ['MGM Resorts International'],
		region: text('United States', 'Vereinigte Staaten'),
		categories: ['network-intrusion', 'data-breach'],
		attackTypes: ['unknown-vector'],
		environments: ['enterprise-it', 'web-applications'],
		industries: ['hospitality'],
		technologies: ['MGM guest-facing systems', 'Hotel and casino operations'],
		vulnerabilities: { status: 'not-disclosed', ids: [] },
		actor: {
			status: 'unknown',
			name: null,
			note: text(
				'MGM’s SEC filings describe criminal actors but do not identify them.',
				'MGM beschreibt in den SEC-Unterlagen kriminelle Akteure, identifiziert sie aber nicht.',
			),
		},
		attackVector: {
			status: 'not-disclosed',
			text: text(
				'The company’s public filings do not specify the initial access method.',
				'Die öffentlichen Unternehmensmeldungen nennen den anfänglichen Zugangsweg nicht.',
			),
		},
		facts: {
			summary: text(
				'MGM shut down some systems after identifying a cybersecurity issue; the response disrupted guest-facing services and operations at some properties.',
				'MGM fuhr nach Feststellung eines Cybersicherheitsvorfalls einige Systeme herunter. Die Reaktion störte Gästedienste und den Betrieb einzelner Standorte.',
			),
			impact: text(
				'MGM later estimated an approximately $100 million negative impact to adjusted property EBITDAR for September operations. Its filing also disclosed that customer information was obtained for some people who had transacted before March 2019.',
				'MGM schätzte später die negative Auswirkung auf das bereinigte Property-EBITDAR im September auf etwa 100 Millionen US-Dollar. Das Unternehmen teilte außerdem mit, dass Daten einiger Kunden betroffen waren, die vor März 2019 dort eingekauft hatten.',
			),
			response: text(
				'MGM isolated some systems, engaged external cybersecurity experts, notified law enforcement, and reported that operations and most guest-facing systems had returned to normal.',
				'MGM trennte einige Systeme, beauftragte externe Cybersicherheitsexperten, informierte Strafverfolgungsbehörden und meldete, dass der Betrieb und die meisten Gästesysteme wieder normal liefen.',
			),
			timeline: [
				{
					date: '2023-09-12',
					text: text(
						'MGM identifies a cybersecurity issue and begins containment.',
						'MGM stellt einen Cybersicherheitsvorfall fest und beginnt mit der Eindämmung.',
					),
				},
				{
					date: '2023-09-13',
					text: text(
						'MGM files an initial report with the SEC.',
						'MGM reicht einen ersten Bericht bei der SEC ein.',
					),
				},
				{
					date: '2023-10-05',
					text: text(
						'MGM updates the SEC on financial and customer-data impacts.',
						'MGM aktualisiert die SEC zu finanziellen Auswirkungen und Kundendaten.',
					),
				},
			],
		},
		controlFindings: [
			{
				kind: 'reported',
				text: text(
					'The SEC filings do not publish a confirmed technical root cause or the initial access method.',
					'Die SEC-Unterlagen veröffentlichen weder eine bestätigte technische Ursache noch den anfänglichen Zugangsweg.',
				),
			},
			{
				kind: 'editorial',
				text: text(
					'The public record supports learning from response and service-continuity decisions, but not assigning an unverified technical failure to MGM.',
					'Die öffentlichen Informationen ermöglichen Lehren aus Reaktion und Betriebskontinuität, belegen aber keinen unbestätigten technischen Fehler bei MGM.',
				),
			},
		],
		analysis: text(
			'This case illustrates how a systems shutdown can reduce ongoing risk while creating immediate availability consequences for customers and staff.',
			'Der Fall zeigt, wie das Herunterfahren von Systemen ein laufendes Risiko begrenzen und zugleich unmittelbare Verfügbarkeitsfolgen für Kunden und Beschäftigte auslösen kann.',
		),
		lessons: [
			text(
				'Plan recovery for customer-facing services and physical operations together.',
				'Plane die Wiederherstellung von Gästesystemen und dem physischen Betrieb gemeinsam.',
			),
			text(
				'Treat personal information retained for former customers as part of the incident-response scope.',
				'Beziehe personenbezogene Daten ehemaliger Kunden in den Umfang der Vorfallreaktion ein.',
			),
		],
		defenses: [
			text(
				'Maintain tested continuity plans, clear escalation paths, and an inventory of sensitive data and its retention period.',
				'Pflege getestete Kontinuitätspläne, klare Eskalationswege sowie ein Verzeichnis sensibler Daten und ihrer Aufbewahrungsdauer.',
			),
		],
		relatedConcepts: [
			concept(
				'devsecops/incident-response',
				'Incident response',
				'Reaktion auf Sicherheitsvorfälle',
			),
			concept('technical-security/overview', 'Technical security', 'Technische Sicherheit'),
		],
		verification: { status: 'source-checked', checkedOn: '2026-12-21' },
		translations: {
			default: {
				title: 'MGM Resorts cyber incident',
				summary:
					'A system shutdown disrupted guest services; later filings described customer-data exposure and an estimated financial impact.',
				historicalNotice: '',
			},
			de: {
				title: 'Cybersicherheitsvorfall bei MGM Resorts',
				summary:
					'Ein Systemausfall störte Gästedienste; spätere Meldungen beschrieben offengelegte Kundendaten und geschätzte finanzielle Auswirkungen.',
				historicalNotice: '',
			},
		},
	},
	{
		id: 'microsoft-midnight-blizzard-2024',
		slug: 'microsoft-midnight-blizzard-2024',
		featured: true,
		historical: false,
		historicalNote: null,
		publishedAt: '2024-01-19',
		incidentPeriod: { status: 'known', start: '2023-11-01', end: '2024-01-12' },
		source: source(
			'Microsoft MSRC',
			'Microsoft Actions Following Attack by Nation State Actor Midnight Blizzard',
			'https://www.microsoft.com/en-us/msrc/blog/2024/01/microsoft-actions-following-attack-by-nation-state-actor-midnight-blizzard',
			'2024-01-19',
		),
		references: [
			reference(
				'Microsoft Security',
				'Midnight Blizzard: Guidance for responders on nation-state attack',
				'https://www.microsoft.com/en-us/security/blog/2024/01/25/midnight-blizzard-guidance-for-responders-on-nation-state-attack/',
				'2024-01-25',
			),
		],
		organizations: ['Microsoft'],
		region: text(
			'United States; corporate email systems',
			'Vereinigte Staaten; Unternehmens-E-Mail-Systeme',
		),
		categories: ['network-intrusion', 'identity-access', 'espionage', 'data-breach'],
		attackTypes: ['credential-compromise', 'espionage-intrusion'],
		environments: ['enterprise-it', 'cloud', 'identity-infrastructure'],
		industries: ['technology'],
		technologies: ['Microsoft corporate email', 'Legacy test tenant', 'OAuth applications'],
		vulnerabilities: { status: 'none-identified', ids: [] },
		actor: {
			status: 'company-attributed',
			name: text('Midnight Blizzard (Nobelium)', 'Midnight Blizzard (Nobelium)'),
			note: text(
				'Microsoft attributed the activity to a Russian state-sponsored actor.',
				'Microsoft schrieb die Aktivität einem russischen staatlich unterstützten Akteur zu.',
			),
		},
		attackVector: {
			status: 'confirmed',
			text: text(
				'Microsoft said password spraying compromised an account in a legacy non-production test tenant; the account lacked multifactor authentication.',
				'Microsoft zufolge kompromittierte Password Spraying ein Konto in einem alten Nicht-Produktions-Testmandanten; für das Konto war keine Mehr-Faktor-Authentifizierung aktiviert.',
			),
		},
		facts: {
			summary: text(
				'Midnight Blizzard used a password-sprayed test account to access a small number of Microsoft corporate email accounts and exfiltrate messages and attachments.',
				'Midnight Blizzard nutzte ein per Password Spraying kompromittiertes Testkonto, um auf wenige Microsoft-Unternehmenspostfächer zuzugreifen und Nachrichten sowie Anhänge zu kopieren.',
			),
			impact: text(
				'Microsoft said the actor accessed a small percentage of corporate email accounts, including some senior leaders and security, legal, and other staff. The initial disclosure reported no access to customer environments.',
				'Microsoft zufolge griff der Akteur auf einen kleinen Teil der Unternehmenspostfächer zu, darunter Konten von Führungskräften sowie Beschäftigten aus Sicherheit, Recht und anderen Bereichen. Die erste Meldung berichtete keinen Zugriff auf Kundenumgebungen.',
			),
			response: text(
				'Microsoft disrupted the activity, blocked further access, investigated affected mailboxes, and said it was applying its security standards to legacy internal systems.',
				'Microsoft unterbrach die Aktivität, blockierte weiteren Zugriff, untersuchte betroffene Postfächer und erklärte, Sicherheitsstandards auf alte interne Systeme anzuwenden.',
			),
			timeline: [
				{
					date: '2023-11-01',
					text: text(
						'Approximate start of the password-spray activity, according to Microsoft.',
						'Laut Microsoft ungefährer Beginn der Password-Spraying-Aktivität.',
					),
				},
				{
					date: '2024-01-12',
					text: text('Microsoft detects the intrusion.', 'Microsoft erkennt den Einbruch.'),
				},
				{
					date: '2024-01-19',
					text: text(
						'Microsoft publicly discloses the incident.',
						'Microsoft macht den Vorfall öffentlich.',
					),
				},
			],
		},
		controlFindings: [
			{
				kind: 'reported',
				text: text(
					'Microsoft reported a legacy test account without MFA and a legacy OAuth application with elevated access into the corporate environment.',
					'Microsoft berichtete von einem alten Testkonto ohne MFA und einer alten OAuth-Anwendung mit erweiterten Rechten in der Unternehmensumgebung.',
				),
			},
			{
				kind: 'editorial',
				text: text(
					'Non-production accounts and long-lived application permissions can become a path into production if ownership, authentication, and privilege reviews are incomplete.',
					'Nicht-Produktionskonten und langfristige Anwendungsberechtigungen können einen Weg in die Produktion eröffnen, wenn Zuständigkeiten, Authentifizierung und Rechteprüfungen unvollständig sind.',
				),
			},
		],
		analysis: text(
			'The disclosed path combined a weakly protected test account with inherited application permissions. The event was not attributed to a Microsoft product vulnerability.',
			'Der offengelegte Weg verband ein unzureichend geschütztes Testkonto mit geerbten Anwendungsrechten. Der Vorfall wurde keiner Schwachstelle in einem Microsoft-Produkt zugeschrieben.',
		),
		lessons: [
			text(
				'Apply strong authentication to test and legacy accounts, not only production identities.',
				'Sichere auch Test- und Alt-Konten stark ab, nicht nur Produktividentitäten.',
			),
			text(
				'Inventory OAuth applications and remove permissions that are no longer required.',
				'Inventarisiere OAuth-Anwendungen und entferne nicht mehr benötigte Berechtigungen.',
			),
		],
		defenses: [
			text(
				'Use phishing-resistant MFA where practical, monitor password-spray patterns, and regularly review non-human identities and delegated application access.',
				'Nutze nach Möglichkeit phishing-resistente MFA, überwache Password-Spraying-Muster und prüfe nicht-menschliche Identitäten sowie delegierte Anwendungszugriffe regelmäßig.',
			),
		],
		relatedConcepts: [
			concept(
				'backend/authentication-sessions',
				'Authentication and sessions',
				'Authentifizierung und Sitzungen',
			),
			concept(
				'devsecops/incident-response',
				'Incident response',
				'Reaktion auf Sicherheitsvorfälle',
			),
		],
		verification: { status: 'source-checked', checkedOn: '2026-12-21' },
		translations: {
			default: {
				title: 'Microsoft corporate email compromise by Midnight Blizzard',
				summary:
					'A password-sprayed legacy test account and excessive application access enabled email access.',
				historicalNotice: '',
			},
			de: {
				title: 'Kompromittierung von Microsoft-Unternehmens-E-Mails durch Midnight Blizzard',
				summary:
					'Ein per Password Spraying kompromittiertes altes Testkonto und übermäßige Anwendungsrechte ermöglichten den Zugriff auf E-Mails.',
				historicalNotice: '',
			},
		},
	},
	{
		id: 'change-healthcare-2024',
		slug: 'change-healthcare-2024',
		featured: true,
		historical: false,
		historicalNote: null,
		publishedAt: '2024-02-21',
		lastUpdatedAt: '2025-07-31',
		incidentPeriod: { status: 'known', start: '2024-02-12', end: '2024-02-21' },
		source: source(
			'UnitedHealth Group via SEC',
			'Form 8-K: Change Healthcare cybersecurity incident',
			'https://www.sec.gov/Archives/edgar/data/731766/000073176624000045/unh-20240221.htm',
			'2024-02-21',
			'2025-07-31',
		),
		references: [
			reference(
				'United States Senate Committee on Finance',
				'Testimony of Andrew Witty on the Change Healthcare cyberattack',
				'https://www.finance.senate.gov/wp-content/uploads/media/doc/0501_witty_testimony.pdf',
				'2024-05-01',
			),
			reference(
				'U.S. Department of Health and Human Services',
				'Change Healthcare Cybersecurity Incident Frequently Asked Questions',
				'https://www.hhs.gov/hipaa/for-professionals/special-topics/change-healthcare-cybersecurity-incident-frequently-asked-questions/index.html',
			),
		],
		organizations: ['Change Healthcare', 'UnitedHealth Group'],
		region: text('United States', 'Vereinigte Staaten'),
		categories: ['ransomware', 'data-breach', 'identity-access'],
		attackTypes: ['credential-compromise', 'ransomware-deployment', 'data-exfiltration'],
		environments: ['enterprise-it', 'healthcare', 'identity-infrastructure'],
		industries: ['healthcare'],
		technologies: ['Change Healthcare', 'Citrix remote access portal', 'Healthcare claims systems'],
		vulnerabilities: { status: 'none-identified', ids: [] },
		actor: {
			status: 'reported',
			name: text(
				'ALPHV/BlackCat (self-identified, according to UHG testimony)',
				'ALPHV/BlackCat (laut UHG-Aussage selbst zugeordnet)',
			),
			note: text(
				'UHG’s CEO told the U.S. Senate that a cybercriminal calling themselves ALPHV/BlackCat deployed the ransomware.',
				'Der CEO von UHG erklärte vor dem US-Senat, dass ein Cyberkrimineller, der sich ALPHV/BlackCat nannte, die Ransomware eingesetzt habe.',
			),
		},
		attackVector: {
			status: 'confirmed',
			text: text(
				'UHG testimony says compromised credentials were used to access a Citrix remote-access portal that did not have multifactor authentication.',
				'Laut UHG-Aussage wurden kompromittierte Zugangsdaten für den Zugriff auf ein Citrix-Remotezugangsportal ohne Mehr-Faktor-Authentifizierung verwendet.',
			),
		},
		facts: {
			summary: text(
				'Attackers accessed Change Healthcare systems, exfiltrated data, and deployed ransomware, interrupting healthcare claims and payment services.',
				'Angreifer griffen auf Systeme von Change Healthcare zu, exfiltrierten Daten und setzten Ransomware ein. Dadurch wurden Abrechnungs- und Zahlungsdienste im Gesundheitswesen unterbrochen.',
			),
			impact: text(
				'HHS reported that Change Healthcare notified it on July 31, 2025, that approximately 192.7 million individuals were affected. Disruptions also affected providers, pharmacies, claims processing, and payments.',
				'HHS zufolge teilte Change Healthcare am 31. Juli 2025 mit, dass etwa 192,7 Millionen Personen betroffen waren. Die Störungen beeinträchtigten außerdem Leistungserbringer, Apotheken, Abrechnungen und Zahlungen.',
			),
			response: text(
				'UnitedHealth isolated affected systems, worked with law enforcement and external responders, and described financial assistance and restoration efforts for providers.',
				'UnitedHealth isolierte betroffene Systeme, arbeitete mit Strafverfolgungsbehörden und externen Einsatzteams zusammen und beschrieb finanzielle Unterstützung sowie Wiederherstellungsmaßnahmen für Leistungserbringer.',
			),
			timeline: [
				{
					date: '2024-02-12',
					text: text(
						'Compromised credentials are used to access a remote-access portal, according to UHG testimony.',
						'Laut UHG-Aussage werden kompromittierte Zugangsdaten für den Zugriff auf ein Remotezugangsportal verwendet.',
					),
				},
				{
					date: '2024-02-21',
					text: text(
						'Ransomware is deployed; UnitedHealth identifies the threat and isolates systems.',
						'Ransomware wird eingesetzt; UnitedHealth erkennt die Bedrohung und isoliert Systeme.',
					),
				},
				{
					date: '2025-07-31',
					text: text(
						'Change Healthcare reports approximately 192.7 million affected individuals to HHS.',
						'Change Healthcare meldet HHS etwa 192,7 Millionen betroffene Personen.',
					),
				},
			],
		},
		controlFindings: [
			{
				kind: 'reported',
				text: text(
					'UHG testimony states that the remote-access portal did not have MFA when compromised credentials were used.',
					'Laut UHG-Aussage war für das Remotezugangsportal keine MFA aktiviert, als kompromittierte Zugangsdaten verwendet wurden.',
				),
			},
			{
				kind: 'editorial',
				text: text(
					'A single business associate can be a concentration point for essential services. Identity controls and tested continuity alternatives matter beyond the breached organization.',
					'Ein einzelner Geschäftspartner kann ein Konzentrationspunkt für essenzielle Dienste sein. Identitätskontrollen und erprobte Ausweichverfahren sind auch außerhalb der betroffenen Organisation wichtig.',
				),
			},
		],
		analysis: text(
			'The scale of disruption reflected Change Healthcare’s role in shared healthcare transactions. The reported initial access weakness is specific to the remote-access portal described in testimony.',
			'Das Ausmaß der Störung spiegelte die Rolle von Change Healthcare bei gemeinsamen Transaktionen des Gesundheitswesens wider. Die berichtete Schwachstelle beim Erstzugriff betrifft konkret das in der Aussage beschriebene Remotezugangsportal.',
		),
		lessons: [
			text(
				'Protect every remote-access path with strong authentication and monitor for anomalous use.',
				'Schütze jeden Fernzugriffsweg mit starker Authentifizierung und überwache ungewöhnliche Nutzung.',
			),
			text(
				'Map dependencies on clearinghouses and rehearse safe manual or alternate processing.',
				'Erfasse Abhängigkeiten von Abrechnungsstellen und übe sichere manuelle oder alternative Abläufe.',
			),
		],
		defenses: [
			text(
				'Require MFA, segment critical services, maintain offline recovery capabilities, and coordinate incident communications across providers and partners.',
				'Verlange MFA, segmentiere kritische Dienste, halte Offline-Wiederherstellungsmöglichkeiten vor und koordiniere die Vorfallkommunikation zwischen Leistungserbringern und Partnern.',
			),
		],
		relatedConcepts: [
			concept(
				'devsecops/incident-response',
				'Incident response',
				'Reaktion auf Sicherheitsvorfälle',
			),
			concept('technical-security/cloud-security', 'Cloud security', 'Cloud-Sicherheit'),
		],
		verification: { status: 'source-checked', checkedOn: '2026-12-21' },
		translations: {
			default: {
				title: 'Change Healthcare ransomware incident',
				summary:
					'Ransomware and data theft disrupted critical healthcare claims and payment services.',
				historicalNotice: '',
			},
			de: {
				title: 'Ransomware-Vorfall bei Change Healthcare',
				summary:
					'Ransomware und Datendiebstahl störten wichtige Abrechnungs- und Zahlungsdienste im Gesundheitswesen.',
				historicalNotice: '',
			},
		},
	},
	{
		id: 'crowdstrike-outage-2024',
		slug: 'crowdstrike-outage-2024',
		featured: true,
		historical: false,
		historicalNote: null,
		publishedAt: '2024-07-20',
		lastUpdatedAt: '2024-08-06',
		incidentPeriod: { status: 'known', start: '2024-07-19', end: null },
		source: source(
			'Microsoft',
			'Helping our customers through the CrowdStrike outage',
			'https://blogs.microsoft.com/blog/2024/07/20/helping-our-customers-through-the-crowdstrike-outage/',
			'2024-07-20',
			'2024-08-06',
		),
		references: [
			reference(
				'CrowdStrike',
				'Channel File 291 Incident RCA is Available',
				'https://www.crowdstrike.com/en-us/blog/channel-file-291-rca-available/',
				'2024-08-06',
			),
		],
		organizations: ['CrowdStrike', 'Microsoft', 'Organizations using Falcon for Windows'],
		region: text('Global', 'Weltweit'),
		categories: ['software-update-failure'],
		attackTypes: ['software-update-failure'],
		environments: ['enterprise-it', 'endpoints'],
		industries: ['cross-industry', 'healthcare', 'transportation', 'financial-services'],
		technologies: ['CrowdStrike Falcon for Windows', 'Windows endpoints', 'Channel File 291'],
		vulnerabilities: { status: 'not-applicable', ids: [] },
		actor: {
			status: 'unknown',
			name: null,
			note: text(
				'This was a faulty software update, not a malicious cyberattack.',
				'Dies war ein fehlerhaftes Softwareupdate und kein bösartiger Cyberangriff.',
			),
		},
		attackVector: {
			status: 'not-applicable',
			text: text(
				'No malicious entry vector: a faulty content update caused affected Windows systems to crash.',
				'Kein bösartiger Zugangsweg: Ein fehlerhaftes Inhaltsupdate ließ betroffene Windows-Systeme abstürzen.',
			),
		},
		facts: {
			summary: text(
				'A faulty CrowdStrike Falcon content update caused Windows systems to crash. The event was an operational software failure, not a cyberattack.',
				'Ein fehlerhaftes Inhaltsupdate für CrowdStrike Falcon ließ Windows-Systeme abstürzen. Es handelte sich um einen betrieblichen Softwarefehler, nicht um einen Cyberangriff.',
			),
			impact: text(
				'Microsoft estimated that 8.5 million Windows devices were affected. Outages disrupted services across multiple sectors.',
				'Microsoft schätzte, dass 8,5 Millionen Windows-Geräte betroffen waren. Ausfälle störten Dienste in mehreren Branchen.',
			),
			response: text(
				'CrowdStrike reverted the faulty content and published a root-cause analysis. Recovery required organizations to restore affected endpoints and dependent services.',
				'CrowdStrike nahm das fehlerhafte Update zurück und veröffentlichte eine Ursachenanalyse. Organisationen mussten betroffene Endgeräte und abhängige Dienste wiederherstellen.',
			),
			timeline: [
				{
					date: '2024-07-19',
					text: text(
						'A Falcon content update triggers Windows crashes.',
						'Ein Falcon-Inhaltsupdate löst Windows-Abstürze aus.',
					),
				},
				{
					date: '2024-07-20',
					text: text(
						'Microsoft publishes an estimate of affected Windows devices.',
						'Microsoft veröffentlicht eine Schätzung betroffener Windows-Geräte.',
					),
				},
				{
					date: '2024-08-06',
					text: text(
						'CrowdStrike publishes its root-cause analysis.',
						'CrowdStrike veröffentlicht seine Ursachenanalyse.',
					),
				},
			],
		},
		controlFindings: [
			{
				kind: 'reported',
				text: text(
					'CrowdStrike’s analysis describes a content-validation failure and improvements to testing and staged deployment controls.',
					'CrowdStrikes Analyse beschreibt einen Fehler bei der Inhaltsvalidierung sowie Verbesserungen an Tests und gestaffelter Bereitstellung.',
				),
			},
			{
				kind: 'editorial',
				text: text(
					'Security tools can themselves become critical dependencies. Safe rollout, rapid rollback, and recovery procedures are part of operational resilience.',
					'Sicherheitswerkzeuge können selbst zu kritischen Abhängigkeiten werden. Sichere Rollouts, schnelle Rücknahmen und Wiederherstellungsverfahren gehören zur betrieblichen Resilienz.',
				),
			},
		],
		analysis: text(
			'The incident is included because it had major security and availability consequences, while being explicitly classified as a software update failure rather than an attack.',
			'Der Vorfall ist wegen seiner erheblichen Sicherheits- und Verfügbarkeitsfolgen enthalten, wird aber ausdrücklich als Fehler eines Softwareupdates und nicht als Angriff eingeordnet.',
		),
		lessons: [
			text(
				'Treat endpoint security agents as production-critical software with independent recovery paths.',
				'Behandle Endpoint-Sicherheitsagenten als produktionskritische Software mit unabhängigen Wiederherstellungswegen.',
			),
			text(
				'Test updates against representative configurations before broad release.',
				'Teste Updates vor einer breiten Freigabe mit repräsentativen Konfigurationen.',
			),
		],
		defenses: [
			text(
				'Use staged deployments, resilient rollback mechanisms, tested recovery media, and documented dependencies for essential services.',
				'Nutze gestaffelte Bereitstellungen, robuste Rücknahmemöglichkeiten, getestete Wiederherstellungsmedien und dokumentierte Abhängigkeiten essenzieller Dienste.',
			),
		],
		relatedConcepts: [
			concept('technical-security/endpoint-security', 'Endpoint security', 'Endpoint-Sicherheit'),
			concept(
				'devsecops/incident-response',
				'Incident response',
				'Reaktion auf Sicherheitsvorfälle',
			),
		],
		verification: { status: 'source-checked', checkedOn: '2026-12-21' },
		translations: {
			default: {
				title: 'CrowdStrike Windows outage',
				summary:
					'A faulty security-software update disrupted Windows systems worldwide; this was not a malicious attack.',
				historicalNotice: '',
			},
			de: {
				title: 'CrowdStrike-Ausfall unter Windows',
				summary:
					'Ein fehlerhaftes Update einer Sicherheitssoftware störte weltweit Windows-Systeme; es handelte sich nicht um einen bösartigen Angriff.',
				historicalNotice: '',
			},
		},
	},
	{
		id: 'salt-typhoon-telecoms-2024',
		slug: 'salt-typhoon-telecoms-2024',
		featured: false,
		historical: false,
		historicalNote: null,
		publishedAt: '2024-12-03',
		incidentPeriod: { status: 'unknown', start: null, end: null },
		source: source(
			'CISA and international partners',
			'CISA and Partners Release Joint Guidance on PRC-Affiliated Threat Actor Compromising Networks of Global Telecommunications Providers',
			'https://www.cisa.gov/news-events/alerts/2024/12/03/cisa-and-partners-release-joint-guidance-prc-affiliated-threat-actor-compromising-networks-global',
			'2024-12-03',
		),
		references: [
			reference(
				'CISA and FBI',
				'Joint Statement on PRC Targeting of Commercial Telecommunications Infrastructure',
				'https://www.cisa.gov/news-events/news/joint-statement-fbi-and-cisa-peoples-republic-china-prc-targeting-commercial-telecommunications',
			),
		],
		organizations: ['Major global telecommunications providers'],
		region: text(
			'United States and other regions; public sources do not identify every provider',
			'Vereinigte Staaten und weitere Regionen; öffentliche Quellen benennen nicht alle Anbieter',
		),
		categories: ['espionage', 'network-intrusion', 'critical-infrastructure'],
		attackTypes: ['espionage-intrusion'],
		environments: ['networks', 'critical-infrastructure'],
		industries: ['telecommunications'],
		technologies: ['Telecommunications infrastructure', 'Communications networks'],
		vulnerabilities: { status: 'not-disclosed', ids: [] },
		actor: {
			status: 'government-attributed',
			name: text(
				'PRC-affiliated actor (commercial reporting uses “Salt Typhoon”)',
				'PRC-verbundener Akteur (kommerzielle Berichte verwenden „Salt Typhoon“)',
			),
			note: text(
				'CISA described a PRC-affiliated actor but said government agencies were not adopting a particular commercial cluster name.',
				'CISA beschrieb einen PRC-verbundenen Akteur, wies aber darauf hin, dass Behörden keinen bestimmten kommerziellen Gruppennamen übernehmen.',
			),
		},
		attackVector: {
			status: 'not-disclosed',
			text: text(
				'The cited public guidance does not establish one initial access vector for all affected networks.',
				'Der zitierte öffentliche Hinweis belegt keinen einheitlichen Erstzugriffsweg für alle betroffenen Netzwerke.',
			),
		},
		facts: {
			summary: text(
				'CISA and partners reported that a PRC-affiliated actor compromised major telecommunications-provider networks in a cyber-espionage campaign.',
				'CISA und Partner berichteten, dass ein PRC-verbundener Akteur Netzwerke großer Telekommunikationsanbieter in einer Cyberspionagekampagne kompromittierte.',
			),
			impact: text(
				'CISA said private communications of a limited number of people, primarily involved in government or political activity, were affected. The public advisory does not provide a full victim list.',
				'CISA zufolge waren private Kommunikation einer begrenzten Zahl von Personen betroffen, die überwiegend in Regierung oder Politik tätig waren. Der öffentliche Hinweis enthält keine vollständige Opferliste.',
			),
			response: text(
				'CISA, the FBI, NSA, and international partners published hardening guidance for communications infrastructure and advised defenders to improve visibility and patch vulnerable devices.',
				'CISA, FBI, NSA und internationale Partner veröffentlichten Härtungshinweise für Kommunikationsinfrastruktur und empfahlen bessere Sichtbarkeit sowie das Patchen verwundbarer Geräte.',
			),
			timeline: [
				{
					date: '2024-12-03',
					text: text(
						'CISA and partners publish joint telecom-infrastructure guidance.',
						'CISA und Partner veröffentlichen gemeinsame Hinweise zur Telekommunikationsinfrastruktur.',
					),
				},
			],
		},
		controlFindings: [
			{
				kind: 'reported',
				text: text(
					'The joint guidance recommends stronger visibility and hardening of communications infrastructure, including patching vulnerable devices and services.',
					'Die gemeinsamen Hinweise empfehlen mehr Sichtbarkeit und eine Härtung der Kommunikationsinfrastruktur, einschließlich des Patchens verwundbarer Geräte und Dienste.',
				),
			},
			{
				kind: 'editorial',
				text: text(
					'Telecommunications are shared critical infrastructure; compromise can create consequences beyond the provider’s own systems.',
					'Telekommunikation ist gemeinsam genutzte kritische Infrastruktur; eine Kompromittierung kann Folgen über die Systeme des Anbieters hinaus haben.',
				),
			},
		],
		analysis: text(
			'Public reporting leaves important details and the full set of affected providers undisclosed. The campaign name is commonly used in commercial reporting, not adopted by the cited government advisory.',
			'Öffentliche Berichte lassen wichtige Details und die vollständige Liste betroffener Anbieter offen. Der Kampagnenname wird in kommerziellen Berichten verwendet, nicht aber im zitierten staatlichen Hinweis.',
		),
		lessons: [
			text(
				'Treat management and interception systems as high-impact assets.',
				'Behandle Verwaltungs- und Überwachungssysteme als besonders folgenreiche Assets.',
			),
			text(
				'Coordinate incident response and threat information across providers and government partners.',
				'Koordiniere Vorfallreaktion und Bedrohungsinformationen zwischen Anbietern und staatlichen Partnern.',
			),
		],
		defenses: [
			text(
				'Harden network devices, reduce management-plane exposure, monitor privileged access, and maintain tested incident-coordination channels.',
				'Härte Netzwerkgeräte, reduziere die Exposition der Managementebene, überwache privilegierte Zugriffe und halte erprobte Kanäle zur Vorfallkoordination bereit.',
			),
		],
		relatedConcepts: [
			concept('network/network-defense', 'Network defense', 'Netzwerkabwehr'),
			concept(
				'ot-iot-supply-chain/overview',
				'Critical infrastructure and suppliers',
				'Kritische Infrastruktur und Lieferanten',
				'ot-iot-supply-chain',
			),
		],
		verification: { status: 'source-checked', checkedOn: '2026-12-21' },
		translations: {
			default: {
				title: 'Telecommunications intrusions associated with Salt Typhoon',
				summary:
					'Government agencies disclosed a PRC-affiliated espionage campaign against major telecom networks; many technical details remain undisclosed.',
				historicalNotice: '',
			},
			de: {
				title: 'Telekommunikationseinbrüche im Zusammenhang mit Salt Typhoon',
				summary:
					'Behörden meldeten eine PRC-verbundene Spionagekampagne gegen große Telekommunikationsnetze; viele technische Details bleiben unveröffentlicht.',
				historicalNotice: '',
			},
		},
	},
	{
		id: 'marks-and-spencer-2025',
		slug: 'marks-and-spencer-2025',
		featured: false,
		historical: false,
		historicalNote: null,
		publishedAt: '2025-04-22',
		lastUpdatedAt: '2025-05-08',
		incidentPeriod: { status: 'unknown', start: null, end: null },
		source: source(
			'Marks & Spencer Group plc via RNS',
			'Cyber Incident Update',
			'https://www.lse.co.uk/rns/MKS/cyber-incident-update-vkynbgql3ldcvri.html',
			'2025-04-22',
			'2025-05-08',
		),
		references: [
			reference(
				'Marks & Spencer',
				'Cyber Update for customers',
				'https://corporate.marksandspencer.com/cyber-update',
				'2025-05-08',
			),
		],
		organizations: ['Marks & Spencer Group plc'],
		region: text('United Kingdom', 'Vereinigtes Königreich'),
		categories: ['data-breach'],
		attackTypes: ['unknown-vector'],
		environments: ['enterprise-it', 'web-applications'],
		industries: ['retail'],
		technologies: ['M&S online and app shopping', 'Customer account data'],
		vulnerabilities: { status: 'not-disclosed', ids: [] },
		actor: {
			status: 'unknown',
			name: null,
			note: text(
				'The company’s public updates do not confirm a threat actor or technical route.',
				'Die öffentlichen Unternehmensmeldungen bestätigen weder einen Angreifer noch einen technischen Zugangsweg.',
			),
		},
		attackVector: {
			status: 'not-disclosed',
			text: text(
				'The initial access method has not been publicly confirmed by M&S.',
				'M&S hat den anfänglichen Zugangsweg nicht öffentlich bestätigt.',
			),
		},
		facts: {
			summary: text(
				'M&S disclosed a cyber incident that led to temporary operational changes and later confirmed that some customer personal data had been taken.',
				'M&S meldete einen Cybervorfall, der zu vorübergehenden betrieblichen Änderungen führte. Später bestätigte das Unternehmen, dass einige personenbezogene Kundendaten entwendet wurden.',
			),
			impact: text(
				'M&S said the affected data could include contact details, date of birth, and online order history. It said usable payment details and account passwords were not included.',
				'M&S zufolge konnten Kontaktdaten, Geburtsdatum und frühere Onlinebestellungen betroffen sein. Nutzbare Zahlungsdaten und Kontopasswörter seien nicht enthalten gewesen.',
			),
			response: text(
				'M&S engaged external cybersecurity experts, informed authorities, made temporary changes to store operations, and paused online orders while responding.',
				'M&S beauftragte externe Cybersicherheitsexperten, informierte Behörden, änderte vorübergehend Abläufe in Filialen und setzte Onlinebestellungen während der Reaktion aus.',
			),
			timeline: [
				{
					date: '2025-04-22',
					text: text(
						'M&S publicly reports that it is managing a cyber incident.',
						'M&S meldet öffentlich, dass das Unternehmen einen Cybervorfall bearbeitet.',
					),
				},
				{
					date: '2025-04-25',
					text: text(
						'M&S pauses online orders as a precaution.',
						'M&S setzt Onlinebestellungen vorsorglich aus.',
					),
				},
				{
					date: '2025-05-08',
					text: text(
						'M&S informs customers that some personal data was taken.',
						'M&S informiert Kunden, dass einige personenbezogene Daten entwendet wurden.',
					),
				},
			],
		},
		controlFindings: [
			{
				kind: 'reported',
				text: text(
					'M&S has not publicly confirmed the initial access method or a specific failed security control in the sources cited here.',
					'M&S hat in den hier zitierten Quellen weder den anfänglichen Zugangsweg noch eine bestimmte versagende Sicherheitskontrolle öffentlich bestätigt.',
				),
			},
			{
				kind: 'editorial',
				text: text(
					'Customer data minimization and clear incident communications reduce exposure and help people respond to possible impersonation attempts.',
					'Datenminimierung und klare Vorfallkommunikation verringern Risiken und helfen Menschen, auf mögliche Betrugsversuche zu reagieren.',
				),
			},
		],
		analysis: text(
			'The published evidence supports conclusions about data exposure and service decisions, but not claims about the actor, ransomware, or the method of entry.',
			'Die veröffentlichten Informationen stützen Aussagen zu Datenoffenlegung und Dienstentscheidungen, nicht aber Behauptungen über Angreifer, Ransomware oder den Zugangsweg.',
		),
		lessons: [
			text(
				'Keep customer updates precise about what is known, what remains under investigation, and what customers should do.',
				'Halte Kundeninformationen präzise: Was ist bekannt, was wird noch untersucht und was sollten Kunden tun?',
			),
			text(
				'Consider the data-protection impact of retaining customer records after a transaction.',
				'Berücksichtige die Datenschutzfolgen, wenn Kundendaten nach einer Transaktion weiter aufbewahrt werden.',
			),
		],
		defenses: [
			text(
				'Use strong authentication, monitor unusual access to customer records, and prepare clear, timely breach-notification processes.',
				'Nutze starke Authentifizierung, überwache ungewöhnliche Zugriffe auf Kundendaten und bereite klare, zeitnahe Benachrichtigungsprozesse vor.',
			),
		],
		relatedConcepts: [
			concept(
				'devsecops/incident-response',
				'Incident response',
				'Reaktion auf Sicherheitsvorfälle',
			),
			concept('backend/access-control', 'Access control', 'Zugriffskontrolle'),
		],
		verification: { status: 'source-checked', checkedOn: '2026-12-21' },
		translations: {
			default: {
				title: 'Marks & Spencer cyber incident',
				summary:
					'M&S reported service disruption and later confirmed that some customer data had been taken; the technical route remains undisclosed.',
				historicalNotice: '',
			},
			de: {
				title: 'Cybervorfall bei Marks & Spencer',
				summary:
					'M&S meldete Dienststörungen und bestätigte später den Diebstahl einiger Kundendaten; der technische Zugangsweg ist nicht offengelegt.',
				historicalNotice: '',
			},
		},
	},
	{
		id: 'tj-actions-supply-chain-2025',
		slug: 'tj-actions-supply-chain-2025',
		featured: false,
		historical: false,
		historicalNote: null,
		publishedAt: '2025-03-15',
		incidentPeriod: { status: 'known', start: '2025-03-14', end: '2025-03-15' },
		source: source(
			'GitHub Advisory Database',
			'tj-actions/changed-files: secret exposure through changed tags',
			'https://github.com/advisories/GHSA-mrrh-fwg8-r2c3',
			'2025-03-15',
			'2025-10-22',
		),
		references: [],
		organizations: ['tj-actions/changed-files users', 'GitHub Actions workflow maintainers'],
		region: text('International', 'International'),
		categories: ['supply-chain', 'data-breach', 'identity-access'],
		attackTypes: ['malicious-action', 'data-exfiltration'],
		environments: ['enterprise-it', 'cloud', 'identity-infrastructure'],
		industries: ['cross-industry', 'technology'],
		technologies: ['GitHub Actions', 'tj-actions/changed-files', 'CI logs'],
		vulnerabilities: { status: 'identified', ids: ['CVE-2025-30066'] },
		actor: {
			status: 'unknown',
			name: null,
			note: text(
				'The advisory describes the attack but does not identify its perpetrator.',
				'Die Empfehlung beschreibt den Angriff, identifiziert aber keinen Urheber.',
			),
		},
		attackVector: {
			status: 'confirmed',
			text: text(
				'The advisory says version tags of the GitHub Action were changed to point to a malicious commit that exposed runner-memory secrets in workflow logs.',
				'Laut Empfehlung wurden Versions-Tags der GitHub Action auf einen bösartigen Commit umgestellt, der Geheimnisse aus dem Runner-Speicher in Workflow-Protokollen offenlegte.',
			),
		},
		facts: {
			summary: text(
				'Compromised version tags for a widely used GitHub Action pointed workflows to malicious code that could expose CI secrets in logs.',
				'Kompromittierte Versions-Tags einer weit verbreiteten GitHub Action leiteten Workflows zu bösartigem Code, der CI-Geheimnisse in Protokollen offenlegen konnte.',
			),
			impact: text(
				'The advisory says more than 23,000 repositories used the action. That is an exposure measure, not a claim that secrets were stolen from every repository.',
				'Laut Empfehlung nutzten mehr als 23.000 Repositories die Action. Das beschreibt die mögliche Exposition, nicht einen bestätigten Geheimnisdiebstahl aus jedem Repository.',
			),
			response: text(
				'GitHub published an advisory and a patched release. Maintainers were advised to review workflows and logs from the exposure window and rotate secrets if exposure was found.',
				'GitHub veröffentlichte eine Empfehlung und eine korrigierte Version. Maintainer sollten Workflows und Protokolle aus dem Expositionszeitraum prüfen und offengelegte Geheimnisse rotieren.',
			),
			timeline: [
				{
					date: '2025-03-14',
					text: text(
						'The vulnerable exposure window begins.',
						'Der Zeitraum möglicher Exposition beginnt.',
					),
				},
				{
					date: '2025-03-15',
					text: text(
						'GitHub publishes the advisory and patched release.',
						'GitHub veröffentlicht die Empfehlung und eine korrigierte Version.',
					),
				},
			],
		},
		controlFindings: [
			{
				kind: 'reported',
				text: text(
					'The advisory describes mutable tags as a trust weakness and recommends reviewing affected workflow runs and revoking exposed secrets.',
					'Die Empfehlung beschreibt veränderbare Tags als Vertrauensrisiko und rät, betroffene Workflow-Läufe zu prüfen und offengelegte Geheimnisse zu widerrufen.',
				),
			},
			{
				kind: 'editorial',
				text: text(
					'A third-party action executes inside a privileged CI environment. Pinning by immutable commit and granting minimal token permissions can reduce the blast radius of a compromised release.',
					'Eine Drittanbieter-Action wird in einer privilegierten CI-Umgebung ausgeführt. Unveränderliche Commit-Pins und minimale Token-Berechtigungen können den Schadensradius eines kompromittierten Releases reduzieren.',
				),
			},
		],
		analysis: text(
			'The risk arose from trust in a moving version reference and the action’s access to runner secrets. Repository usage counts should not be confused with confirmed secret exposure.',
			'Das Risiko entstand durch Vertrauen in einen veränderbaren Versionsverweis und den Zugriff der Action auf Runner-Geheimnisse. Die Zahl der nutzenden Repositories ist nicht mit bestätigten Offenlegungen gleichzusetzen.',
		),
		lessons: [
			text(
				'Treat CI actions as code with access to build secrets.',
				'Behandle CI-Actions als Code mit Zugriff auf Build-Geheimnisse.',
			),
			text(
				'A compromised dependency can expose downstream credentials even when the consuming repository was not itself breached.',
				'Eine kompromittierte Abhängigkeit kann nachgelagerte Zugangsdaten offenlegen, auch wenn das nutzende Repository selbst nicht kompromittiert wurde.',
			),
		],
		defenses: [
			text(
				'Pin actions to full commit SHAs, scope workflow tokens narrowly, restrict log visibility, and rotate credentials after confirmed exposure.',
				'Fixiere Actions auf vollständige Commit-SHAs, beschränke Workflow-Tokens, schränke die Sichtbarkeit von Protokollen ein und rotiere Zugangsdaten nach bestätigter Offenlegung.',
			),
		],
		relatedConcepts: [
			concept(
				'frontend/dependency-supply-chain',
				'Dependency and supply-chain security',
				'Abhängigkeits- und Lieferkettensicherheit',
			),
			concept(
				'devsecops/secure-sdlc',
				'Secure development lifecycle',
				'Sicherer Entwicklungslebenszyklus',
			),
		],
		verification: { status: 'source-checked', checkedOn: '2026-12-21' },
		translations: {
			default: {
				title: 'tj-actions/changed-files supply-chain compromise',
				summary:
					'A compromised GitHub Action release could expose CI secrets in workflow logs across downstream repositories.',
				historicalNotice: '',
			},
			de: {
				title: 'Lieferkettenkompromittierung von tj-actions/changed-files',
				summary:
					'Ein kompromittiertes Release einer GitHub Action konnte CI-Geheimnisse in Workflow-Protokollen nachgelagerter Repositories offenlegen.',
				historicalNotice: '',
			},
		},
	},
	{
		id: 'woolworths-customer-database-2026',
		slug: 'woolworths-customer-database-2026',
		featured: false,
		historical: false,
		historicalNote: null,
		publishedAt: '2026-12-04',
		lastUpdatedAt: '2026-12-16',
		incidentPeriod: { status: 'unknown', start: null, end: null },
		source: source(
			'Woolworths Group',
			'Woolworths Group investigating cyber security incident',
			'https://www.woolworthsgroup.com.au/content/dam/wwg/investors/asx-announcements/2026/3163316.pdf',
			'2026-12-04',
			'2026-12-16',
		),
		references: [
			reference(
				'Woolworths Group',
				'Further update on criminal cyber incidents',
				'https://www.woolworthsgroup.com.au/au/en/our-newsroom/media-releases/latest-news/2026/ASX-annoucement-Woolworths-Group-provides-further-update-on-criminal-cyber-incidents.html',
				'2026-12-16',
			),
		],
		organizations: ['Woolworths Group', 'Everyday Rewards members'],
		region: text('Australia', 'Australien'),
		categories: ['data-breach'],
		attackTypes: ['unknown-vector', 'data-exfiltration'],
		environments: ['enterprise-it', 'web-applications'],
		industries: ['retail'],
		technologies: ['Woolworths customer database', 'Everyday Rewards'],
		vulnerabilities: { status: 'not-disclosed', ids: [] },
		actor: {
			status: 'unknown',
			name: null,
			note: text(
				'Woolworths described cyber criminals but did not identify a group.',
				'Woolworths sprach von Cyberkriminellen, benannte aber keine Gruppe.',
			),
		},
		attackVector: {
			status: 'not-disclosed',
			text: text(
				'The company has not publicly described how the database was accessed.',
				'Das Unternehmen hat nicht öffentlich beschrieben, wie auf die Datenbank zugegriffen wurde.',
			),
		},
		facts: {
			summary: text(
				'Woolworths Group disclosed unauthorized access to a customer database containing approximately 14 million Australian member and customer records.',
				'Woolworths Group meldete unbefugten Zugriff auf eine Kundendatenbank mit ungefähr 14 Millionen australischen Mitglieder- und Kundendatensätzen.',
			),
			impact: text(
				'The company said accessed data included names, dates of birth, contact details, and Everyday Rewards card numbers. It said credit-card information, bank details, and passwords were not affected.',
				'Das Unternehmen zufolge umfassten die abgerufenen Daten Namen, Geburtsdaten, Kontaktdaten und Everyday-Rewards-Kartennummern. Kreditkartendaten, Bankdaten und Passwörter seien nicht betroffen gewesen.',
			),
			response: text(
				'Woolworths contained the database and restricted access to the Everyday Rewards app and website while investigating. It later reported other cyber incidents; public sources do not establish that those were connected to this database access.',
				'Woolworths isolierte die Datenbank und beschränkte während der Untersuchung den Zugriff auf die Everyday-Rewards-App und -Website. Später meldete das Unternehmen weitere Cybervorfälle; öffentliche Quellen belegen keinen Zusammenhang mit diesem Datenbankzugriff.',
			),
			timeline: [
				{
					date: '2026-12-04',
					text: text(
						'Woolworths publicly discloses unauthorized access to its customer database.',
						'Woolworths meldet öffentlich den unbefugten Zugriff auf seine Kundendatenbank.',
					),
				},
				{
					date: '2026-12-16',
					text: text(
						'The company reports additional cyber incidents; their connection to the December 4 data access is not established in public reporting.',
						'Das Unternehmen meldet weitere Cybervorfälle; ein Zusammenhang mit dem Datenzugriff vom 4. Dezember ist öffentlich nicht belegt.',
					),
				},
			],
		},
		controlFindings: [
			{
				kind: 'reported',
				text: text(
					'The company’s statements do not disclose the initial access method or a specific technical control failure.',
					'Die Unternehmensmeldungen legen weder den anfänglichen Zugangsweg noch ein bestimmtes technisches Kontrollversagen offen.',
				),
			},
			{
				kind: 'editorial',
				text: text(
					'The case demonstrates the value of separating customer-data systems, rewards services, and business continuity controls during response.',
					'Der Fall zeigt den Wert einer Trennung von Kundendatensystemen, Bonusdiensten und Maßnahmen zur Betriebskontinuität während der Reaktion.',
				),
			},
		],
		analysis: text(
			'Only the December 4 customer-database access is covered here. The company later disclosed separate incidents; their relationship, if any, remains unknown in the cited public sources.',
			'Hier wird ausschließlich der Zugriff auf die Kundendatenbank vom 4. Dezember behandelt. Das Unternehmen meldete später separate Vorfälle; ein möglicher Zusammenhang ist in den zitierten öffentlichen Quellen unbekannt.',
		),
		lessons: [
			text(
				'Reduce the amount of personal data retained and define access paths for customer databases.',
				'Reduziere die gespeicherte Menge personenbezogener Daten und definiere Zugriffswege auf Kundendatenbanken.',
			),
			text(
				'Communicate clearly when multiple incidents are under investigation without implying an unverified link.',
				'Kommuniziere klar, wenn mehrere Vorfälle untersucht werden, ohne einen unbestätigten Zusammenhang zu behaupten.',
			),
		],
		defenses: [
			text(
				'Apply least privilege to data stores, monitor unusual queries and exports, and test customer-service continuity plans.',
				'Setze für Datenspeicher das Prinzip der geringsten Rechte um, überwache ungewöhnliche Abfragen und Exporte und teste Kontinuitätspläne für den Kundenservice.',
			),
		],
		relatedConcepts: [
			concept('backend/access-control', 'Access control', 'Zugriffskontrolle'),
			concept(
				'devsecops/incident-response',
				'Incident response',
				'Reaktion auf Sicherheitsvorfälle',
			),
		],
		verification: { status: 'source-checked', checkedOn: '2026-12-21' },
		translations: {
			default: {
				title: 'Woolworths Group customer database access',
				summary:
					'Woolworths disclosed unauthorized access to a customer database; the technical route and any link to later incidents remain undisclosed.',
				historicalNotice: '',
			},
			de: {
				title: 'Zugriff auf die Kundendatenbank der Woolworths Group',
				summary:
					'Woolworths meldete unbefugten Zugriff auf eine Kundendatenbank; der technische Zugangsweg und ein möglicher Bezug zu späteren Vorfällen sind nicht offengelegt.',
				historicalNotice: '',
			},
		},
	},
	{
		id: 'wannacry-2017',
		slug: 'wannacry-2017',
		featured: false,
		historical: true,
		historicalNote: text(
			'A landmark 2017 worm outbreak that demonstrated the broad impact of unpatched, internet-reachable systems.',
			'Ein prägender Wurmbefall von 2017, der die weitreichenden Folgen ungepatchter, internetseitig erreichbarer Systeme zeigte.',
		),
		publishedAt: '2017-05-12',
		incidentPeriod: { status: 'known', start: '2017-05-12', end: null },
		source: source(
			'Microsoft Security',
			'WannaCrypt ransomware worm targets out-of-date systems',
			'https://www.microsoft.com/en-us/security/blog/2017/05/12/wannacrypt-ransomware-worm-targets-out-of-date-systems/',
			'2017-05-12',
		),
		references: [
			reference(
				'NHS Digital',
				'WannaCry ransomware using SMB vulnerability',
				'https://digital.nhs.uk/cyber-alerts/2017/cc-1411',
				'2017-05-12',
			),
		],
		organizations: [
			'Organizations running vulnerable Windows systems',
			'National Health Service organizations in England',
		],
		region: text('Global', 'Weltweit'),
		categories: [
			'ransomware',
			'vulnerability-exploitation',
			'malware-destructive',
			'critical-infrastructure',
		],
		attackTypes: ['worm-propagation', 'ransomware-deployment'],
		environments: [
			'enterprise-it',
			'endpoints',
			'networks',
			'healthcare',
			'critical-infrastructure',
		],
		industries: ['cross-industry', 'healthcare', 'government'],
		technologies: ['Microsoft Windows', 'SMBv1', 'MS17-010'],
		vulnerabilities: { status: 'identified', ids: ['CVE-2017-0144', 'CVE-2017-0145'] },
		actor: {
			status: 'unknown',
			name: null,
			note: text(
				'The sources cited here describe the malware and its spread but do not identify its operator.',
				'Die hier zitierten Quellen beschreiben Malware und Ausbreitung, identifizieren aber keinen Betreiber.',
			),
		},
		attackVector: {
			status: 'confirmed',
			text: text(
				'Microsoft and NHS Digital describe exploitation of a patched SMB vulnerability to spread between unpatched Windows systems.',
				'Microsoft und NHS Digital beschreiben die Ausnutzung einer gepatchten SMB-Schwachstelle zur Ausbreitung zwischen ungepatchten Windows-Systemen.',
			),
		},
		facts: {
			summary: text(
				'WannaCry combined ransomware with worm-like propagation using a known Windows SMB vulnerability for which a security update had already been released.',
				'WannaCry kombinierte Ransomware mit wurmartiger Ausbreitung über eine bekannte Windows-SMB-Schwachstelle, für die bereits ein Sicherheitsupdate verfügbar war.',
			),
			impact: text(
				'The outbreak affected organizations across many countries and disrupted NHS services in England. The cited sources do not establish one complete global impact figure.',
				'Der Ausbruch betraf Organisationen in vielen Ländern und störte NHS-Dienste in England. Die zitierten Quellen belegen keine vollständige globale Schadenssumme.',
			),
			response: text(
				'Microsoft urged customers to install the MS17-010 update, including on some older Windows versions. NHS Digital issued operational security guidance.',
				'Microsoft riet zur Installation des Updates MS17-010, auch für einige ältere Windows-Versionen. NHS Digital veröffentlichte betriebliche Sicherheitshinweise.',
			),
			timeline: [
				{
					date: '2017-03-14',
					text: text(
						'Microsoft releases the MS17-010 security update.',
						'Microsoft veröffentlicht das Sicherheitsupdate MS17-010.',
					),
				},
				{
					date: '2017-05-12',
					text: text(
						'Microsoft detects the WannaCry outbreak.',
						'Microsoft erkennt den WannaCry-Ausbruch.',
					),
				},
			],
		},
		controlFindings: [
			{
				kind: 'reported',
				text: text(
					'Microsoft said affected systems had not applied the available update; NHS Digital described the SMB vulnerability and patch guidance.',
					'Microsoft zufolge hatten betroffene Systeme das verfügbare Update nicht installiert; NHS Digital beschrieb die SMB-Schwachstelle und Patch-Hinweise.',
				),
			},
			{
				kind: 'editorial',
				text: text(
					'A wormable flaw can turn one unpatched system into a path for broader disruption, especially where flat networks and legacy devices remain.',
					'Eine wurmfähige Schwachstelle kann ein ungepatchtes System zum Ausgangspunkt größerer Störungen machen, besonders bei flachen Netzwerken und Altgeräten.',
				),
			},
		],
		analysis: text(
			'WannaCry remains a useful historical case because the patch existed before the outbreak, yet incomplete update coverage enabled rapid propagation.',
			'WannaCry bleibt ein lehrreicher historischer Fall: Der Patch war vor dem Ausbruch verfügbar, dennoch ermöglichte unvollständige Update-Abdeckung eine schnelle Ausbreitung.',
		),
		lessons: [
			text(
				'Maintain an accurate inventory of exposed and unsupported systems.',
				'Führe ein genaues Verzeichnis exponierter und nicht mehr unterstützter Systeme.',
			),
			text(
				'Prioritize patches that close remotely exploitable flaws in common network services.',
				'Priorisiere Patches für aus der Ferne ausnutzbare Schwachstellen in verbreiteten Netzwerkdiensten.',
			),
		],
		defenses: [
			text(
				'Patch promptly, disable legacy protocols where they are unnecessary, segment networks, and keep recovery plans for essential services.',
				'Spiele Patches zeitnah ein, deaktiviere unnötige Altprotokolle, segmentiere Netzwerke und halte Wiederherstellungspläne für essenzielle Dienste bereit.',
			),
		],
		relatedConcepts: [
			concept(
				'devsecops/vulnerability-management',
				'Vulnerability management',
				'Schwachstellenmanagement',
			),
			concept('technical-security/endpoint-security', 'Endpoint security', 'Endpoint-Sicherheit'),
		],
		verification: { status: 'source-checked', checkedOn: '2026-12-21' },
		translations: {
			default: {
				title: 'WannaCry ransomware worm',
				summary:
					'A historical ransomware outbreak spread through unpatched Windows systems using a known SMB vulnerability.',
				historicalNotice:
					'Historical case: this incident predates the rolling five-year publication window.',
			},
			de: {
				title: 'WannaCry-Ransomware-Wurm',
				summary:
					'Ein historischer Ransomware-Ausbruch breitete sich über ungepatchte Windows-Systeme mit einer bekannten SMB-Schwachstelle aus.',
				historicalNotice:
					'Historischer Fall: Dieser Vorfall liegt außerhalb des rollierenden Fünfjahreszeitraums.',
			},
		},
	},
	{
		id: 'notpetya-2017',
		slug: 'notpetya-2017',
		featured: false,
		historical: true,
		historicalNote: text(
			'A destructive 2017 supply-chain incident whose malware resembled ransomware but was assessed as unlikely to permit recovery by paying.',
			'Ein destruktiver Lieferkettenvorfall von 2017: Die Malware ähnelte Ransomware, eine Wiederherstellung durch Zahlung galt jedoch als unwahrscheinlich.',
		),
		publishedAt: '2017-07-01',
		incidentPeriod: { status: 'known', start: '2017-06-27', end: null },
		source: source(
			'CISA',
			'Petya Ransomware (NotPetya)',
			'https://www.cisa.gov/news-events/alerts/2017/07/01/petya-ransomware',
			'2017-07-01',
			'2018-02-15',
		),
		references: [
			reference(
				'UK Government',
				'Foreign Office Minister condemns Russia for NotPetya attacks',
				'https://www.gov.uk/government/news/foreign-office-minister-condemns-russia-for-notpetya-attacks',
				'2018-02-15',
			),
		],
		organizations: [
			'Organizations using M.E.Doc software',
			'Organizations running affected Windows systems',
		],
		region: text('Ukraine and organizations worldwide', 'Ukraine und Organisationen weltweit'),
		categories: [
			'supply-chain',
			'malware-destructive',
			'vulnerability-exploitation',
			'critical-infrastructure',
		],
		attackTypes: ['destructive-malware'],
		environments: ['enterprise-it', 'endpoints', 'networks', 'critical-infrastructure'],
		industries: ['cross-industry', 'government', 'transportation', 'pharmaceuticals'],
		technologies: ['M.E.Doc', 'Microsoft Windows', 'SMBv1', 'EternalBlue'],
		vulnerabilities: { status: 'identified', ids: ['CVE-2017-0144', 'CVE-2017-0145'] },
		actor: {
			status: 'government-attributed',
			name: text(
				'Russian military (UK Government attribution)',
				'Russisches Militär (Zuordnung durch die britische Regierung)',
			),
			note: text(
				'The UK Government publicly attributed NotPetya to the Russian military in February 2018.',
				'Die britische Regierung ordnete NotPetya im Februar 2018 öffentlich dem russischen Militär zu.',
			),
		},
		attackVector: {
			status: 'confirmed',
			text: text(
				'CISA identified a compromised M.E.Doc software update path and lateral movement using stolen credentials and SMB vulnerabilities.',
				'CISA identifizierte einen kompromittierten Updateweg der M.E.Doc-Software sowie laterale Bewegung über gestohlene Zugangsdaten und SMB-Schwachstellen.',
			),
		},
		facts: {
			summary: text(
				'NotPetya spread through a compromised software update and across networks. CISA assessed that its design behaved more like destructive malware than recoverable ransomware.',
				'NotPetya verbreitete sich über ein kompromittiertes Softwareupdate und innerhalb von Netzwerken. CISA bewertete das Verhalten eher als destruktive Malware denn als wiederherstellbare Ransomware.',
			),
			impact: text(
				'The malware disrupted organizations across multiple countries and sectors. CISA warned that file recovery could be impossible even if a ransom were paid.',
				'Die Malware störte Organisationen in mehreren Ländern und Branchen. CISA warnte, dass eine Dateiwiederherstellung selbst nach Lösegeldzahlung unmöglich sein könnte.',
			),
			response: text(
				'CISA published analysis and indicators. The UK Government later attributed the attack to the Russian military.',
				'CISA veröffentlichte Analysen und Indikatoren. Die britische Regierung schrieb den Angriff später dem russischen Militär zu.',
			),
			timeline: [
				{
					date: '2017-06-27',
					text: text(
						'NotPetya activity is reported across multiple countries and sectors.',
						'NotPetya-Aktivität wird aus mehreren Ländern und Branchen gemeldet.',
					),
				},
				{
					date: '2017-07-01',
					text: text(
						'US-CERT publishes its technical alert.',
						'US-CERT veröffentlicht seine technische Warnung.',
					),
				},
				{
					date: '2018-02-15',
					text: text(
						'The UK Government publicly attributes the attack to Russia.',
						'Die britische Regierung ordnet den Angriff öffentlich Russland zu.',
					),
				},
			],
		},
		controlFindings: [
			{
				kind: 'reported',
				text: text(
					'CISA describes the compromised M.E.Doc update route, credential theft, and exploitation of SMB vulnerabilities for propagation.',
					'CISA beschreibt den kompromittierten M.E.Doc-Updateweg, den Diebstahl von Zugangsdaten und die Ausnutzung von SMB-Schwachstellen zur Ausbreitung.',
				),
			},
			{
				kind: 'editorial',
				text: text(
					'Trusted software distribution and flat network access can combine into a broad blast radius; backups must be isolated from the systems they protect.',
					'Vertrauenswürdige Softwareverteilung und weitreichender Netzwerkzugriff können einen großen Schadensradius erzeugen; Backups müssen von den geschützten Systemen getrennt sein.',
				),
			},
		],
		analysis: text(
			'NotPetya is classified here as destructive malware, not as ordinary ransomware. That distinction matters because payment did not provide a dependable recovery path.',
			'NotPetya wird hier als destruktive Malware und nicht als gewöhnliche Ransomware eingeordnet. Diese Unterscheidung ist wichtig, weil eine Zahlung keinen verlässlichen Wiederherstellungsweg bot.',
		),
		lessons: [
			text(
				'Verify supplier update channels and monitor unusual behavior after updates.',
				'Prüfe Updatekanäle von Lieferanten und überwache ungewöhnliches Verhalten nach Aktualisierungen.',
			),
			text(
				'Limit lateral movement and maintain offline, tested recovery copies.',
				'Begrenze laterale Bewegung und halte getestete Offline-Wiederherstellungskopien bereit.',
			),
		],
		defenses: [
			text(
				'Patch SMB vulnerabilities, restrict administrative credentials, segment networks, and validate backup restoration regularly.',
				'Schließe SMB-Schwachstellen, beschränke administrative Zugangsdaten, segmentiere Netzwerke und teste die Wiederherstellung aus Backups regelmäßig.',
			),
		],
		relatedConcepts: [
			concept(
				'frontend/dependency-supply-chain',
				'Dependency and supply-chain security',
				'Abhängigkeits- und Lieferkettensicherheit',
			),
			concept(
				'devsecops/incident-response',
				'Incident response',
				'Reaktion auf Sicherheitsvorfälle',
			),
		],
		verification: { status: 'source-checked', checkedOn: '2026-12-21' },
		translations: {
			default: {
				title: 'NotPetya destructive supply-chain attack',
				summary:
					'A compromised software update helped spread destructive malware internationally; it was not reliably recoverable ransomware.',
				historicalNotice:
					'Historical case: this incident predates the rolling five-year publication window.',
			},
			de: {
				title: 'Destruktiver Lieferkettenangriff mit NotPetya',
				summary:
					'Ein kompromittiertes Softwareupdate trug zur internationalen Verbreitung destruktiver Malware bei; sie war nicht zuverlässig wiederherstellbare Ransomware.',
				historicalNotice:
					'Historischer Fall: Dieser Vorfall liegt außerhalb des rollierenden Fünfjahreszeitraums.',
			},
		},
	},
	{
		id: 'solarwinds-orion-2020',
		slug: 'solarwinds-orion-2020',
		featured: false,
		historical: true,
		historicalNote: text(
			'A historically significant software supply-chain compromise that affected government and private-sector organizations.',
			'Eine historisch bedeutsame Software-Lieferkettenkompromittierung, die staatliche und privatwirtschaftliche Organisationen betraf.',
		),
		publishedAt: '2020-12-17',
		incidentPeriod: { status: 'approximate', start: '2020-03-01', end: '2020-06-30' },
		source: source(
			'CISA and FBI',
			'Advanced Persistent Threat Compromise of Government Agencies, Critical Infrastructure, and Private Sector Organizations',
			'https://www.cisa.gov/news-events/cybersecurity-advisories/aa20-352a',
			'2020-12-17',
			'2021-04-15',
		),
		references: [],
		organizations: ['SolarWinds', 'U.S. government agencies', 'Private-sector organizations'],
		region: text(
			'United States and international organizations',
			'Vereinigte Staaten und internationale Organisationen',
		),
		categories: ['supply-chain', 'espionage', 'network-intrusion', 'identity-access'],
		attackTypes: ['espionage-intrusion'],
		environments: ['enterprise-it', 'networks', 'identity-infrastructure', 'public-sector'],
		industries: ['government', 'technology', 'cross-industry'],
		technologies: ['SolarWinds Orion', 'Signed software updates', 'Identity systems'],
		vulnerabilities: { status: 'not-applicable', ids: [] },
		actor: {
			status: 'government-attributed',
			name: text(
				'Russian Foreign Intelligence Service (SVR)',
				'Russischer Auslandsgeheimdienst (SVR)',
			),
			note: text(
				'The U.S. Government publicly attributed the activity to the SVR in April 2021.',
				'Die US-Regierung ordnete die Aktivität im April 2021 öffentlich dem SVR zu.',
			),
		},
		attackVector: {
			status: 'confirmed',
			text: text(
				'CISA documented a supply-chain compromise that inserted a malicious component into certain SolarWinds Orion software updates; it also warned that other access vectors were identified.',
				'CISA dokumentierte eine Lieferkettenkompromittierung, bei der eine bösartige Komponente in bestimmte SolarWinds-Orion-Updates eingefügt wurde. Die Behörde warnte zudem vor weiteren identifizierten Zugangswegen.',
			),
		},
		facts: {
			summary: text(
				'A threat actor compromised the software supply chain for certain Orion releases and used the trusted update path to reach some downstream organizations.',
				'Ein Angreifer kompromittierte die Softwarelieferkette bestimmter Orion-Versionen und nutzte den vertrauenswürdigen Updateweg, um einige nachgelagerte Organisationen zu erreichen.',
			),
			impact: text(
				'CISA reported compromises affecting U.S. government agencies, critical infrastructure entities, and private-sector organizations. The full scope varied by victim and was investigated over time.',
				'CISA berichtete von Kompromittierungen staatlicher US-Behörden, kritischer Infrastruktur und privatwirtschaftlicher Organisationen. Der vollständige Umfang war je nach Opfer unterschiedlich und wurde über längere Zeit untersucht.',
			),
			response: text(
				'CISA issued an emergency directive to disconnect affected Orion devices and published incident-response and mitigation guidance.',
				'CISA erließ eine Notfallanweisung zur Trennung betroffener Orion-Geräte und veröffentlichte Hinweise zur Vorfallreaktion und Schadensbegrenzung.',
			),
			timeline: [
				{
					date: '2020-12-13',
					text: text(
						'CISA issues an emergency directive for affected federal agencies.',
						'CISA erlässt eine Notfallanweisung für betroffene Bundesbehörden.',
					),
				},
				{
					date: '2020-12-17',
					text: text(
						'CISA and partners publish a joint advisory.',
						'CISA und Partner veröffentlichen einen gemeinsamen Sicherheitshinweis.',
					),
				},
				{
					date: '2021-04-15',
					text: text(
						'The U.S. Government publicly attributes the activity to the SVR.',
						'Die US-Regierung ordnet die Aktivität öffentlich dem SVR zu.',
					),
				},
			],
		},
		controlFindings: [
			{
				kind: 'reported',
				text: text(
					'CISA described a trusted software update path abused to deliver a malicious component and noted that some intrusions involved other initial access vectors.',
					'CISA beschrieb einen missbrauchten, vertrauenswürdigen Softwareupdateweg und wies darauf hin, dass einige Einbrüche andere Erstzugangswege nutzten.',
				),
			},
			{
				kind: 'editorial',
				text: text(
					'A valid signature can establish who released software, but it does not prove that the build or release process was uncompromised.',
					'Eine gültige Signatur kann belegen, wer Software veröffentlicht hat, beweist aber nicht, dass Build- oder Release-Prozess unbeeinträchtigt waren.',
				),
			},
		],
		analysis: text(
			'The Orion supply-chain compromise is one initial access path in a wider campaign; not every affected organization was necessarily reached through SolarWinds.',
			'Die Orion-Lieferkettenkompromittierung war ein Erstzugangsweg in einer umfassenderen Kampagne; nicht jede betroffene Organisation wurde zwingend über SolarWinds erreicht.',
		),
		lessons: [
			text(
				'Treat supplier build and update systems as part of the trusted computing base.',
				'Behandle Build- und Updatesysteme von Lieferanten als Teil der vertrauenswürdigen Systembasis.',
			),
			text(
				'Plan for compromise of trusted software, including rapid isolation and credential review.',
				'Plane auch eine Kompromittierung vertrauenswürdiger Software ein, einschließlich schneller Isolation und Prüfung von Zugangsdaten.',
			),
		],
		defenses: [
			text(
				'Use least privilege, segment management systems, monitor signed software behavior, and preserve independent recovery and audit evidence.',
				'Setze das Prinzip der geringsten Rechte um, segmentiere Verwaltungssysteme, überwache das Verhalten signierter Software und sichere unabhängige Wiederherstellungs- und Auditnachweise.',
			),
		],
		relatedConcepts: [
			concept(
				'frontend/dependency-supply-chain',
				'Dependency and supply-chain security',
				'Abhängigkeits- und Lieferkettensicherheit',
			),
			concept(
				'devsecops/incident-response',
				'Incident response',
				'Reaktion auf Sicherheitsvorfälle',
			),
		],
		verification: { status: 'source-checked', checkedOn: '2026-12-21' },
		translations: {
			default: {
				title: 'SolarWinds Orion supply-chain compromise',
				summary:
					'A trusted software update path was compromised, affecting government and private-sector organizations.',
				historicalNotice:
					'Historical case: this incident predates the rolling five-year publication window.',
			},
			de: {
				title: 'SolarWinds-Orion-Lieferkettenkompromittierung',
				summary:
					'Ein vertrauenswürdiger Softwareupdateweg wurde kompromittiert und betraf staatliche sowie privatwirtschaftliche Organisationen.',
				historicalNotice:
					'Historischer Fall: Dieser Vorfall liegt außerhalb des rollierenden Fünfjahreszeitraums.',
			},
		},
	},
];

function assertTextPair(value, label) {
	if (
		!value ||
		locales.some((locale) => typeof value[locale] !== 'string' || !value[locale].trim())
	) {
		throw new Error(`${label}: expected non-empty English and German text`);
	}
}

function assertDate(value, label) {
	if (typeof value !== 'string' || !isoDate.test(value))
		throw new Error(`${label}: expected YYYY-MM-DD`);
	const [year, month, day] = value.split('-').map(Number);
	const parsed = new Date(Date.UTC(year, month - 1, day));
	if (
		parsed.getUTCFullYear() !== year ||
		parsed.getUTCMonth() !== month - 1 ||
		parsed.getUTCDate() !== day
	) {
		throw new Error(`${label}: invalid calendar date ${value}`);
	}
}

function assertUrl(value, label) {
	let parsed;
	try {
		parsed = new URL(value);
	} catch (error) {
		throw new Error(`${label}: invalid URL`, { cause: error });
	}
	if (parsed.protocol !== 'https:') throw new Error(`${label}: source must use HTTPS`);
}

export function validateIncidentCatalog(records) {
	if (!Array.isArray(records) || records.length === 0)
		throw new Error('Incident catalog must not be empty');
	const ids = new Set();
	const slugs = new Set();
	for (const record of records) {
		const label = record?.id ?? '<unknown incident>';
		if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(label) || ids.has(label)) {
			throw new Error(`${label}: invalid or duplicate incident ID`);
		}
		if (record.slug !== label || slugs.has(record.slug))
			throw new Error(`${label}: invalid or duplicate slug`);
		ids.add(label);
		slugs.add(record.slug);
		if (typeof record.featured !== 'boolean' || typeof record.historical !== 'boolean') {
			throw new Error(`${label}: featured and historical flags must be explicit`);
		}
		assertDate(record.publishedAt, `${label}.publishedAt`);
		if (record.source?.publishedAt !== record.publishedAt) {
			throw new Error(`${label}: publication date must match its original source`);
		}
		if (record.lastUpdatedAt) {
			assertDate(record.lastUpdatedAt, `${label}.lastUpdatedAt`);
			if (record.lastUpdatedAt < record.publishedAt)
				throw new Error(`${label}: last update predates publication`);
		}
		if (!record.source?.publisher?.trim() || !record.source?.title?.trim()) {
			throw new Error(`${label}: original publisher and article title are required`);
		}
		assertUrl(record.source.url, `${label}.source.url`);
		if (record.source.updatedAt) {
			assertDate(record.source.updatedAt, `${label}.source.updatedAt`);
			if (record.source.updatedAt < record.publishedAt)
				throw new Error(`${label}: source update predates publication`);
		}
		for (const item of record.references ?? []) {
			if (!item.publisher?.trim() || !item.title?.trim())
				throw new Error(`${label}: incomplete source reference`);
			assertUrl(item.url, `${label}.references`);
			if (item.publishedAt) assertDate(item.publishedAt, `${label}.references.publishedAt`);
		}
		if (!record.organizations?.length || !record.region)
			throw new Error(`${label}: affected organization and region are required`);
		assertTextPair(record.region, `${label}.region`);
		for (const [field, values, taxonomy] of [
			['categories', record.categories, categories],
			['attackTypes', record.attackTypes, attackTypes],
			['environments', record.environments, environments],
			['industries', record.industries, industries],
		]) {
			if (!values?.length || new Set(values).size !== values.length)
				throw new Error(`${label}.${field}: values must be non-empty and unique`);
			for (const value of values)
				if (!Object.hasOwn(taxonomy, value))
					throw new Error(`${label}.${field}: unknown value ${value}`);
		}
		if (!record.technologies?.length)
			throw new Error(`${label}: affected technologies must be listed or explicitly unknown`);
		if (!record.vulnerabilities || !vulnerabilityStates.includes(record.vulnerabilities.status)) {
			throw new Error(`${label}: vulnerability status must be explicit`);
		}
		if (record.vulnerabilities.status === 'identified' && !record.vulnerabilities.ids.length) {
			throw new Error(`${label}: identified vulnerabilities require an identifier`);
		}
		for (const id of record.vulnerabilities.ids) {
			if (!/^CVE-\d{4}-\d{4,}$/.test(id))
				throw new Error(`${label}: invalid vulnerability identifier ${id}`);
		}
		if (!record.actor || !attributionStates.includes(record.actor.status))
			throw new Error(`${label}: attribution status must be explicit`);
		if (record.actor.status === 'unknown' && record.actor.name !== null)
			throw new Error(`${label}: unknown actor must use null`);
		if (record.actor.status !== 'unknown') assertTextPair(record.actor.name, `${label}.actor.name`);
		assertTextPair(record.actor.note, `${label}.actor.note`);
		if (!record.attackVector || !vectorStates.includes(record.attackVector.status)) {
			throw new Error(`${label}: attack-vector status must be explicit`);
		}
		assertTextPair(record.attackVector.text, `${label}.attackVector`);
		if (
			!record.incidentPeriod ||
			!['known', 'approximate', 'unknown'].includes(record.incidentPeriod.status)
		) {
			throw new Error(`${label}: incident-date status must be explicit`);
		}
		for (const date of [record.incidentPeriod.start, record.incidentPeriod.end].filter(Boolean)) {
			assertDate(date, `${label}.incidentPeriod`);
		}
		if (
			(record.incidentPeriod.status === 'unknown' &&
				(record.incidentPeriod.start || record.incidentPeriod.end)) ||
			(record.incidentPeriod.status !== 'unknown' && !record.incidentPeriod.start) ||
			(record.incidentPeriod.end && record.incidentPeriod.end < record.incidentPeriod.start)
		) {
			throw new Error(`${label}: incident period dates do not match their status`);
		}
		for (const field of ['summary', 'impact', 'response'])
			assertTextPair(record.facts?.[field], `${label}.facts.${field}`);
		assertTextPair(record.analysis, `${label}.analysis`);
		for (const finding of record.controlFindings ?? []) {
			if (!findingKinds.includes(finding.kind))
				throw new Error(`${label}: unknown control-finding kind ${finding.kind}`);
			assertTextPair(finding.text, `${label}.controlFindings`);
		}
		for (const item of [...record.lessons, ...record.defenses])
			assertTextPair(item, `${label}.lessons/defenses`);
		for (const locale of locales) {
			const translation = record.translations?.[locale];
			if (!translation?.title?.trim() || !translation?.summary?.trim()) {
				throw new Error(`${label}: missing ${locale} headline or summary`);
			}
			if (record.historical && !translation.historicalNotice?.trim()) {
				throw new Error(`${label}: historical exception needs a ${locale} notice`);
			}
			if (!record.historical && translation.historicalNotice) {
				throw new Error(`${label}: non-historical incident cannot carry a historical notice`);
			}
		}
		if (record.historical) assertTextPair(record.historicalNote, `${label}.historicalNote`);
		if (record.verification?.status !== 'source-checked')
			throw new Error(`${label}: verification status must be explicit`);
		assertDate(record.verification.checkedOn, `${label}.verification.checkedOn`);
		for (const concept of record.relatedConcepts) {
			if (
				!concept.slug ||
				!/^[a-z0-9-]+(?:\/[a-z0-9-]+)*$/.test(concept.slug) ||
				!concept.appId ||
				!/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(concept.appId)
			) {
				throw new Error(`${label}: invalid related concept slug`);
			}
			assertTextPair(concept.labels, `${label}.relatedConcepts`);
		}
	}
	return records;
}

validateIncidentCatalog(incidents);

function searchValue(record) {
	const translations = locales.flatMap((locale) => [
		record.translations[locale].title,
		record.translations[locale].summary,
		record.facts.summary[locale],
		record.analysis[locale],
	]);
	const actors = record.actor.name ? locales.map((locale) => record.actor.name[locale]) : [];
	const taxonomies = [categories, attackTypes, environments, industries].flatMap((taxonomy) =>
		Object.entries(taxonomy)
			.filter(([id]) =>
				[
					...record.categories,
					...record.attackTypes,
					...record.environments,
					...record.industries,
				].includes(id),
			)
			.flatMap(([, labels]) => locales.map((locale) => labels[locale])),
	);
	return [
		record.id,
		record.source.publisher,
		...record.organizations,
		record.region.default,
		record.region.de,
		...record.technologies,
		...record.vulnerabilities.ids,
		...translations,
		...actors,
		...taxonomies,
	]
		.join(' ')
		.normalize('NFKD')
		.replace(/\p{Diacritic}/gu, '')
		.toLocaleLowerCase();
}

export function filterIncidents(records, filters = {}, now = new Date()) {
	const query = String(filters.query ?? '')
		.normalize('NFKD')
		.replace(/\p{Diacritic}/gu, '')
		.toLocaleLowerCase()
		.trim();
	const year = String(filters.year ?? '');
	const from = String(filters.from ?? '');
	const to = String(filters.to ?? '');
	return sortByPublicationDate(
		records.filter((record) => {
			if (!filters.historical && isHistorical(record, now)) return false;
			if (query && !searchValue(record).includes(query)) return false;
			if (filters.category && !record.categories.includes(filters.category)) return false;
			if (filters.attackType && !record.attackTypes.includes(filters.attackType)) return false;
			if (filters.industry && !record.industries.includes(filters.industry)) return false;
			if (filters.technology && !record.technologies.includes(filters.technology)) return false;
			if (filters.publisher && record.source.publisher !== filters.publisher) return false;
			if (year && record.publishedAt.slice(0, 4) !== year) return false;
			if (from && record.publishedAt < from) return false;
			if (to && record.publishedAt > to) return false;
			return true;
		}),
	);
}
