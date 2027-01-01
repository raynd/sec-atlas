import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chmodSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';

function runLauncher(t, { args = [], port = '4321', mode = '' } = {}) {
	const dir = mkdtempSync(join(tmpdir(), 'skis-launch-test-'));
	t.after(() => rmSync(dir, { recursive: true, force: true }));
	const log = join(dir, 'commands.log');
	writeFileSync(log, '');
	const commands = {
		docker: `#!/bin/sh
echo "docker $*" >> "$TEST_LOG"
if [ "$MOCK_MODE" = no-daemon ] && [ "$1" = info ]; then exit 1; fi
if [ "$MOCK_MODE" = up-fails ] && [ "\${2:-}" = up ]; then exit 1; fi
`,
		uname: '#!/bin/sh\necho Darwin\n',
		open: '#!/bin/sh\necho "open $*" >> "$TEST_LOG"\n',
	};
	for (const [name, content] of Object.entries(commands)) {
		const path = join(dir, name);
		writeFileSync(path, content);
		chmodSync(path, 0o755);
	}
	const result = spawnSync('/bin/sh', ['scripts/start-docker.sh', ...args], {
		cwd: process.cwd(),
		env: {
			...process.env,
			PATH: `${dir}:/usr/bin:/bin`,
			SKIS_PORT: port,
			TEST_LOG: log,
			MOCK_MODE: mode,
		},
		encoding: 'utf8',
	});
	return { ...result, commands: readFileSync(log, 'utf8') };
}

test('opens the configured URL only after Compose reports healthy', (t) => {
	const result = runLauncher(t, { port: '8080' });
	assert.equal(result.status, 0);
	assert.match(result.commands, /docker compose up --detach --build --wait --wait-timeout 180/);
	assert.match(result.commands, /open http:\/\/127\.0\.0\.1:8080\//);
	assert.ok(result.commands.indexOf('docker compose up') < result.commands.indexOf('open http'));
});

test('supports headless startup', (t) => {
	const result = runLauncher(t, { args: ['--no-open'] });
	assert.equal(result.status, 0);
	assert.doesNotMatch(result.commands, /open http/);
});

test('does not open a browser when Docker or startup fails', (t) => {
	for (const mode of ['no-daemon', 'up-fails']) {
		const result = runLauncher(t, { mode });
		assert.notEqual(result.status, 0);
		assert.doesNotMatch(result.commands, /open http/);
	}
});

test('rejects invalid ports without starting Docker', (t) => {
	for (const port of ['0', '65536', 'not-a-port', '999999999999999999999']) {
		const result = runLauncher(t, { port });
		assert.equal(result.status, 2);
		assert.equal(result.commands, '');
	}
});
