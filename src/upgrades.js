import { RecordingMode } from './central-unit.js'

// Companion counts how many of these have run, so only ever append to this list
export const UpgradeScripts = [
	// 2.0.0: logging was a setting, and the recording preset had an option that the action doesn't know
	(_context, { config, actions }) => {
		const result = { updatedConfig: null, updatedActions: [], updatedFeedbacks: [] }
		if (config && 'verbose' in config) {
			delete config.verbose
			result.updatedConfig = config
		}
		for (const action of actions) {
			if (action.actionId !== 'recordingMode' || action.options.mode) continue
			action.options = { mode: action.options.status ?? { isExpression: false, value: RecordingMode.Record } }
			result.updatedActions.push(action)
		}
		return result
	},
]
