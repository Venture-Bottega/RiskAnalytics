import INDICATORS from '../data/indicators.json'
import { level, points, showScore, showValue } from '../utils/describe'

export default function DetailPanel({ neighborhood: n, onClose, onAbout, onCompare, compareIds }) {
    const lvl = n && level(n.prospectScore, n.scoreMin, n.scoreMax)
    return (
        <div className={`detail-panel${n ? ' open' : ''}`} aria-label="Scheda del comune" inert={!n}>
            {n && (
                <>
                    <button className="detail-panel__close" onClick={onClose} aria-label="Chiudi la scheda">×</button>
                    <div className="detail-panel__hero">
                        <div className="detail-panel__tag">{n.region}</div>
                        <div className="detail-panel__name">{n.name}</div>
                        <div className="detail-panel__score-row">
                            <span className="detail-panel__score-num" style={{ color: lvl.color }}>{showScore(n.prospectScore)}</span>
                            <span className="detail-panel__score-denom">/ 100</span>
                        </div>
                        <span className="detail-panel__signal" style={{ color: lvl.color, background: lvl.bg }}>{lvl.label}</span>
                    </div>

                    <div className="detail-panel__body">
                        <div className="detail-section">
                            <div className="detail-section__label">Da dove viene il punteggio</div>
                            <div className="indicator-list">
                                {INDICATORS.map(({ key, label }) => {
                                    const ind = n.indicators.find(i => i.key === key)
                                    return (
                                        <div key={key} className="indicator-item">
                                            <div className="indicator-item__label-row">
                                                <span className="indicator-item__name">{label}</span>
                                                <span className="indicator-item__value">{showValue(ind)}</span>
                                            </div>
                                            <div className="indicator-item__track">
                                                <div className="indicator-item__fill" style={{ width: `${points(ind)}%` }} />
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                            <p className="detail-panel__small">Barra più lunga = più rischio. <button type="button" className="link" onClick={onAbout}>Come funziona</button></p>
                        </div>

                        <button type="button" className="btn" onClick={() => onCompare(n)}>
                            {compareIds?.has(n.id) ? 'Togli dal confronto' : 'Confronta con un altro comune'}
                        </button>
                    </div>
                </>
            )}
        </div>
    )
}
