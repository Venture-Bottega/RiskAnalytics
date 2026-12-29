import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

test('names have no broken accents', () => {
    for (const p of ['../src/data/lazio_neighborhoods.json', '../public/municipalities.geojson'])
        assert.doesNotMatch(readFileSync(new URL(p, import.meta.url), 'utf8'), /[\u00c2-\u00df][\u0080-\u00bf]/)
})
