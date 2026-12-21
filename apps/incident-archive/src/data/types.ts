export type IncidentLocale = 'default' | 'de';

export interface LocalizedText {
	default: string;
	de: string;
}

export interface IncidentSource {
	publisher: string;
	title: string;
	url: string;
	publishedAt: string;
	updatedAt?: string;
}

export interface IncidentReference {
	publisher: string;
	title: string;
	url: string;
	publishedAt?: string;
}

export interface Incident {
	id: string;
	slug: string;
	featured: boolean;
	historical: boolean;
	historicalNote: LocalizedText | null;
	publishedAt: string;
	lastUpdatedAt?: string;
	incidentPeriod:
		| { status: 'unknown'; start: null; end: null }
		| { status: 'known' | 'approximate'; start: string; end: string | null };
	source: IncidentSource;
	references: IncidentReference[];
	organizations: string[];
	region: LocalizedText;
	categories: string[];
	attackTypes: string[];
	environments: string[];
	industries: string[];
	technologies: string[];
	vulnerabilities: {
		status: 'identified' | 'none-identified' | 'not-disclosed' | 'not-applicable';
		ids: string[];
	};
	actor: {
		status: 'company-attributed' | 'government-attributed' | 'reported' | 'disputed' | 'unknown';
		name: LocalizedText | null;
		note: LocalizedText;
	};
	attackVector: {
		status: 'confirmed' | 'reported' | 'disputed' | 'not-disclosed' | 'not-applicable' | 'unknown';
		text: LocalizedText;
	};
	facts: {
		summary: LocalizedText;
		impact?: LocalizedText;
		response?: LocalizedText;
		timeline?: Array<{ date: string; text: LocalizedText }>;
	};
	controlFindings?: Array<{ kind: 'reported' | 'editorial'; text: LocalizedText }>;
	analysis: LocalizedText;
	lessons?: LocalizedText[];
	defenses?: LocalizedText[];
	relatedConcepts?: Array<{ slug: string; appId: string; labels: LocalizedText }>;
	verification: { status: 'source-checked'; checkedOn: string };
	translations: Record<
		IncidentLocale,
		{
			title: string;
			summary: string;
			historicalNotice: string;
		}
	>;
}
