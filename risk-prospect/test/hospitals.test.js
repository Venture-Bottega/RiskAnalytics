import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'

const comuni = JSON.parse(readFileSync(new URL('../src/data/lazio_neighborhoods.json', import.meta.url)))
const hospitals = name => comuni.find(c => c.name === name).infrastructure.hospitals

test('known hospitals are there, and small villages have none', () => {
    assert.equal(hospitals("L'Aquila"), 2)   // San Salvatore, Villa Letizia
    assert.ok(hospitals('Avezzano') > 0)
    assert.ok(hospitals('Sulmona') > 0)
    assert.equal(hospitals('Fagnano Alto'), 0)
})

test('psychiatric wards and double entries are not extra hospitals', () => {
    assert.equal(hospitals('Siena'), 1)   // the psychiatric ward is inside Le Scotte
    assert.equal(hospitals('Terni'), 1)
    assert.equal(hospitals('Pisa'), 5)
})

test('the method page names the source', () => {
    const { source } = JSON.parse(readFileSync(new URL('../src/data/indicators.json', import.meta.url)))
        .find(i => i.key === 'emergencyCoverage')
    assert.match(source, /Ministero della Salute/)
})

test('counts match the Ministry of Health list', () => {
    const list = new URL('../../data/processed/hospitals.csv', import.meta.url)
    assert.ok(existsSync(list))
    const count = {}
    for (const row of readFileSync(list, 'utf8').trim().split('\n').slice(1)) {
        const id = row.slice(0, 6)
        count[id] = (count[id] || 0) + 1
    }
    assert.equal(Object.keys(count).filter(id => !comuni.some(c => c.id === id)).length, 0)
    for (const c of comuni) {
        assert.equal(c.infrastructure.hospitals, count[c.id] || 0, c.name)
        assert.equal(c.indicators.find(i => i.key === 'emergencyCoverage').value, count[c.id] || 0, c.name)
        assert.match(c.explanation, new RegExp(`Hospitals in commune: ${count[c.id] || 0}\\.$`))
    }
})
