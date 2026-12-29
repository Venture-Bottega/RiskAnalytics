import test from 'node:test'
import assert from 'node:assert/strict'
import { level, showValue } from '../src/utils/describe.js'

test('values read naturally', () => {
    assert.equal(showValue({ key: 'wildfireExposure', value: 1214, score: 4 }), '1.214 ettari')
    assert.equal(showValue({ key: 'wildfireExposure', value: 0 }), 'nessuno dal 2016')
    assert.equal(showValue({ key: 'populationVulnerability', value: 28.6 }), '28,6% oltre i 64 anni')
    assert.equal(showValue({ key: 'emergencyCoverage', value: 27, note: 'Avezzano' }), '27 minuti, Avezzano')
    assert.equal(showValue({ key: 'emergencyCoverage', value: 1, note: 'Avezzano' }), '1 minuto, Avezzano')
    assert.equal(showValue({ key: 'emergencyCoverage', value: 0, note: 'Avezzano' }), 'nel comune')
    assert.equal(showValue({ key: 'seismicHazard', note: 'Zone 2B', value: 75 }), 'zona 2B, rischio alto')
    assert.equal(showValue({ key: 'seismicHazard', note: 'Zone 2A-3A-3B', value: 75 }), 'zona 2A-3A-3B, rischio alto')
    assert.equal(showValue({ key: 'floodLandslide', value: 40.8 }), 'indice 40,8')
})
test('priority relative to the comuni on the map', () => {
    assert.equal(level(69.5, 14.5, 69.5).label, 'Priorità molto alta')
    assert.equal(level(14.5, 14.5, 69.5).label, 'Priorità bassa')
})
