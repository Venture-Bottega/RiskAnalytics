import { DEFAULT_WEIGHTS } from '../utils/score'
import INDICATORS from '../data/indicators.json'

export default function Method() {
    return (
        <>
            <p>
                Ogni comune riceve un punteggio da 0 a 100: più è alto, più conviene occuparsene per primo
                nella prevenzione. Oggi la mappa copre 1.048 comuni di Toscana, Umbria, Lazio e Abruzzo.
                Il punteggio somma cinque voci con questi pesi. Dalla mappa puoi cambiarli.
            </p>
            <table>
                <tbody>
                    {INDICATORS.map(i => (
                        <tr key={i.key}><td>{DEFAULT_WEIGHTS[i.weight]}%</td><td>{i.label}. {i.note}.</td><td>{i.source}</td></tr>
                    ))}
                </tbody>
            </table>
            <h3>Da tenere presente</h3>
            <ul>
                <li>È un indice per orientarsi, non una classificazione ufficiale di rischio.</li>
                <li>Le voci si confrontano tra i comuni di queste quattro regioni, non con il resto d’Italia.</li>
                <li>Gli ospedali sono quelli con letti per malati acuti nell’elenco 2023 del Ministero della Salute (IODL 2.0), pubblici e privati accreditati, escluse le sedi solo psichiatriche. Contano solo quelli dentro il comune, non quelli vicini: per questo pesano poco.</li>
            </ul>
            <p className="method__src">Confini: ISTAT 2025.</p>
        </>
    )
}
