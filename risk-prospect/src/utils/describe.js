// Turns a comune's indicators into plain words.
const num = (v, digits = 1) => v.toLocaleString('it-IT', { maximumFractionDigits: digits, useGrouping: 'always' })

const HAZARD = { 1: 'rischio molto alto', 2: 'rischio alto', 3: 'rischio medio', 4: 'rischio basso' }

export function showValue(ind) {
    const v = ind?.value
    if (v == null) return '—'
    switch (ind.key) {
        case 'seismicHazard': {
            // A comune can span several zones ("2A-3A-3B"): the first is the most severe.
            const zone = ind.note.replace('Zone ', '')
            return `zona ${zone}, ${HAZARD[zone[0]] ?? 'rischio non noto'}`
        }
        case 'floodLandslide': return `indice ${num(v)}`
        case 'wildfireExposure': return v > 0 ? `${num(v, 0)} ettari` : 'nessuno dal 2016'
        case 'populationVulnerability': return `${num(v)}% oltre i 64 anni`
        case 'emergencyCoverage': return v > 0 ? `${v} ${v === 1 ? 'minuto' : 'minuti'}, ${ind.note}` : 'nel comune'
        default: return num(v)
    }
}

export const points = ind => ind?.score ?? 0

const LEVELS = [
    { from: 75, label: 'Priorità molto alta', bg: '#fde8e6', color: '#a93226' },
    { from: 50, label: 'Priorità alta',       bg: '#fef3e2', color: '#a04000' },
    { from: 25, label: 'Priorità media',      bg: '#fefae0', color: '#7d6608' },
    { from: 0,  label: 'Priorità bassa',      bg: '#eafaf1', color: '#1e8449' },
]

export function level(score, min, max) {
    const t = max > min ? ((score - min) / (max - min)) * 100 : 50
    return LEVELS.find(l => t >= l.from) ?? LEVELS.at(-1)
}

export const showScore = v => v.toLocaleString('it-IT', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
