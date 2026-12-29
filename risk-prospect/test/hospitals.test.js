import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8')
const comuni = JSON.parse(read('../src/data/lazio_neighborhoods.json'))
const find = name => comuni.find(c => c.name === name)
const coverage = c => c.indicators.find(i => i.key === 'emergencyCoverage')

test('the nearest emergency hospital, also across the border', () => {
    assert.equal(find("L'Aquila").infrastructure.hospital_minutes, 0)
    assert.equal(find('Canistro').infrastructure.hospital_comune, 'Avezzano') // its clinic has no emergency room
    assert.equal(find('Amatrice').infrastructure.hospital_comune, 'Norcia')
    assert.equal(find('Fiumicino').infrastructure.hospital_minutes > 0, true) // only a children's hospital
    const ids = new Set(comuni.map(c => c.id))
    assert.ok(read('../../data/processed/hospital_minutes.csv').trim().split('\n').slice(1)
        .some(row => !ids.has(row.split(',')[3])))
})

test('the Apuane emergency room is in Massa, not at its registered office in Carrara', () => {
    assert.equal(find('Massa').infrastructure.hospital_minutes, 0)
    assert.equal(find('Carrara').infrastructure.hospital_comune, 'Massa')
})

test('every comune matches the source list, 0 points in town and 100 from an hour on', () => {
    const rows = new Map(read('../../data/processed/hospital_minutes.csv').trim().split('\n').slice(1)
        .map(row => row.split(',')).map(r => [r[0], r]))
    assert.equal(rows.size, comuni.length)
    for (const c of comuni) {
        const minutes = Number(rows.get(c.id)[1])
        const ind = coverage(c)
        assert.equal(ind.value, minutes, c.name)
        assert.equal(c.infrastructure.hospital_minutes, minutes, c.name)
        assert.equal(c.infrastructure.hospital_comune, rows.get(c.id)[4], c.name)
        assert.ok(Math.abs(ind.score - Math.min(minutes / 60 * 100, 100)) <= 0.051, c.name)
    }
})

test('total score, order and map agree with the indicators', () => {
    const map = new Map(JSON.parse(read('../public/municipalities.geojson')).features.map(f => [f.properties.id, f.properties]))
    comuni.forEach((c, i) => {
        const sum = c.indicators.reduce((t, k) => t + k.weight * k.score, 0)
        assert.ok(Math.abs(sum - c.prospectScore) <= 0.1, c.name)
        assert.equal(map.get(c.id).prospectScore, c.prospectScore, c.name)
        assert.equal(map.get(c.id).infra_score, coverage(c).score, c.name)
        if (i) assert.ok(comuni[i - 1].prospectScore >= c.prospectScore, c.name)
    })
})

test('the method page names the source', () => {
    const { source } = JSON.parse(read('../src/data/indicators.json')).find(i => i.key === 'emergencyCoverage')
    assert.match(source, /Ministero della Salute.*ISTAT/)
})
