import type { Incident } from './types';

export declare const incidents: Incident[];
export declare function validateIncidentCatalog(records: Incident[]): Incident[];
export declare function publicationCutoff(now?: Date, years?: number): string;
export declare function isDefaultRecent(record: Incident, now?: Date): boolean;
export declare function isHistorical(record: Incident, now?: Date): boolean;
export declare function sortByPublicationDate(records: Incident[]): Incident[];
