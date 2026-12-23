/** @typedef {import('./types').LocalizedText} LocalizedText */

/** @type {Record<string, LocalizedText>} */
export const categories = {
	ransomware: { en: 'Ransomware', de: 'Ransomware' },
	'data-breach': { en: 'Data breach or leak', de: 'Datenpanne oder Datenabfluss' },
	'supply-chain': { en: 'Supply-chain compromise', de: 'Kompromittierung der Lieferkette' },
	cloud: { en: 'Cloud security incident', de: 'Cloud-Sicherheitsvorfall' },
	'network-intrusion': { en: 'Network intrusion', de: 'Netzwerkeinbruch' },
	'zero-day': { en: 'Zero-day exploitation', de: 'Zero-Day-Ausnutzung' },
	'vulnerability-exploitation': {
		en: 'Vulnerability exploitation',
		de: 'Ausnutzung einer Schwachstelle',
	},
	'phishing-social-engineering': {
		en: 'Phishing or social engineering',
		de: 'Phishing oder Social Engineering',
	},
	'business-email-compromise': {
		en: 'Business email compromise',
		de: 'Kompromittierung von Geschäfts-E-Mails',
	},
	espionage: { en: 'Espionage campaign', de: 'Spionagekampagne' },
	'critical-infrastructure': { en: 'Critical infrastructure', de: 'Kritische Infrastruktur' },
	'ot-industrial': { en: 'Industrial and OT security', de: 'Industrie- und OT-Sicherheit' },
	'ddos-disruption': { en: 'DDoS or service disruption', de: 'DDoS oder Dienstausfall' },
	'malware-destructive': {
		en: 'Malware or destructive attack',
		de: 'Malware oder destruktiver Angriff',
	},
	'identity-access': {
		en: 'Identity and access compromise',
		de: 'Kompromittierung von Identitäten und Zugriffen',
	},
	'insider-threat': { en: 'Insider threat', de: 'Insider-Bedrohung' },
	'ai-related': { en: 'AI-related security incident', de: 'KI-bezogener Sicherheitsvorfall' },
	'software-update-failure': {
		en: 'Software update failure (not a cyberattack)',
		de: 'Fehlerhaftes Softwareupdate (kein Cyberangriff)',
	},
};

/** @type {Record<string, LocalizedText>} */
export const attackTypes = {
	'credential-compromise': {
		en: 'Compromised credentials',
		de: 'Kompromittierte Zugangsdaten',
	},
	'data-exfiltration': { en: 'Data exfiltration', de: 'Datenexfiltration' },
	'destructive-malware': { en: 'Destructive malware', de: 'Destruktive Malware' },
	'espionage-intrusion': { en: 'Espionage intrusion', de: 'Spionageeinbruch' },
	'mass-exploitation': { en: 'Mass exploitation', de: 'Massenhafte Ausnutzung' },
	'malicious-action': { en: 'Malicious CI action', de: 'Bösartige CI-Action' },
	'ransomware-deployment': { en: 'Ransomware deployment', de: 'Einsatz von Ransomware' },
	'software-update-failure': {
		en: 'Faulty security-software update',
		de: 'Fehlerhaftes Update einer Sicherheitssoftware',
	},
	'unknown-vector': {
		en: 'Technical entry point not disclosed',
		de: 'Technischer Zugangsweg nicht offengelegt',
	},
	'worm-propagation': { en: 'Self-propagating malware', de: 'Selbstverbreitende Malware' },
};

/** @type {Record<string, LocalizedText>} */
export const environments = {
	'enterprise-it': { en: 'Enterprise IT', de: 'Unternehmens-IT' },
	cloud: { en: 'Cloud services', de: 'Cloud-Dienste' },
	'web-applications': { en: 'Web applications', de: 'Webanwendungen' },
	endpoints: { en: 'Endpoints', de: 'Endgeräte' },
	networks: { en: 'Networks', de: 'Netzwerke' },
	'ot-industrial': { en: 'OT and industrial systems', de: 'OT- und Industriesysteme' },
	iot: { en: 'IoT devices', de: 'IoT-Geräte' },
	'identity-infrastructure': { en: 'Identity infrastructure', de: 'Identitätsinfrastruktur' },
	'critical-infrastructure': { en: 'Critical infrastructure', de: 'Kritische Infrastruktur' },
	'public-sector': { en: 'Public sector', de: 'Öffentlicher Sektor' },
	healthcare: { en: 'Healthcare', de: 'Gesundheitswesen' },
	'financial-services': { en: 'Financial services', de: 'Finanzdienstleistungen' },
};

/** @type {Record<string, LocalizedText>} */
export const industries = {
	'cross-industry': { en: 'Multiple industries', de: 'Mehrere Branchen' },
	energy: { en: 'Energy', de: 'Energie' },
	'financial-services': { en: 'Financial services', de: 'Finanzdienstleistungen' },
	government: { en: 'Government', de: 'Regierung' },
	healthcare: { en: 'Healthcare', de: 'Gesundheitswesen' },
	hospitality: { en: 'Hospitality and leisure', de: 'Gastgewerbe und Freizeit' },
	pharmaceuticals: { en: 'Pharmaceuticals', de: 'Pharmaindustrie' },
	retail: { en: 'Retail', de: 'Einzelhandel' },
	technology: { en: 'Technology', de: 'Technologie' },
	telecommunications: { en: 'Telecommunications', de: 'Telekommunikation' },
	transportation: { en: 'Transportation', de: 'Transport' },
};
