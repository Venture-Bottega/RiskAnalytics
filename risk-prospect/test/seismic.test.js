import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { DEFAULT_WEIGHTS, computeScore } from '../src/utils/score.js'

const read = p => JSON.parse(readFileSync(new URL(p, import.meta.url)))
const comuni = read('../src/data/lazio_neighborhoods.json')

// Sub-zones and mixed zones ("2B", "1-2A") count as the most severe zone they contain.
const POINTS = { 1: 100, 2: 66, 3: 33, 4: 0 }

test('every comune gets the seismic points of its zone', () => {
    const wrong = comuni.filter(c =>
        c.indicators.find(i => i.key === 'seismicHazard').score !== POINTS[c.infrastructure.seismic_zone[0]])
    assert.equal(wrong.length, 0)
})

test('the published score matches its indicators, in the list and on the map', () => {
    const map = new Map(read('../public/municipalities.geojson').features.map(f => [f.properties.id, f.properties]))
    for (const c of comuni) {
        assert.ok(Math.abs(c.prospectScore - computeScore(c, DEFAULT_WEIGHTS)) < 0.15, c.name)
        assert.equal(map.get(c.id).prospectScore, c.prospectScore, c.name)
    }
})
