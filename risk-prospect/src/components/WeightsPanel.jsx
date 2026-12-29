import { useState } from 'react'
import { DEFAULT_WEIGHTS } from '../utils/score'
import INDICATORS from '../data/indicators.json'

export default function WeightsPanel({ weights, onChange }) {
    const [open, setOpen] = useState(false)

    function handleSlide(key, newVal) {
        const delta = newVal - weights[key]
        const others = INDICATORS.map(i => i.weight).filter(k => k !== key)
        const othersTotal = others.reduce((s, k) => s + weights[k], 0)

        const next = { ...weights, [key]: newVal }
        others.forEach(k => {
            // With everything on one item there is no proportion left to keep.
            const share = othersTotal > 0 ? weights[k] / othersTotal : 1 / others.length
            next[k] = Math.max(0, Math.round(weights[k] - delta * share))
        })
        const total = Object.values(next).reduce((s, v) => s + v, 0)
        if (total !== 100) {
            const biggest = others.reduce((a, b) => next[a] > next[b] ? a : b)
            next[biggest] = Math.max(0, next[biggest] + (100 - total))
        }
        onChange(next)
    }

    const isDefault = INDICATORS.every(i => weights[i.weight] === DEFAULT_WEIGHTS[i.weight])

    return (
        <div className="weights">
            <button type="button" className="weights__toggle" aria-expanded={open} onClick={() => setOpen(p => !p)}>
                Cambia i pesi{!isDefault && ' (modificati)'}
            </button>
            {open && (
                <div className="weights__card">
                    <p>Dai più peso a ciò che conta per te: il resto si adatta e il totale resta 100%.</p>
                    {INDICATORS.map(({ weight, label, color, note }) => (
                        <label key={weight}>
                            <span><b>{label}</b><b style={{ color }}>{weights[weight]}%</b></span>
                            <input type="range" min={0} max={100} step={5} value={weights[weight]}
                                style={{ accentColor: color }}
                                onChange={e => handleSlide(weight, Number(e.target.value))} />
                            <small>{note}</small>
                        </label>
                    ))}
                    {!isDefault && (
                        <button type="button" className="weights__reset" onClick={() => onChange({ ...DEFAULT_WEIGHTS })}>
                            Torna ai pesi iniziali
                        </button>
                    )}
                </div>
            )}
        </div>
    )
}
