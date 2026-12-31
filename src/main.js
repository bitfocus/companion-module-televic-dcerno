import { InstanceBase } from '@companion-module/base'
import { getActions } from './actions.js'
import { CentralUnit } from './central-unit.js'
import { DEFAULT_PORT, getConfigFields } from './config.js'
import { getFeedbacks } from './feedbacks.js'
import { getPresets } from './presets.js'
import { UpgradeScripts } from './upgrades.js'
import { getVariableDefinitions, getVariableValues } from './variables.js'

export { UpgradeScripts }

export default class DCernoInstance extends InstanceBase {
	/** @type {CentralUnit | undefined} */
	device

	async init(config) {
		await this.configUpdated(config)
	}

	async configUpdated(config) {
		await this.destroy()
		this.device = new CentralUnit(
			{ host: config.host, port: config.port || DEFAULT_PORT },
			{
				onStatus: (status, message) => this.updateStatus(status, message),
				onLog: (level, message) => this.log(level, message),
				onNewMic: () => this.#setDefinitions(),
				onChange: () => this.#showState(),
			},
		)
		this.#setDefinitions()
		this.#showState()
	}

	async destroy() {
		this.device?.destroy()
		this.device = undefined
	}

	getConfigFields() {
		return getConfigFields()
	}

	#setDefinitions() {
		const mics = [...this.device.mics.keys()]
		this.setActionDefinitions(getActions(this, mics))
		this.setFeedbackDefinitions(getFeedbacks(this, mics))
		this.setVariableDefinitions(getVariableDefinitions(mics))
		const { structure, presets } = getPresets(this.label, mics)
		this.setPresetDefinitions(structure, presets)
	}

	#showState() {
		this.setVariableValues(getVariableValues(this.device))
		this.checkFeedbacks('micStatus', 'recStatus')
	}
}
