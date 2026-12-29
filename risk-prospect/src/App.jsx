import { useState, useMemo } from 'react'
import MapView from './components/MapView'
import DetailPanel from './components/DetailPanel'
import RankList from './components/RankList'
import TopBar, { MethodDialog } from './components/TopBar'
import Method from './components/Method'
import WeightsPanel from './components/WeightsPanel'
import ComparePanel from './components/ComparePanel'
import neighborhoods from './data/lazio_neighborhoods.json'
import { DEFAULT_WEIGHTS, computeScore } from './utils/score'

export default function App() {
    const [selected, setSelected]         = useState(null)
    const [methodOpen, setMethodOpen]     = useState(false)
    const [weights, setWeights]           = useState({ ...DEFAULT_WEIGHTS })
    const [compareList, setCompareList]   = useState([])   // 0, 1 or 2 items
    const [showCompare, setShowCompare]   = useState(false)
    const [sidebarOpen, setSidebarOpen]   = useState(() => window.innerWidth >= 768)

    const scoredNeighborhoods = useMemo(() => {
        return neighborhoods.map(n => ({
            ...n,
            prospectScore: Math.round(computeScore(n, weights) * 10) / 10,
        }))
    }, [weights])

    const sorted = [...scoredNeighborhoods].sort((a, b) => b.prospectScore - a.prospectScore)
    const selectedScored = selected
        ? scoredNeighborhoods.find(n => n.id === selected.id) ?? selected
        : null

    function handleSelect(n) {
        setSelected(n)
        setShowCompare(false)
        // On a phone the list covers the map.
        if (window.innerWidth < 768) setSidebarOpen(false)
    }

    const compareIds = useMemo(() => new Set(compareList.map(n => n.id)), [compareList])

    // Toggle a comune in/out of compare list
    function handleCompare(n) {
        // On a phone the list covers the map: open it to pick the second comune, close it to compare.
        if (window.innerWidth < 768 && !compareIds.has(n.id)) setSidebarOpen(compareList.length === 0)
        setCompareList(prev => {
            const already = prev.find(p => p.id === n.id)
            if (already) {
                // Deselect it
                const next = prev.filter(p => p.id !== n.id)
                if (next.length === 0) setShowCompare(false)
                return next
            }
            const next = [...prev, n].slice(-2)
            if (next.length === 2) setShowCompare(true)
            return next
        })
        setSelected(null)
    }

    function handleCloseCompare() {
        setShowCompare(false)
        setCompareList([])   // reset selections
    }

    return (
        <div className="shell">
            <TopBar current="risk" onMethod={() => setMethodOpen(true)} />
            <MethodDialog open={methodOpen} onClose={() => setMethodOpen(false)} title="Come funziona Risk"><Method /></MethodDialog>
            <div className="app">
                {sidebarOpen && (
                    <RankList
                        neighborhoods={sorted}
                        selectedId={selectedScored?.id}
                        compareIds={compareIds}
                        showCompareButtons={showCompare || compareList.length > 0}
                        onSelect={handleSelect}
                        onCompare={handleCompare}
                        onCollapse={() => setSidebarOpen(false)}
                    />
                )}

                <div className="map-container">
                    <div className="map-tools">
                        {!sidebarOpen && (
                            <button type="button" className="map-tools__list" onClick={() => setSidebarOpen(true)}>Classifica</button>
                        )}
                        <WeightsPanel weights={weights} onChange={setWeights} />
                    </div>
                    <MapView
                        neighborhoods={scoredNeighborhoods}
                        selectedId={selectedScored?.id}
                        compareIds={compareIds}
                        onSelect={handleSelect}
                    />
                    {showCompare && compareList.length === 2 && (
                        <ComparePanel
                            neighborhoods={compareList.map(c =>
                                scoredNeighborhoods.find(n => n.id === c.id) ?? c
                            )}
                            onClose={handleCloseCompare}
                        />
                    )}
                </div>

                <DetailPanel
                    neighborhood={selectedScored}
                    onClose={() => setSelected(null)}
                    onAbout={() => setMethodOpen(true)}
                    onCompare={handleCompare}
                    compareIds={compareIds}
                />
            </div>
        </div>
    )
}
