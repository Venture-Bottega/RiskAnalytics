import INDICATORS from '../data/indicators.json'
import { points, showScore, showValue } from '../utils/describe'

export default function ComparePanel({ neighborhoods, onClose }) {
    if (!neighborhoods || neighborhoods.length < 2) return null
    return (
        <section className="compare" aria-label="Confronto tra due comuni">
            <button type="button" className="compare__close" onClick={onClose} aria-label="Chiudi il confronto">×</button>
            <div className="compare__row compare__head">
                {neighborhoods.map(n => (
                    <div key={n.id}>
                        <small>{n.region}</small>
                        <strong>{n.name}</strong>
                        <b>{showScore(n.prospectScore)}</b> <small>su 100</small>
                    </div>
                ))}
            </div>
            <div className="compare__body">
                {INDICATORS.map(({ key, label, color }) => (
                    <div key={key}>
                        <h4>{label}</h4>
                        <div className="compare__row">
                            {neighborhoods.map(n => {
                                const ind = n.indicators?.find(i => i.key === key)
                                return (
                                    <div key={n.id}>
                                        <span>{showValue(ind)}</span>
                                        <div className="compare__track"><div style={{ width: `${points(ind)}%`, background: color }} /></div>
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                ))}
                <small>Barra più lunga = più rischio.</small>
            </div>
        </section>
    )
}
