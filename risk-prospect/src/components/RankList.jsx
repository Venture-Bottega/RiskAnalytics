import { useState, useMemo, useEffect, useRef } from 'react'
import { showScore } from '../utils/describe'

export default function RankList({
    neighborhoods, selectedId, compareIds = new Set(),
    showCompareButtons, onSelect, onCompare, onCollapse
}) {
    const [sortDir, setSortDir] = useState('desc')
    const [minScore, setMinScore] = useState(0)
    const [minMinutes, setMinMinutes] = useState(0)
    const [hoveredId, setHoveredId] = useState(null)

    // Search and Dropdown Filter States
    const [searchQuery, setSearchQuery] = useState('')
    const [activeRegions, setActiveRegions] = useState(null)
    const [dropdownOpen, setDropdownOpen] = useState(false)
    const [displayLimit, setDisplayLimit] = useState(100)

    const dropdownRef = useRef(null)

    // Automatically detect unique regions in the dataset
    const availableRegions = useMemo(() => {
        const regions = new Set(neighborhoods.map(n => n.region))
        return Array.from(regions).sort()
    }, [neighborhoods])

    // Helper to get active regions set
    const regionsSet = useMemo(() => {
        return activeRegions !== null ? activeRegions : new Set(availableRegions)
    }, [activeRegions, availableRegions])

    // Close dropdown on click outside
    useEffect(() => {
        function handleClickOutside(event) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setDropdownOpen(false)
            }
        }
        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [])

    // Reset pagination when filter criteria change
    useEffect(() => {
        setDisplayLimit(100)
    }, [searchQuery, activeRegions, minScore, minMinutes, sortDir])

    function toggleRegion(r) {
        setActiveRegions(prev => {
            const current = prev !== null ? prev : new Set(availableRegions)
            const next = new Set(current)
            if (next.has(r)) {
                next.delete(r)
            } else {
                next.add(r)
            }
            return next
        })
    }

    function selectAllRegions() {
        setActiveRegions(new Set(availableRegions))
    }

    function clearAllRegions() {
        setActiveRegions(new Set())
    }

    const filtered = useMemo(() => {
        return neighborhoods
            .filter(n => {
                // Region Filter
                if (!regionsSet.has(n.region)) return false
                
                // Name Search Filter
                if (searchQuery.trim() !== '') {
                    if (!n.name.toLowerCase().includes(searchQuery.toLowerCase())) return false
                }
                
                // Score Filter
                if (n.prospectScore < minScore) return false
                
                // Infrastructure Filter
                const infra = n.infrastructure || {}
                if ((infra.hospital_minutes || 0) < minMinutes) return false
                
                return true
            })
            .sort((a, b) => sortDir === 'desc'
                ? b.prospectScore - a.prospectScore
                : a.prospectScore - b.prospectScore)
    }, [neighborhoods, sortDir, regionsSet, searchQuery, minScore, minMinutes])

    const displayedItems = useMemo(() => {
        return filtered.slice(0, displayLimit)
    }, [filtered, displayLimit])

    return (
        <div className="rank-list">
            <div className="rank-list__header">
                <div className="rank-list__title">Classifica dei comuni</div>
                <button type="button" className="rank-list__hide" onClick={onCollapse}>Nascondi</button>
            </div>

            <div className="rank-controls">
                {/* Sleek Search Bar */}
                <div className="rank-controls__search">
                    <span className="rank-controls__search-icon">🔍</span>
                    <input
                        type="text"
                        className="rank-controls__search-input"
                        placeholder="Cerca un comune"
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                    />
                </div>

                <div className="rank-controls__sort">
                    <button className={`rank-controls__sort-btn${sortDir === 'desc' ? ' active' : ''}`} onClick={() => setSortDir('desc')}>Più a rischio</button>
                    <button className={`rank-controls__sort-btn${sortDir === 'asc' ? ' active' : ''}`} onClick={() => setSortDir('asc')}>Meno a rischio</button>
                </div>

                {/* Region Floating Dropdown */}
                <div className="rank-controls__filters">
                    <div className="rank-controls__filter-label">Regione</div>
                    <div className={`region-dropdown${dropdownOpen ? ' open' : ''}`} ref={dropdownRef}>
                        <button
                            type="button"
                            className="region-dropdown__toggle"
                            onClick={() => setDropdownOpen(p => !p)}
                        >
                            <span>
                                {activeRegions === null || activeRegions.size === availableRegions.length
                                    ? 'Tutte'
                                    : activeRegions.size === 0
                                    ? 'Nessuna'
                                    : `${activeRegions.size} scelte`}
                            </span>
                            <span className="region-dropdown__toggle-arrow">▼</span>
                        </button>
                        
                        {dropdownOpen && (
                            <div className="region-dropdown__menu">
                                <div className="region-dropdown__actions">
                                    <button
                                        type="button"
                                        className="region-dropdown__action-btn"
                                        onClick={selectAllRegions}
                                    >
                                        Tutte
                                    </button>
                                    <button
                                        type="button"
                                        className="region-dropdown__action-btn"
                                        onClick={clearAllRegions}
                                    >
                                        Nessuna
                                    </button>
                                </div>
                                <div className="region-dropdown__list">
                                    {availableRegions.map(r => {
                                        const isChecked = regionsSet.has(r)
                                        return (
                                            <div
                                                key={r}
                                                className="region-dropdown__item"
                                                onClick={(e) => {
                                                    e.stopPropagation()
                                                    toggleRegion(r)
                                                }}
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={isChecked}
                                                    readOnly
                                                />
                                                <span className="region-dropdown__item-label">{r}</span>
                                            </div>
                                        )
                                    })}
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Score Filter */}
                <div className="rank-controls__filters" style={{ paddingTop: '4px', paddingBottom: '4px' }}>
                    <div className="rank-controls__filter-label">Punteggio minimo</div>
                    <div className="rank-controls__score-range">
                        <span>{minScore}</span>
                        <input type="range" min={0} max={90} step={5} value={minScore} onChange={e => setMinScore(Number(e.target.value))} />
                        <span>100</span>
                    </div>
                </div>

                {/* Distance from the nearest emergency hospital */}
                <div className="rank-controls__filters" style={{ paddingTop: '4px' }}>
                    <div className="rank-controls__filter-label">Minuti dal pronto soccorso, almeno</div>
                    <div className="rank-controls__score-range">
                        <span>{minMinutes}</span>
                        <input type="range" min={0} max={60} step={5} value={minMinutes} aria-label="Minuti dal pronto soccorso, almeno" onChange={e => setMinMinutes(Number(e.target.value))} />
                        <span>60</span>
                    </div>
                </div>
            </div>

            {/* List count */}
            <div className="rank-list__label">
                {filtered.length === neighborhoods.length 
                    ? `${filtered.length.toLocaleString('it-IT', { useGrouping: 'always' })} comuni` 
                    : `${filtered.length.toLocaleString('it-IT', { useGrouping: 'always' })} comuni su ${neighborhoods.length.toLocaleString('it-IT', { useGrouping: 'always' })}`}
            </div>

            {/* Scrollable list items */}
            <div className="rank-list__items">
                {displayedItems.map((n, idx) => {
                    const isSelected = selectedId === n.id
                    const isCompared = compareIds?.has(n.id)
                    const isHovered  = hoveredId === n.id
                    const showBtn = isHovered || isCompared || showCompareButtons

                    return (
                        <div
                            key={n.id}
                            className={`rank-item${isSelected ? ' active' : ''}`}
                            onClick={() => onSelect(n)}
                            onMouseEnter={() => setHoveredId(n.id)}
                            onMouseLeave={() => setHoveredId(null)}
                            role="button" tabIndex={0}
                            onKeyDown={e => e.key === 'Enter' && onSelect(n)}
                        >
                            <span className="rank-item__rank">{idx + 1}</span>
                            <div className="rank-item__info">
                                <div className="rank-item__name">{n.name}</div>
                                <div className="rank-item__score-bar-wrap">
                                    <div className="rank-item__score-bar" style={{ width: `${n.prospectScore}%` }} />
                                </div>
                            </div>
                            
                            {!showBtn && (
                                <span className="rank-item__score-val">{showScore(n.prospectScore)}</span>
                            )}
                            
                            {showBtn && (
                                <button
                                    onClick={e => { e.stopPropagation(); onCompare(n) }}
                                    title={isCompared ? 'Togli dal confronto' : 'Confronta'}
                                    style={{
                                        width: '44px', height: '22px', flexShrink: 0,
                                        background: isCompared ? 'var(--color-accent)' : 'var(--color-surface-muted)',
                                        border: `1px solid ${isCompared ? 'var(--color-accent)' : 'var(--color-border)'}`,
                                        borderRadius: '4px', fontSize: '10px',
                                        cursor: 'pointer',
                                        color: isCompared ? '#fff' : 'var(--color-text-tertiary)',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        gap: '2px',
                                    }}
                                >
                                    {isCompared ? '✓ ⇄' : '⇄'}
                                </button>
                            )}
                        </div>
                    )
                })}

                {/* Paginated Load More Button */}
                {filtered.length > displayLimit && (
                    <button
                        className="rank-list__load-more"
                        onClick={() => setDisplayLimit(prev => prev + 100)}
                    >
                        Mostra altri 100
                    </button>
                )}
            </div>
        </div>
    )
}
