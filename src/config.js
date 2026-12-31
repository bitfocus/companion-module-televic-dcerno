export const DEFAULT_PORT = 5011

export function getConfigFields() {
	return [
		{
			type: 'textinput',
			id: 'host',
			label: 'Address of the D-Cerno central unit',
			width: 8,
			default: '',
			minLength: 1,
		},
	]
}
