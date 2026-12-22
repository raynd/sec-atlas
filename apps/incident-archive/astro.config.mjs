// @ts-check
import { siteConfig } from '@secatlas/config';
import { sidebar } from './sidebar.mjs';

export default siteConfig('incident-archive', sidebar, [
	'./src/styles/incident-archive.css',
	'./src/styles/incident-article.css',
	'./src/styles/incident-card.css',
]);
