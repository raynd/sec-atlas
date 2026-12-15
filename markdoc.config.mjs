import { defineMarkdocConfig, component } from '@astrojs/markdoc/config';
import starlightMarkdoc, { StarlightMarkdocPreset } from '@astrojs/starlight-markdoc';

export default defineMarkdocConfig({
	extends: [starlightMarkdoc()],
	nodes: {
		// Same attributes as Starlight's fence, but ```mermaid blocks render as diagrams.
		fence: {
			...StarlightMarkdocPreset.nodes.fence,
			render: component('./src/components/markdoc/Fence.astro'),
			attributes: {
				...StarlightMarkdocPreset.nodes.fence.attributes,
				// Allows ```jinja {% process=false %} so template syntax in samples isn't parsed as Markdoc.
				process: { type: Boolean, render: false, default: true },
			},
		},
	},
	tags: {
		'security-alerts': {
			render: component('./src/components/markdoc/SecurityAlerts.astro'),
			selfClosing: true,
		},
		severity: {
			render: component('./src/components/markdoc/Severity.astro'),
			selfClosing: true,
			attributes: {
				level: {
					type: String,
					required: true,
					matches: ['critical', 'high', 'medium', 'low', 'info'],
				},
				label: { type: String, required: false },
			},
		},
		pagemeta: {
			render: component('./src/components/markdoc/PageMeta.astro'),
			selfClosing: true,
			attributes: {
				audience: { type: String, required: false },
				time: { type: String, required: false },
				level: { type: String, required: false },
			},
		},
	},
});
