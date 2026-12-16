import { defineMarkdocConfig, component, Markdoc, nodes } from '@astrojs/markdoc/config';
import starlightMarkdoc, { StarlightMarkdocPreset } from '@astrojs/starlight-markdoc';

function transformLink(node, config) {
	const attributes = node.transformAttributes(config);
	const base = process.env.SECATLAS_PAGES === 'true' ? '/sec-atlas' : '';
	if (base && typeof attributes.href === 'string' && attributes.href.startsWith('/') &&
		!attributes.href.startsWith('//') && attributes.href !== base && !attributes.href.startsWith(`${base}/`)) {
		attributes.href = `${base}${attributes.href}`;
	}
	const render = node.type === 'tag' ? config.tags[node.tag].render : 'a';
	return new Markdoc.Tag(render, attributes, node.transformChildren(config));
}

export default defineMarkdocConfig({
	extends: [starlightMarkdoc()],
	nodes: {
		link: { ...nodes.link, transform: transformLink },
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
		linkbutton: { ...StarlightMarkdocPreset.tags.linkbutton, transform: transformLink },
		linkcard: { ...StarlightMarkdocPreset.tags.linkcard, transform: transformLink },
		'related-concepts': {
			render: component('./src/components/markdoc/RelatedConcepts.astro'),
			attributes: { title: { type: String, required: true } },
		},
		'knowledge-answer': {
			render: component('./src/components/markdoc/KnowledgeAnswer.astro'),
			attributes: { choice: { type: String, required: true } },
		},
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
