import type { Incident } from './types';

export declare function formatDate(value: string, locale: 'default' | 'de'): string;
export declare function formatMonth(value: string, locale: 'default' | 'de'): string;
export declare function publicationCutoff(now?: Date, years?: number): string;
export declare function isDefaultRecent(record: Incident, now?: Date): boolean;
export declare function isHistorical(record: Incident, now?: Date): boolean;
export declare function sortByPublicationDate(records: Incident[]): Incident[];
