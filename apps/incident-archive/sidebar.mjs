import { group } from '@secatlas/config/sidebar';

export const sidebar = [
	group('Incident Archive', { de: 'Vorfallsarchiv' }, [
		'incidents/overview',
		group('Recent incidents', { de: 'Aktuelle Vorfälle' }, [
			'incidents/woolworths-customer-database-2026',
			'incidents/tj-actions-supply-chain-2025',
			'incidents/marks-and-spencer-2025',
			'incidents/salt-typhoon-telecoms-2024',
			'incidents/crowdstrike-outage-2024',
			'incidents/change-healthcare-2024',
			'incidents/microsoft-midnight-blizzard-2024',
			'incidents/mgm-resorts-2023',
			'incidents/okta-support-system-2023',
			'incidents/moveit-transfer-2023',
		]),
		group('Historical cases', { de: 'Historische Fälle' }, [
			'incidents/solarwinds-orion-2020',
			'incidents/notpetya-2017',
			'incidents/wannacry-2017',
		]),
	]),
];
