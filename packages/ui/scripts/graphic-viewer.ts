const enlargedWidth =
	'max(var(--sa-graphic-min-size), min(100%, calc(var(--graphic-source-width) * var(--sa-graphic-scale))))';

export function moveDiagramToViewer(svg: SVGSVGElement, stage: HTMLElement): () => void {
	const placeholder = document.createElement('span');
	const style = svg.getAttribute('style');
	const bounds = svg.getBoundingClientRect();
	placeholder.setAttribute('aria-hidden', 'true');
	placeholder.style.width = `${bounds.width}px`;
	placeholder.style.height = `${bounds.height}px`;
	placeholder.style.flexShrink = '0';
	stage.style.setProperty('--graphic-source-width', `${bounds.width}px`);
	svg.replaceWith(placeholder);
	stage.replaceChildren(svg);
	stage.scrollTop = 0;
	stage.scrollLeft = 0;
	svg.style.maxWidth = 'none';
	svg.style.width = enlargedWidth;
	svg.style.height = 'auto';

	return () => {
		if (style === null) svg.removeAttribute('style');
		else svg.setAttribute('style', style);
		if (placeholder.isConnected) placeholder.replaceWith(svg);
		else svg.remove();
	};
}

const dialog = document.querySelector<HTMLDialogElement>('[data-graphic-viewer]');
const content = document.querySelector<HTMLElement>('.sl-markdown-content');
const stage = dialog?.querySelector<HTMLElement>('[data-graphic-stage]');

if (dialog && content && stage && typeof dialog.showModal === 'function') {
	let restore: (() => void) | undefined;
	let activeDiagram: HTMLElement | undefined;

	dialog.addEventListener('close', () => {
		restore?.();
		restore = undefined;
		activeDiagram = undefined;
		stage.replaceChildren();
	});

	if (!('closedBy' in HTMLDialogElement.prototype)) {
		const outside = (event: PointerEvent) => {
			const rect = dialog.getBoundingClientRect();
			return (
				event.clientX < rect.left ||
				event.clientX > rect.right ||
				event.clientY < rect.top ||
				event.clientY > rect.bottom
			);
		};
		let pressedOutside = false;
		dialog.addEventListener('pointerdown', (event) => {
			pressedOutside = outside(event);
		});
		dialog.addEventListener('pointerup', (event) => {
			if (pressedOutside && outside(event)) dialog.close();
			pressedOutside = false;
		});
	}

	const createButton = (label: string, detail: string) => {
		const button = document.createElement('button');
		button.type = 'button';
		button.className = 'graphic-viewer__trigger';
		button.textContent = label;
		button.setAttribute('aria-label', `${label}: ${detail}`);
		return button;
	};

	content.querySelectorAll<HTMLElement>('pre.mermaid').forEach((diagram, index) => {
		const button = createButton(dialog.dataset.enlargeDiagram ?? '', String(index + 1));
		button.hidden = true;
		diagram.insertAdjacentElement('afterend', button);

		const updateAvailability = () => {
			const svg = diagram.querySelector<SVGSVGElement>('svg');
			if (svg && dialog.open && activeDiagram === diagram) {
				const { scrollTop, scrollLeft } = stage;
				restore?.();
				restore = moveDiagramToViewer(svg, stage);
				stage.scrollTop = scrollTop;
				stage.scrollLeft = scrollLeft;
			}
			button.hidden = !svg && !(dialog.open && activeDiagram === diagram);
		};
		new MutationObserver(updateAvailability).observe(diagram, { childList: true });
		updateAvailability();

		button.addEventListener('click', () => {
			const svg = diagram.querySelector<SVGSVGElement>('svg');
			if (!svg || dialog.open) return;
			activeDiagram = diagram;
			restore = moveDiagramToViewer(svg, stage);
			try {
				dialog.showModal();
			} catch (error) {
				restore();
				restore = undefined;
				activeDiagram = undefined;
				throw error;
			}
		});
		diagram.addEventListener('click', (event) => {
			if (event.target instanceof Element && event.target.closest('a, button')) return;
			if (window.getSelection()?.isCollapsed === false || button.hidden) return;
			button.focus({ preventScroll: true });
			button.click();
		});
	});

	content.querySelectorAll<HTMLImageElement>('img').forEach((image, index) => {
		if (image.getAttribute('alt') === '' || image.closest('pre.mermaid, button')) return;
		const label = dialog.dataset.enlargeImage ?? '';
		const button = createButton(label, image.alt || String(index + 1));
		const link = image.closest('a');
		const anchor = link ?? image.closest('picture') ?? image;
		anchor.insertAdjacentElement('afterend', button);

		button.addEventListener('click', () => {
			if (dialog.open) return;
			const source = image.closest('picture') ?? image;
			const copy = source.cloneNode(true);
			if (!(copy instanceof HTMLImageElement || copy instanceof HTMLPictureElement)) {
				throw new Error('Unable to copy the image for the graphic viewer.');
			}
			copy.removeAttribute('id');
			const clonedImage = copy instanceof HTMLImageElement ? copy : copy.querySelector('img');
			if (!clonedImage) throw new Error('The graphic viewer image is missing.');
			clonedImage.removeAttribute('id');
			clonedImage.removeAttribute('loading');
			clonedImage.style.maxWidth = 'none';
			clonedImage.style.width = enlargedWidth;
			clonedImage.style.height = 'auto';
			stage.style.setProperty('--graphic-source-width', `${image.getBoundingClientRect().width}px`);
			stage.replaceChildren(copy);
			stage.scrollTop = 0;
			stage.scrollLeft = 0;
			dialog.showModal();
		});
		if (!link) {
			image.dataset.graphicZoom = '';
			image.addEventListener('click', () => {
				button.focus({ preventScroll: true });
				button.click();
			});
		}
	});
}
