import { mkdir, readFile, unlink, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { getAlerts, parseAlertSnapshot } from '../apps/portal/src/lib/security-alerts.ts';

const snapshotPath = 'dist/pages/security-alerts.json';

export async function generateSnapshot({
	fetchAlerts = getAlerts,
	output = snapshotPath,
	cache = '.cache/kev/security-alerts.json',
	now,
} = {}) {
	let feed;
	try {
		feed = parseAlertSnapshot(await fetchAlerts(), now ?? Date.now());
		if (feed.stale) throw new Error('Fresh snapshot is stale');
	} catch (error) {
		console.warn('CISA refresh failed; checking the previous snapshot:', error);
		let cached;
		try {
			cached = await readFile(cache, 'utf8');
		} catch (readError) {
			if (readError.code !== 'ENOENT') throw readError;
		}
		if (cached !== undefined) {
			try {
				feed = { ...parseAlertSnapshot(JSON.parse(cached), now ?? Date.now()), stale: true };
				console.warn(`Reusing last validated snapshot fetched at ${feed.fetchedAt}.`);
			} catch (validationError) {
				console.warn('Previous snapshot is invalid and will not be published:', validationError);
				feed = undefined;
			}
		} else {
			feed = undefined;
		}
	}

	if (!feed) {
		await unlink(output).catch((error) => {
			if (error.code !== 'ENOENT') throw error;
		});
		console.warn('No valid alert snapshot is available; publishing documentation without alerts.');
		return false;
	}
	const json = `${JSON.stringify(feed)}\n`;
	await mkdir(dirname(output), { recursive: true });
	await mkdir(dirname(cache), { recursive: true });
	await writeFile(output, json);
	await writeFile(cache, json);
	return true;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
	if (process.argv[2] === '--check') {
		parseAlertSnapshot(JSON.parse(await readFile(snapshotPath, 'utf8')));
	} else {
		await generateSnapshot();
	}
}
