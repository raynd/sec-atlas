/**
 * The AI-assisted content notice is a dismissible banner above the masthead.
 * Its dismissal is remembered in a cookie so the notice stays hidden across
 * pages and returns on its own once the cookie expires.
 *
 * The banner is pinned over the fixed masthead, so the page frame has to be
 * pushed down by however tall it actually renders. That height depends on the
 * locale, the viewport and the reader's text scale, so it is measured rather
 * than assumed: the observed height is written to --sa-notice-height, which
 * every offset in ai-notice.css reads.
 */

const cookieName = 'skis-ai-notice-dismissed';
/** Three days, in seconds. */
const cookieMaxAge = 60 * 60 * 24 * 3;

export function readCookie(name: string): string | null {
	try {
		const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
		return match ? decodeURIComponent(match[1]) : null;
	} catch (error) {
		console.warn('Could not read cookies.', error);
		return null;
	}
}

export function writeCookie(name: string, value: string, maxAge: number): void {
	try {
		// biome-ignore lint/suspicious/noDocumentCookie: the dismissal has to be readable by the server-rendered page on the next navigation, which the async Cookie Store API cannot guarantee.
		document.cookie = `${name}=${encodeURIComponent(value)}; Max-Age=${maxAge}; Path=/; SameSite=Lax`;
	} catch (error) {
		console.warn('Could not write cookie.', error);
	}
}

/**
 * Mirror the banner's rendered height into --sa-notice-height so the masthead,
 * the mobile table of contents and the page frame sit below it.
 */
export function trackNoticeHeight(notice: HTMLElement): void {
	const root = document.documentElement;
	const sync = () => {
		root.style.setProperty('--sa-notice-height', `${notice.offsetHeight}px`);
	};
	sync();
	if (typeof ResizeObserver === 'function') new ResizeObserver(sync).observe(notice);
	else window.addEventListener('resize', sync);
}

const notice = document.querySelector<HTMLElement>('[data-ai-notice]');
const dismiss = notice?.querySelector<HTMLButtonElement>('[data-ai-notice-dismiss]');

if (notice && dismiss) {
	if (readCookie(cookieName) === 'true') {
		notice.hidden = true;
	} else {
		trackNoticeHeight(notice);
		dismiss.addEventListener('click', () => {
			notice.hidden = true;
			document.documentElement.style.removeProperty('--sa-notice-height');
			writeCookie(cookieName, 'true', cookieMaxAge);
		});
	}
}
