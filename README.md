# Dotlink Risk (RiskWatch Italia)

Available at: https://risk.dotlink.ai

> Civil Protection Risk Prioritization for Central Italy

---

## What is RiskWatch Italia?

RiskWatch Italia ranks **~1,050 Italian municipalities** across four central regions (Toscana, Umbria, Lazio, Abruzzo) using a transparent **Civil Protection Priority Score** — a multi-hazard composite index designed to help prioritize emergency preparedness and resource allocation.

It combines open government and satellite datasets into a single, interpretable score. A high score means a municipality faces a **higher cumulative risk burden** and deserves priority attention from civil protection services.

> **Which communes are most at risk. Why. And what drives it.**

---

## Priority Score — Methodology

### Indicators

| Indicator | Source | Coverage | Weight | Direction |
|-----------|--------|----------|--------|-----------|
| **Seismic Hazard** | DPC / PCM 2025 classification | Italy-wide | 25% | High zone (1) = highest risk |
| **Flood & Landslide Risk** | ISPRA PIR 2020/2024 | Italy-wide | 30% | % population + area exposed (P3/P4) |
| **Wildfire Exposure** | EFFIS / Copernicus 2016–2026 | EU | 15% | Cumulative burned area (ha) |
| **Population Vulnerability** | ISPRA PIR (ISTAT 2021 base) | Italy-wide | 20% | Elderly share (>64 yrs) |
| **Emergency Coverage** | Ministero della Salute 2025 + ISTAT travel times 2021 | Italy-wide | 10% | Minutes by car to the nearest emergency hospital |

Flood, wildfire and vulnerability are **min-max normalised to [0–100]**; seismic zones have fixed scores; hospital distance is 0 in town and 100 from 60 minutes on. High score = high priority.

### Formula

```
Priority Score = 0.25 × seismic_score
              + 0.30 × flood_landslide_score
              + 0.15 × wildfire_score
              + 0.20 × vulnerability_score
              + 0.10 × infra_risk_score
```

Weights are user-adjustable in the interface — sliders recalculate scores in real time with no page reload.

---

## Study Area

**4 regions · ~1,050 municipalities**

| Region | Comuni | Notes |
|--------|--------|-------|
| Lazio | 378 | Includes Rome and surrounding Apennine communes |
| Toscana | 273 | Arno basin flood risk + Apennine seismicity |
| Umbria | 92 | High seismic exposure, 2016 earthquake epicenter zone |
| Abruzzo | 305 | Gran Sasso area — seismic + wildfire |

---

## Features

### Top bar
- The app opens on the map. The bar links the three Dotlink maps (Urban, Solar, Risk) and the Dotlink home
- "Come funziona" explains score, weights and sources

### Interactive risk map
- All municipalities coloured by Priority Score (green → amber → red)
- Colour scale normalised to the actual data range
- Hover tooltip showing score + all 5 indicator values
- Click any municipality to open its detail panel

### Ranked sidebar
- Full leaderboard, highest → lowest priority
- **Region filter** — toggle any combination of the 4 regions
- **Min score slider** — hide lower-risk municipalities
- Collapse / expand button

### Customise Weights panel
- Floating panel on the map — five sliders (one per hazard indicator)
- Auto-normalisation: adjust any slider and the rest scale proportionally to keep the total at 100%
- Map recolours and ranking reorders instantly
- Reset button restores default weights

### Compare mode
- Select any 2 municipalities for a side-by-side overlay
- Score bars, indicator breakdown, and raw values compared
- Both communes highlighted on the map simultaneously

### Detail panel
- Priority Score with region and narrative explanation
- Per-indicator breakdown with bars, data source labels, and raw values
- Infrastructure card (minutes to the nearest emergency hospital, wildfire ha burned, seismic zone)
- Collapsible score breakdown and data sources section

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | React 19 + Vite |
| Map | Leaflet + react-leaflet |
| Geo processing | Python · GeoPandas · SciPy |
| Seismic | DPC national seismic classification 2025 (CSV) |
| Flood / Landslide | ISPRA PIR 2020/2024 (CSV) |
| Wildfire | EFFIS MODIS burned-area polygons (Shapefile) |
| Boundaries | ISTAT Comuni 2025 shapefile |
| Emergency hospitals | Ministero della Salute, [rete dell'emergenza ospedaliera](https://www.salute.gov.it/new/it/banche-dati/elenco-strutture-della-rete-dellemergenza-ospedaliera/), active on 31 December 2025 (XLSX, CC BY 4.0); comune codes from [posti letto per stabilimento 2023](https://www.dati.salute.gov.it/it/dataset/posti-letto-stabilimento-ospedaliero-e-disciplina-2023/) (CSV, IODL 2.0) |
| Travel times | ISTAT, [matrici delle distanze 2021](https://www.istat.it/notizia/matrici-di-contiguita-distanza-e-pendolarismo/) (CSV per province) |
| Deployment | GitHub Pages via GitHub Actions (auto-deploy on `main` push) |

---

## Running Locally

```bash
# Frontend
cd risk-prospect
npm install
npm run dev    # → http://localhost:5173/RiskAnalytics/
```

Re-run the data pipeline (Python venv required):

```bash
# From repo root
python scripts/process_data.py
```

Required Python packages:

```bash
pip install geopandas scipy pandas numpy shapely openpyxl
```

**Caches** — wildfire scores (`wildfire_scores.csv`) and the hospital distances (`hospital_minutes.csv`) are saved to `data/processed/` after first run. Delete them to force a full refresh from source.

---

## Project Structure

```
RiskAnalytics/
├── scripts/
│   └── process_data.py              # Full ETL pipeline — run to regenerate data
├── data/
│   ├── raw/                         # ⚠ Not committed (excluded by .gitignore)
│   │   ├── istat_admin_boundaries_2025/   # ISTAT comuni shapefile
│   │   ├── sismic_classification_2025/    # DPC seismic zone CSV
│   │   ├── ispra_flood_landslide/         # ISPRA PIR CSV
│   │   ├── salute/                        # Emergency hospitals XLSX + hospital beds CSV
│   │   ├── istat_distances/               # ISTAT travel time CSVs (R09, R10, R12, R13)
│   │   ├── effis/                         # EFFIS burned-area shapefile
│   │   ├── pop_2024/                      # ISTAT population CSVs
│   │   └── pop_2025/
│   └── processed/                   # ✓ Committed — generated outputs
│       ├── lazio_neighborhoods.json # Full municipality data (all indicators)
│       ├── municipalities.geojson   # Simplified boundaries + scores
│       ├── wildfire_scores.csv      # EFFIS spatial join cache
│       └── hospital_minutes.csv     # Minutes to the nearest emergency hospital
└── risk-prospect/                   # React application
    ├── .github/workflows/
    │   └── deploy.yml               # GitHub Actions — auto-deploy to Pages
    ├── public/
    │   └── municipalities.geojson   # Served at runtime for map rendering
    └── src/
        ├── components/
        │   ├── TopBar.jsx
        │   ├── Method.jsx
        │   ├── MapView.jsx
        │   ├── RankList.jsx
        │   ├── DetailPanel.jsx
        │   ├── WeightsPanel.jsx
        │   └── ComparePanel.jsx
        ├── utils/
        │   └── score.js             # Client-side score recalculation (weights panel)
        └── data/
            └── lazio_neighborhoods.json
```

---

## Data Pipeline — How It Works

1. **Load boundaries** — ISTAT comuni 2025 shapefile filtered to 4 regions (~1,050 communes)
2. **Seismic hazard** — DPC national classification CSV → zone 1/2/3/4 → score 100/66/33/0 (sub-zones and mixed zones, such as 2B or 1-2A, count as the most severe zone they contain)
3. **Flood & landslide** — ISPRA PIR CSV → % population and area exposed at P3/P4 → composite index
4. **Vulnerability** — ISPRA PIR (ISTAT 2021 base) → elderly share (>64) and youth share → weighted index
5. **Wildfire exposure** — EFFIS MODIS shapefile → spatial join to comuni → cumulative burned ha 2016–2026 (cached)
6. **Emergency coverage** — comuni with an emergency room (PS, DEA I, DEA II; children's hospitals left out) → ISTAT minutes by car from each comune to the nearest one, in any region → 0 in town, 100 from 60 minutes on. Times go from town hall to town hall on a weekday at 8:30 and do not include waiting for ferries. The Apuane hospital is listed in Carrara, but its emergency room is in Massa: the script corrects it
7. **Score computation** — put each indicator on a 0–100 scale → weighted composite Priority Score
8. **Export** — `municipalities.geojson` + `lazio_neighborhoods.json` → auto-synced to React app

---

## Deployment

The app deploys automatically to GitHub Pages on every push to `main` via GitHub Actions.

**What gets committed:**
- `data/processed/` — pre-processed outputs (JSON, GeoJSON, CSV caches) — **small, committed**
- `risk-prospect/src/data/` and `risk-prospect/public/` — data files synced by the pipeline

**What does NOT get committed (too large):**
- `data/raw/` — all source datasets (shapefile, CSVs, EFFIS polygons) are excluded via `.gitignore`

This means the processed data files in `data/processed/` must be committed after each pipeline run before pushing.

---

## Data & Security

- No personal data collected · no user accounts · no API keys in client code
- All source data is open and public: DPC, ISPRA, EFFIS/Copernicus, ISTAT, Ministero della Salute (CC BY 4.0 and IODL 2.0)
- Raw datasets (several GB total) are excluded from the repository
- No contact form: only an email link

---

*RiskWatch Italia is a portfolio-stage analytical tool built on open public data. Not intended as operational emergency management advice.*
