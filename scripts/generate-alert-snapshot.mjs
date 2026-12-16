import { writeFile } from 'node:fs/promises';
import { getAlerts } from '../src/lib/security-alerts.ts';

const feed = await getAlerts();
await writeFile(new URL('../dist/client/security-alerts.json', import.meta.url), `${JSON.stringify(feed)}\n`);
