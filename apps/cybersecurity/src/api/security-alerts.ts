import type { APIRoute } from 'astro';
// The alerts service is a pure data module shared across the site (the portal
// snapshot generator and tests import it too); it has no app-specific deps.
import { getAlerts } from '../../../portal/src/lib/security-alerts';

export const prerender = false;

export const GET: APIRoute = async () => {
	try {
		const alerts = await getAlerts();
		return Response.json(alerts, { headers: { 'Cache-Control': 'no-store' } });
	} catch {
		return Response.json(
			{ error: 'Security alerts are temporarily unavailable.' },
			{ status: 503, headers: { 'Cache-Control': 'no-store', 'Retry-After': '300' } },
		);
	}
};
