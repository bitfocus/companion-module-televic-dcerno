import { combineRgb } from '@companion-module/base'
import { RecordingMode } from './central-unit.js'
import { micOption, serialOf } from './mics.js'

const DEFAULT_STYLE = { color: combineRgb(255, 255, 255), bgcolor: combineRgb(255, 0, 0) }

/** @param {string[]} mics serial numbers */
export function getFeedbacks(instance, mics) {
	return {
		micStatus: {
			type: 'boolean',
			name: 'Show Mic Status On Button',
			description: 'True while the microphone has the chosen status',
			defaultStyle: DEFAULT_STYLE,
			options: [
				micOption(mics),
				{
					type: 'dropdown',
					id: 'status',
					label: 'Status',
					default: 0,
					choices: [
						{ id: 0, label: 'Off' },
						{ id: 1, label: 'On' },
						{ id: 2, label: 'Pending' },
					],
				},
			],
			callback: ({ options }) => instance.device?.mics.get(serialOf(options)) === Number(options.status),
		},
		recStatus: {
			type: 'boolean',
			name: 'Show Recording Status On Button',
			description: 'True while the recording has the chosen status',
			defaultStyle: DEFAULT_STYLE,
			options: [
				{
					type: 'dropdown',
					id: 'status',
					label: 'Status',
					default: RecordingMode.Record,
					choices: [
						{ id: RecordingMode.Stop, label: 'Stopped' },
						{ id: RecordingMode.Record, label: 'Recording' },
						{ id: RecordingMode.Pause, label: 'Paused' },
					],
				},
			],
			callback: ({ options }) => Number(instance.device?.state.recstat) === Number(options.status),
		},
	}
}
