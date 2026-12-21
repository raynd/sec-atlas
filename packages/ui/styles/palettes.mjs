export const palettes = {
	indigo: {
		light: { subtle: '#eef0ff', border: '#797fbe', primary: '#4146ae', hover: '#2c317e' },
		dark: { subtle: '#242747', border: '#777eca', primary: '#b7bdff', hover: '#dce0ff' },
	},
	teal: {
		light: { subtle: '#e1f6f3', border: '#48968f', primary: '#006961', hover: '#004b48' },
		dark: { subtle: '#123836', border: '#489b92', primary: '#70dfce', hover: '#b0f5e9' },
	},
	violet: {
		light: { subtle: '#f3eeff', border: '#8e75bd', primary: '#6a36ad', hover: '#49257c' },
		dark: { subtle: '#322448', border: '#9874c6', primary: '#d1afff', hover: '#e9d6ff' },
	},
	amber: {
		light: { subtle: '#fff3d8', border: '#b18035', primary: '#884a00', hover: '#603400' },
		dark: { subtle: '#402d16', border: '#bb873b', primary: '#ffc469', hover: '#ffe0a6' },
	},
	rose: {
		light: { subtle: '#ffedf2', border: '#c3738e', primary: '#a32e53', hover: '#762039' },
		dark: { subtle: '#432432', border: '#c16b88', primary: '#ffaac4', hover: '#ffd5e1' },
	},
	green: {
		light: { subtle: '#e7f6ea', border: '#639568', primary: '#246935', hover: '#194a26' },
		dark: { subtle: '#183522', border: '#61a572', primary: '#8de4a5', hover: '#c1f4ce' },
	},
	'slate-blue': {
		light: { subtle: '#ebf1fb', border: '#7085ab', primary: '#385581', hover: '#243d66' },
		dark: { subtle: '#1e3049', border: '#7595c1', primary: '#a7cafa', hover: '#d0e4ff' },
	},
	cobalt: {
		light: { subtle: '#eaf2f8', border: '#63849d', primary: '#315f7d', hover: '#22455e' },
		dark: { subtle: '#1c2d39', border: '#719bb5', primary: '#aed8ef', hover: '#d2ebf8' },
	},
};

/** @param {keyof typeof palettes} name */
export function paletteStyle(name) {
	return Object.entries(palettes[name])
		.flatMap(([mode, colors]) =>
			Object.entries(colors).map(([role, color]) => `--sa-${mode}-${role}:${color}`),
		)
		.join(';');
}
