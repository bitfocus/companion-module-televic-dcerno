import { MAX_VOLUME, MicStatus, RecordingMode } from './central-unit.js'
import { micOption, serialOf } from './mics.js'

/** @param {string[]} mics serial numbers */
export function getActions(instance, mics) {
	const dropdown = (id, label, initial, choices) => ({
		type: 'dropdown',
		id,
		label,
		default: initial,
		choices: Object.entries(choices).map(([name, value]) => ({ id: value, label: name })),
	})
	const number = (id, label, initial, max) => ({
		type: 'number',
		id,
		label,
		default: initial,
		min: 0,
		max,
		range: true,
	})
	const volume = (output, name) => ({
		name,
		options: [number('vol', `Volume (0 - ${MAX_VOLUME})`, 10, MAX_VOLUME)],
		callback: ({ options }) => instance.device?.setVolume(output, options.vol),
	})
	const step = (output, name, amount) => ({
		name,
		options: [],
		callback: () => instance.device?.changeVolume(output, amount),
	})
	return {
		setStatus: {
			name: 'Set Microphone Status',
			options: [micOption(mics), dropdown('status', 'Status', MicStatus.Off, MicStatus)],
			callback: ({ options }) => {
				const serial = serialOf(options)
				if (serial) instance.device?.setMic(serial, options.status)
				else instance.log('warn', 'No microphone is selected')
			},
		},
		setAll: {
			name: 'Turn Off All Microphones (Except Chairmen)',
			options: [],
			callback: () => instance.device?.setMic(0, MicStatus.Off),
		},
		recordingMode: {
			name: 'Start/Stop/Pause Recording',
			options: [dropdown('mode', 'Mode', RecordingMode.Record, RecordingMode)],
			callback: ({ options }) => instance.device?.setRecording(options.mode),
		},
		conferenceMode: {
			name: 'Set Conference Mode',
			options: [
				dropdown('mmo', 'Microphone Mode', 1, { Operator: 0, 'Direct Speak': 1, 'Group Request': 2 }),
				dropdown('mat', 'Activation Type', 1, { None: 0, Toggle: 1, Push: 2, Vox: 4 }),
			],
			callback: ({ options }) => instance.device?.setConferenceMode(options.mmo, options.mat),
		},
		setLoudspeakerVolume: volume('lsvol', 'Set Loudspeaker Volume'),
		setLoudspeakerVolumeUp: step('lsvol', 'Loudspeaker Volume Up', 1),
		setLoudspeakerVolumeDown: step('lsvol', 'Loudspeaker Volume Down', -1),
		setHeadphoneVolume: volume('hpvol', 'Set Headphone Volume'),
		setHeadphoneVolumeUp: step('hpvol', 'Headphone Volume Up', 1),
		setHeadphoneVolumeDown: step('hpvol', 'Headphone Volume Down', -1),
		setMaxOpenMicrophones: {
			name: 'Set Max Open Microphones',
			options: [number('max', 'Max Number (0 - 8)', 5, 8)],
			callback: ({ options }) => instance.device?.setMaxOpenMics(options.max),
		},
	}
}
