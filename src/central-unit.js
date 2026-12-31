import { InstanceStatus, TCPHelper } from '@companion-module/base'

const STX = '\x02'
const ETX = '\x03'

export const MicStatus = { Off: 0, On: 1, Request: 2, Toggle: 3 }
export const RecordingMode = { Stop: 1, Record: 2, Pause: 3 }
export const MAX_VOLUME = 24

/** The names that the central unit uses for its settings */
const SETTINGS = ['lsvol', 'hpvol', 'mmo', 'mam', 'recstat']

export class CentralUnit {
	/** @type {Map<string, number>} status of the microphones by serial number */
	mics = new Map()
	/** @type {Record<string, string | number | undefined>} */
	state = { inf: 'Connecting to Central Unit...' }

	#tcp
	#events
	#decoder = new TextDecoder()
	#received = ''
	#packetId = 0

	/**
	 * @param {{ host: string, port: number }} options
	 * @param {{ onStatus: Function, onLog: Function, onChange: Function, onNewMic: Function }} events
	 */
	constructor({ host, port }, events) {
		this.#events = events
		if (!host) {
			events.onStatus(InstanceStatus.BadConfig, 'Enter the address of the central unit')
			return
		}
		events.onStatus(InstanceStatus.Connecting)
		this.#tcp = new TCPHelper(host, port)
		this.#tcp.on('status_change', (status, message) => events.onStatus(status, message))
		this.#tcp.on('error', (err) => {
			events.onLog('debug', `Network error: ${err.message}`)
			this.state.inf = 'Error - See Log'
			events.onChange()
		})
		this.#tcp.on('connect', () => this.#connected())
		this.#tcp.on('data', (data) => this.#receive(this.#decoder.decode(data, { stream: true })))
	}

	destroy() {
		this.#tcp?.destroy()
	}

	/** @param {string | 0} serial of a microphone, or 0 for all of them except the chairmen */
	setMic(serial, status) {
		// The unit expects text for a single microphone and a number for all of them
		this.#send('set', { nam: 'smicstat', uid: serial, stat: serial === 0 ? status : String(status) })
	}

	setRecording(mode) {
		this.#send('set', { nam: 'srecstat', stat: String(mode) })
	}

	setConferenceMode(mode, activation) {
		this.#send('set', { nam: 'smmo', mmo: mode, mio: 0, mat: activation })
	}

	setMaxOpenMics(count) {
		this.#send('set', { nam: 'smam', mam: count })
	}

	/** @param {'lsvol' | 'hpvol'} output */
	setVolume(output, volume) {
		this.#send('set', { nam: `s${output}`, vol: volume })
	}

	/** @param {'lsvol' | 'hpvol'} output */
	changeVolume(output, step) {
		const current = this.state[output]
		if (current === undefined) {
			this.#events.onLog('warn', 'The current volume is not known yet')
			return
		}
		this.setVolume(output, Math.min(MAX_VOLUME, Math.max(0, Number(current) + step)))
	}

	#connected() {
		this.#received = ''
		this.#decoder = new TextDecoder()
		this.#send('con', { typ: 'CoCon', nam: 'CoCon Emulator', ver: '0.01', inf: '', svr: 0, tim: '' })
		this.#send('get', { nam: 'gmicstat', uid: 0 })
		for (const nam of ['gmmo', 'gmam', 'glsvol', 'ghpvol', 'grecstat']) this.#send('get', { nam })
	}

	#send(type, body) {
		if (!this.#tcp?.isConnected) {
			this.#events.onLog('warn', 'Not connected, so the command was not sent')
			return
		}
		const packet = buildPacket(type, this.#packetId, body)
		this.#packetId = (this.#packetId + 1) % 10_000
		this.#events.onLog('debug', `Sending: ${packet.slice(1, -1)}`)
		this.#tcp.sendAsync(packet).catch((err) => this.#events.onLog('warn', `Command failed: ${err.message}`))
	}

	#receive(text) {
		const packets = (this.#received + text).split(ETX)
		this.#received = packets.pop()
		for (const packet of packets) {
			this.#events.onLog('debug', `Received: ${packet.replace(STX, '')}`)
			const parsed = parsePacket(packet)
			if (parsed && ['rep', 'evt'].includes(parsed.type)) this.#handle(parsed.body)
		}
	}

	#handle(body) {
		if (body.inf) this.state.inf = body.inf
		if (body.con) {
			for (const key of ['typ', 'nam', 'ver', 'svr']) if (key in body.con) this.state[key] = body.con[key]
		}
		if (body.nam === 'micstat') {
			const serial = String(body.uid).toUpperCase()
			const isNew = !this.mics.has(serial)
			this.mics.set(serial, Number(body.stat))
			if (isNew) this.#events.onNewMic()
		} else if (SETTINGS.includes(body.nam)) {
			if ('vol' in body) this.state[body.nam] = body.vol
			if ('stat' in body) this.state[body.nam] = body.stat
			for (const key of ['mmo', 'mio', 'mat', 'mam']) if (key in body) this.state[key] = body[key]
		}
		this.#events.onChange()
	}
}

/**
 * @param {'con' | 'get' | 'set'} type
 * @param {number} id counts up with every packet
 */
export function buildPacket(type, id, body) {
	const header = [
		type,
		String(id).padStart(4, '0'),
		'02', // Body is JSON
		'1', // Priority, 1 to 9
		'O00000', // From a conference controller
		'C00000', // To the central unit
		'00', // Single frame
		'000', // Room
		'0000', // Length, not used for single frames
	].join('')
	return `${STX}02:${header}:${JSON.stringify(body)}${ETX}`
}

/** @returns {{ type: string, body: any } | undefined} */
export function parsePacket(packet) {
	const text = packet.slice(packet.lastIndexOf(STX) + 1)
	try {
		return { type: text.slice(3, 6), body: JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1)) }
	} catch {
		return undefined
	}
}
