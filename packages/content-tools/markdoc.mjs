import { component, defineMarkdocConfig, Markdoc, nodes } from '@astrojs/markdoc/config';
import starlightMarkdoc, { StarlightMarkdocPreset } from '@astrojs/starlight-markdoc';
import { apps } from '@secatlas/ui/navigation';
import { evidence, patterns } from '@secatlas/ui/patterns';
import { resolveLink } from './routes.mjs';

function transformLink(node, config) {
	const attributes = node.transformAttributes(config);
	if (typeof attributes.href === 'string') {
		attributes.href = resolveLink(attributes.href, process.env.NODE_ENV === 'development');
	}
	const render = node.type === 'tag' ? config.tags[node.tag].render : 'a';
	return new Markdoc.Tag(render, attributes, node.transformChildren(config));
}

const requiredText = { type: String, required: true };
const optionalText = { type: String, required: false };
const panels = Object.fromEntries(
	Object.keys(patterns)
		.filter((kind) => kind !== 'incident-reference')
		.map((kind) => [
			kind,
			{
				render: component('@secatlas/ui/components/markdoc/SemanticCard.astro'),
				attributes: { title: optionalText, description: optionalText },
				transform(node, config) {
					return new Markdoc.Tag(
						config.tags[node.tag].render,
						{ ...node.transformAttributes(config), kind: node.tag },
						node.transformChildren(config),
					);
				},
			},
		]),
);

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
		...panels,
		'do-dont': {
			render: component('@secatlas/ui/components/markdoc/DoAndDont.astro'),
			attributes: { do: requiredText, avoid: requiredText },
			selfClosing: true,
		},
		'incident-reference': {
			render: component('@secatlas/ui/components/markdoc/IncidentReference.astro'),
			attributes: {
				title: requiredText,
				category: requiredText,
				organisation: requiredText,
				sector: requiredText,
				impact: requiredText,
			},
		},
		evidence: {
			render: component('@secatlas/ui/components/markdoc/Evidence.astro'),
			attributes: {
				kind: { ...requiredText, matches: Object.keys(evidence) },
				date: optionalText,
				confidence: optionalText,
			},
		},
		'app-card': {
			render: component('@secatlas/ui/components/AppCard.astro'),
			attributes: {
				id: {
					...requiredText,
					matches: Object.values(apps)
						.filter((app) => app.visible)
						.map((app) => app.id),
				},
			},
			selfClosing: true,
		},
		'external-resource': {
			render: component('@secatlas/ui/components/markdoc/ExternalResourceCard.astro'),
			attributes: { href: requiredText, title: requiredText, description: optionalText },
			selfClosing: true,
		},
		'palette-guide': {
			render: component('@secatlas/ui/components/markdoc/PaletteGuide.astro'),
			selfClosing: true,
		},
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
