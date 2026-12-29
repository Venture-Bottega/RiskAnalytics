import { useEffect, useRef } from 'react'

// The same bar on every Dotlink map: home on the left, the three maps, how the
// numbers are made. Addresses can be overridden to preview the maps together.
const env = import.meta.env
const HOME = env.VITE_DOTLINK_HOME ?? 'https://dotlink.ai/'
const MAPS = [
    { id: 'urban', name: 'Urban', hint: 'dove investire', href: env.VITE_DOTLINK_URBAN ?? 'https://urban.dotlink.ai/' },
    { id: 'solar', name: 'Solar', hint: 'dove produrre energia', href: env.VITE_DOTLINK_SOLAR ?? 'https://solar.dotlink.ai/' },
    { id: 'risk', name: 'Risk', hint: 'dove fare attenzione', href: env.VITE_DOTLINK_RISK ?? 'https://risk.dotlink.ai/' },
]

export default function TopBar({ current, onMethod }) {
    return (
        <header className="topbar">
            <a className="topbar__brand" href={HOME} title="Torna alla pagina iniziale">Dotlink</a>
            <nav className="topbar__nav" aria-label="Mappe Dotlink">
                {MAPS.map(m => m.id === current
                    ? <span key={m.id} aria-current="page"><b>{m.name}</b> <small>{m.hint}</small></span>
                    : <a key={m.id} href={m.href}><b>{m.name}</b> <small>{m.hint}</small></a>)}
            </nav>
            <button type="button" className="topbar__method" onClick={onMethod}>Come funziona</button>
        </header>
    )
}

export function MethodDialog({ open, onClose, title, children }) {
    const ref = useRef(null)
    useEffect(() => {
        const d = ref.current
        if (open && !d.open) d.showModal()
        if (!open && d.open) d.close()
    }, [open])

    return (
        <dialog ref={ref} className="method" aria-labelledby="method-title" onClose={onClose}
            onClick={e => { if (e.target === ref.current) onClose() }}>
            <div className="method__body">
                <button type="button" className="method__close" onClick={onClose} aria-label="Chiudi">×</button>
                <h2 id="method-title">{title}</h2>
                {children}
                <p className="method__src">
                    Domande o una demo? <a href="mailto:sales@venturebottega.com?subject=Dotlink">sales@venturebottega.com</a>
                </p>
            </div>
        </dialog>
    )
}
