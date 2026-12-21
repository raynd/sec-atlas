import { fileURLToPath } from 'node:url';
import { component, defineMarkdocConfig } from '@astrojs/markdoc/config';
import shared from '@secatlas/content-tools/markdoc';

const appComponent = (name) =>
	fileURLToPath(new URL(`./src/components/${name}.astro`, import.meta.url));

export default defineMarkdocConfig({
	extends: [shared],
	tags: {
		'incident-archive': {
			render: component(appComponent('IncidentArchive')),
			selfClosing: true,
		},
		'incident-article': {
			render: component(appComponent('IncidentArticle')),
			attributes: { id: { type: String, required: true } },
			selfClosing: true,
		},
	},
});
