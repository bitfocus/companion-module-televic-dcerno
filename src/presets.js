import { combineRgb } from '@companion-module/base'
import { MicStatus, RecordingMode } from './central-unit.js'

const WHITE = combineRgb(255, 255, 255)
const RED = combineRgb(255, 0, 0)
const GREEN = combineRgb(0, 255, 0)
const BLUE = combineRgb(0, 0, 255)

/**
 * @param {string} label of the connection, for its variables
 * @param {string[]} mics serial numbers
 */
export function getPresets(label, mics) {
	const preset = (name, text, actionId, options, feedbacks) => ({
		type: 'simple',
		name,
		style: { text, size: 18, color: WHITE, bgcolor: 0 },
		steps: [{ down: [{ actionId, options }], up: [] }],
		feedbacks: feedbacks.map(([feedbackId, options, bgcolor]) => ({
			feedbackId,
			options,
			style: { color: WHITE, bgcolor },
		})),
	})
	const serial = { isExpression: true, value: '$(local:serial)' }
	const presets = {
		recording: preset(
			'Start recording, and show the recording state',
			`$(${label}:recstat)`,
			'recordingMode',
			{ mode: RecordingMode.Record },
			[
				['recStatus', { status: RecordingMode.Stop }, RED],
				['recStatus', { status: RecordingMode.Record }, GREEN],
				['recStatus', { status: RecordingMode.Pause }, BLUE],
			],
		),
	}
	const structure = [{ id: 'recording', name: 'Recording', definitions: ['recording'] }]
	if (mics.length) {
		presets.mic = {
			...preset(
				'Toggle a microphone, and show its status',
				`$(local:serial)\\n$(${label}:micstatus_$(local:serial))`,
				'setStatus',
				{ serial, status: MicStatus.Toggle },
				[
					['micStatus', { serial, status: MicStatus.On }, RED],
					['micStatus', { serial, status: MicStatus.Request }, GREEN],
					['micStatus', { serial, status: MicStatus.Off }, BLUE],
				],
			),
			localVariables: [{ variableType: 'simple', variableName: 'serial', startupValue: mics[0] }],
		}
		structure.unshift({
			id: 'mics',
			name: 'Mics',
			definitions: [
				{
					id: 'mics',
					name: 'Toggle a microphone',
					type: 'template',
					presetId: 'mic',
					templateVariableName: 'serial',
					templateValues: mics.map((mic) => ({ name: `Microphone ${mic}`, value: mic })),
				},
			],
		})
	}
	return { structure, presets }
}
