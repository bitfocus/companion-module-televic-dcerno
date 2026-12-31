/** Serial numbers can be typed in as well, as the list is only known while connected */
export function micOption(mics) {
	return {
		type: 'dropdown',
		id: 'serial',
		label: 'Serial Number',
		default: mics[0] ?? '',
		choices: mics.map((serial) => ({ id: serial, label: serial })),
		allowCustom: true,
	}
}

/** Before any microphone was known, older versions saved -1 */
export function serialOf(options) {
	const serial = String(options.serial ?? '').trim()
	return serial === '-1' ? '' : serial.toUpperCase()
}
