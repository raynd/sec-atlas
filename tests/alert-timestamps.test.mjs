import assert from 'node:assert/strict';
import test from 'node:test';
import { formatAlertTimestamp } from '../packages/ui/scripts/format-alert-timestamp.ts';

test('formats alert timestamps in the page language and viewer time zone', () => {
	const previous = process.env.TZ;
	try {
		process.env.TZ = 'UTC';
		const english = formatAlertTimestamp('2026-12-15T12:34:00Z', 'en-GB');
		const german = formatAlertTimestamp('2026-12-15T12:34:00Z', 'de-DE');
		assert.match(english, /Dec/);
		assert.match(german, /Dez/);
		assert.match(english, /12:34/);
		assert.match(german, /12:34/);
		assert.match(english, /UTC/);

		process.env.TZ = 'America/New_York';
		assert.match(formatAlertTimestamp('2026-12-15T12:34:00Z', 'en-GB'), /07:34/);
	} finally {
		if (previous === undefined) delete process.env.TZ;
		else process.env.TZ = previous;
	}
});

test('rejects invalid alert timestamps', () => {
	assert.throws(() => formatAlertTimestamp('invalid', 'en'), RangeError);
});
