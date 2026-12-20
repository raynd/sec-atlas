import { component, defineMarkdocConfig, Markdoc, nodes } from '@astrojs/markdoc/config';
import starlightMarkdoc, { StarlightMarkdocPreset } from '@astrojs/starlight-markdoc';
import { resolveLink } from './routes.mjs';

function transformLink(node, config) {
	const attributes = node.transformAttributes(config);
	if (typeof attributes.href === 'string') {
		attributes.href = resolveLink(attributes.href, process.env.NODE_ENV === 'development');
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
			render: component('@secatlas/ui/components/markdoc/Fence.astro'),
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
			render: component('@secatlas/ui/components/markdoc/RelatedConcepts.astro'),
			attributes: { title: { type: String, required: true } },
		},
		'knowledge-answer': {
			render: component('@secatlas/ui/components/markdoc/KnowledgeAnswer.astro'),
			attributes: { choice: { type: String, required: true } },
		},
		'security-alerts': {
			render: component('@secatlas/ui/components/markdoc/SecurityAlerts.astro'),
			selfClosing: true,
		},
		severity: {
			render: component('@secatlas/ui/components/markdoc/Severity.astro'),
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
	},
});
