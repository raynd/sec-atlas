import type { APIRoute } from 'astro';
import { getAlerts } from '../../lib/security-alerts';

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
