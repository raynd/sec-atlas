import type { Incident } from './types';

export interface IncidentFilters {
	query?: string;
	year?: string;
	from?: string;
	to?: string;
	category?: string;
	attackType?: string;
	industry?: string;
	technology?: string;
	publisher?: string;
	includeHistorical?: boolean;
}

export declare function filterIncidents<T extends Incident & { searchable?: string; publisher?: string }>(
	records: T[],
	filters?: IncidentFilters,
	now?: Date,
): T[];
