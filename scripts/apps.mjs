import { execFileSync } from 'node:child_process';
import { apps, origin, projectBase } from '../packages/ui/navigation.mjs';

const [command, target = 'portal'] = process.argv.slice(2);
const ids = Object.keys(apps);
if (target !== 'all' && !ids.includes(target)) {
	throw new Error(`Choose an app: ${ids.join(', ')} or all`);
}
const selected = target === 'all' ? ids : [target];

if (['manifest', 'test'].includes(command)) {
	const { inventory } = await import('../packages/content-tools/inventory.mjs');
	const applications = await Promise.all(selected.map(inventory));
	if (command === 'manifest') {
		console.log(JSON.stringify({ origin, projectBase, applications }));
	} else {
		for (const app of applications) console.log(`${app.id}: ${app.pages.length} localized pages`);
	}
} else {
	const commands = {
		dev: ['dev', '--background'],
		stop: ['dev', 'stop'],
		status: ['dev', 'status'],
		logs: ['dev', 'logs'],
		build: ['build'],
	};
	if (!Object.hasOwn(commands, command)) throw new Error(`Unknown command: ${command}`);
	for (const id of selected) {
		execFileSync(
			'pnpm',
			['--filter', `@secatlas/${id}`, '--fail-if-no-match', ...commands[command]],
			{
				stdio: 'inherit',
			},
		);
	}
}
