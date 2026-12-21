/** @typedef {import('./types').LocalizedText} LocalizedText */

/** @type {Record<string, LocalizedText>} */
export const categories = {
	ransomware: { default: 'Ransomware', de: 'Ransomware' },
	'data-breach': { default: 'Data breach or leak', de: 'Datenpanne oder Datenabfluss' },
	'supply-chain': { default: 'Supply-chain compromise', de: 'Kompromittierung der Lieferkette' },
	cloud: { default: 'Cloud security incident', de: 'Cloud-Sicherheitsvorfall' },
	'network-intrusion': { default: 'Network intrusion', de: 'Netzwerkeinbruch' },
	'zero-day': { default: 'Zero-day exploitation', de: 'Zero-Day-Ausnutzung' },
	'vulnerability-exploitation': {
		default: 'Vulnerability exploitation',
		de: 'Ausnutzung einer Schwachstelle',
	},
	'phishing-social-engineering': {
		default: 'Phishing or social engineering',
		de: 'Phishing oder Social Engineering',
	},
	'business-email-compromise': {
		default: 'Business email compromise',
		de: 'Kompromittierung von Geschäfts-E-Mails',
	},
	espionage: { default: 'Espionage campaign', de: 'Spionagekampagne' },
	'critical-infrastructure': { default: 'Critical infrastructure', de: 'Kritische Infrastruktur' },
	'ot-industrial': { default: 'Industrial and OT security', de: 'Industrie- und OT-Sicherheit' },
	'ddos-disruption': { default: 'DDoS or service disruption', de: 'DDoS oder Dienstausfall' },
	'malware-destructive': {
		default: 'Malware or destructive attack',
		de: 'Malware oder destruktiver Angriff',
	},
	'identity-access': {
		default: 'Identity and access compromise',
		de: 'Kompromittierung von Identitäten und Zugriffen',
	},
	'insider-threat': { default: 'Insider threat', de: 'Insider-Bedrohung' },
	'ai-related': { default: 'AI-related security incident', de: 'KI-bezogener Sicherheitsvorfall' },
	'software-update-failure': {
		default: 'Software update failure (not a cyberattack)',
		de: 'Fehlerhaftes Softwareupdate (kein Cyberangriff)',
	},
};

/** @type {Record<string, LocalizedText>} */
export const attackTypes = {
	'credential-compromise': {
		default: 'Compromised credentials',
		de: 'Kompromittierte Zugangsdaten',
	},
	'data-exfiltration': { default: 'Data exfiltration', de: 'Datenexfiltration' },
	'destructive-malware': { default: 'Destructive malware', de: 'Destruktive Malware' },
	'espionage-intrusion': { default: 'Espionage intrusion', de: 'Spionageeinbruch' },
	'mass-exploitation': { default: 'Mass exploitation', de: 'Massenhafte Ausnutzung' },
	'malicious-action': { default: 'Malicious CI action', de: 'Bösartige CI-Action' },
	'ransomware-deployment': { default: 'Ransomware deployment', de: 'Einsatz von Ransomware' },
	'software-update-failure': {
		default: 'Faulty security-software update',
		de: 'Fehlerhaftes Update einer Sicherheitssoftware',
	},
	'unknown-vector': {
		default: 'Technical entry point not disclosed',
		de: 'Technischer Zugangsweg nicht offengelegt',
	},
	'worm-propagation': { default: 'Self-propagating malware', de: 'Selbstverbreitende Malware' },
};

/** @type {Record<string, LocalizedText>} */
export const environments = {
	'enterprise-it': { default: 'Enterprise IT', de: 'Unternehmens-IT' },
	cloud: { default: 'Cloud services', de: 'Cloud-Dienste' },
	'web-applications': { default: 'Web applications', de: 'Webanwendungen' },
	endpoints: { default: 'Endpoints', de: 'Endgeräte' },
	networks: { default: 'Networks', de: 'Netzwerke' },
	'ot-industrial': { default: 'OT and industrial systems', de: 'OT- und Industriesysteme' },
	iot: { default: 'IoT devices', de: 'IoT-Geräte' },
	'identity-infrastructure': { default: 'Identity infrastructure', de: 'Identitätsinfrastruktur' },
	'critical-infrastructure': { default: 'Critical infrastructure', de: 'Kritische Infrastruktur' },
	'public-sector': { default: 'Public sector', de: 'Öffentlicher Sektor' },
	healthcare: { default: 'Healthcare', de: 'Gesundheitswesen' },
	'financial-services': { default: 'Financial services', de: 'Finanzdienstleistungen' },
};

/** @type {Record<string, LocalizedText>} */
export const industries = {
	'cross-industry': { default: 'Multiple industries', de: 'Mehrere Branchen' },
	energy: { default: 'Energy', de: 'Energie' },
	'financial-services': { default: 'Financial services', de: 'Finanzdienstleistungen' },
	government: { default: 'Government', de: 'Regierung' },
	healthcare: { default: 'Healthcare', de: 'Gesundheitswesen' },
	hospitality: { default: 'Hospitality and leisure', de: 'Gastgewerbe und Freizeit' },
	pharmaceuticals: { default: 'Pharmaceuticals', de: 'Pharmaindustrie' },
	retail: { default: 'Retail', de: 'Einzelhandel' },
	technology: { default: 'Technology', de: 'Technologie' },
	telecommunications: { default: 'Telecommunications', de: 'Telekommunikation' },
	transportation: { default: 'Transportation', de: 'Transport' },
};
