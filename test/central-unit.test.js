import assert from 'node:assert/strict'
import { test } from 'node:test'
import { buildPacket, parsePacket } from '../src/central-unit.js'

test('packets have the header of the central unit', () => {
	assert.equal(buildPacket('get', 12, { nam: 'gmmo' }), '\x0202:get0012021O00000C00000000000000:{"nam":"gmmo"}\x03')
})

test('reads packets, and ignores broken ones', () => {
	assert.deepEqual(parsePacket('\x0202:evt0001021C00000O00000000000000:{"nam":"lsvol","vol":7}'), {
		type: 'evt',
		body: { nam: 'lsvol', vol: 7 },
	})
	assert.equal(parsePacket('\x0202:evt0001021C00000O00000000000000:{"nam":'), undefined)
})
