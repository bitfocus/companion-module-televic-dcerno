const MIC_STATUS = ['Off', 'On', 'Pending']
const RECORDING = { 1: 'Stopped', 2: 'Recording', 3: 'Paused' }
const MODES = ['Operator', 'Direct Speak', 'Group Request']
const REQUESTS = [
	'None',
	'Request Allowed',
	'Cancel Request Allowed',
	'Request Allowed, Cancel Request Allowed',
	'Use Override',
]
const ACTIVATION = { 0: 'None', 1: 'Toggle', 2: 'Push', 4: 'Vox' }

/** @param {string[]} mics serial numbers */
export function getVariableDefinitions(mics) {
	return {
		information: { name: 'System Status' },
		type: { name: 'System Type' },
		name: { name: 'System Name' },
		version: { name: 'System Version' },
		svr: { name: 'System SVR' },
		lsvol: { name: 'Loudspeaker Volume' },
		hpvol: { name: 'Headphone Volume' },
		mmo: { name: 'Microphone Mode' },
		mio: { name: 'Microphone Options' },
		mat: { name: 'Activation Type' },
		mam: { name: 'Max Open Microphones' },
		...Object.fromEntries(mics.map((serial) => [`micstatus_${serial}`, { name: `Mic Status ${serial}` }])),
		recstat: { name: 'Recording State' },
	}
}

export function getVariableValues({ state, mics }) {
	return {
		information: state.inf,
		type: state.typ,
		name: state.nam,
		version: state.ver,
		svr: state.svr,
		lsvol: state.lsvol,
		hpvol: state.hpvol,
		mmo: MODES[state.mmo],
		mio: REQUESTS[state.mio] ?? state.mio,
		mat: ACTIVATION[state.mat] ?? state.mat,
		mam: state.mam,
		...Object.fromEntries([...mics].map(([serial, status]) => [`micstatus_${serial}`, MIC_STATUS[status]])),
		recstat: RECORDING[state.recstat],
	}
}
