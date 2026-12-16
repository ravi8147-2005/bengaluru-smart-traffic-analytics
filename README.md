# Bengaluru Smart Traffic Analytics

An end-to-end **Data Analytics, Geospatial Visualisation, and Decision-Support Dashboard** analysing Bengaluru's historical road crashes, traffic violations, enforcement records, and road-level congestion trends to identify recurring problem areas, structure site-level investigations, and define measurable evaluation KPIs.

- **Live Dashboard:** [https://bengaluru-smart-traffic-analytics.vercel.app/](https://bengaluru-smart-traffic-analytics.vercel.app/)
- **GitHub Repository:** [https://github.com/ravi8147-2005/bengaluru-smart-traffic-analytics](https://github.com/ravi8147-2005/bengaluru-smart-traffic-analytics)

---

### 1. Project Overview

Bengaluru faces persistent traffic congestion, arterial bottlenecks, and road-safety challenges across expanding urban and peri-urban road corridors. Traffic severity and enforcement intensity vary substantially across police jurisdictions, years, and corridors.

**Bengaluru Smart Traffic Analytics** brings together cleaned historical road-crash extracts (2018–2025), traffic-violation records (2018–2025), enforcement and fine collections (2011–2025), and a historical corridor congestion dataset (January 2022–August 9, 2024) into a nine-section interactive web application built with React, Vite, Recharts, and Leaflet.

> **Independent Prototype Disclaimer:** This project is an independent data-analytics and decision-support prototype created for analytical and portfolio demonstration purposes. It is **not** an official government platform, does **not** display live traffic or real-time enforcement feeds, and does **not** constitute an officially endorsed safety forecast.

---

### 2. Problem Statement

> *"How can historical traffic, crash, violation and enforcement data help identify and prioritise Bengaluru's road-safety and congestion problems?"*

Without structured data cleaning, cross-year auditing, and transparent prioritisation, decision-makers cannot reliably separate persistent structural hotspots from single-year fluctuations, isolate fatal-crash severity from raw collision volume, or track whether interventions improve outcomes over time.

---

### 3. Project Objectives

- Analyse historical road-crash trends across Bengaluru while explicitly tracking changes in reporting police-station coverage (`44 → 48 → 50 → 53` stations).
- Compare total, fatal, and non-fatal crash counts at zone and police-station levels, keeping fatal crash incidents distinct from person-level fatalities.
- Identify recurring high-crash and high-fatal police stations across 2023–2025 using deterministic Top-10 ranking rules.
- Examine recorded traffic-violation categories (2018–2025) and monthly drink-and-drive records (2016–2018) while preserving missing categories as `NULL`.
- Compare historical congestion, average speed, Travel Time Index (TTI), and ceiling-capped observations across 8 Bengaluru areas and 16 monitored roads (January 2022–August 9, 2024).
- Track 15-year (2011–2025) automated vs. manual enforcement trends and fine collections without equating enforcement output with safer roads.
- Provide transparent, adjustable multi-criteria prioritisation models, illustrative scenario planning, and evidence-based investigation recommendations.

---

### 4. Technology Stack

| Layer | Technologies Confirmed in Repository |
| --- | --- |
| **Data Cleaning & QA** | Python 3, Microsoft Excel workbooks (`Bengaluru_SQL_Analysis/data/*.xlsx`) |
| **Data Analysis** | Python (`build_data.py`), SQL exploratory & analytical queries (`Bengaluru_SQL_Analysis/sql/SQL_EDA_ANALYSIS.sql`, `03_analysis_queries.sql`) |
| **Database Schema & Scripts** | PostgreSQL DDL & `\copy` ingestion scripts (`Bengaluru_SQL_Analysis/sql/01_create_tables.sql`, `02_import_psql.sql`) |
| **Frontend Application** | React 18 (lazy-loaded route chunks), Vite 6, Tailwind CSS v4, Lucide React icons |
| **Interactive Charts** | Recharts (composed, bar, area, line, and scatter quadrant charts) |
| **Geospatial Mapping** | Leaflet + OpenStreetMap street tiles (clean muted mode & streets toggle) |
| **Deployment** | Vercel (`dashboard/vercel.json` with Vite SPA rewrite configuration) |
| **Version Control** | Git & GitHub (`main`, `feat/audit-and-polish`, `master` branches) |

---

### 5. Datasets

| Dataset | Provider / Origin | Period | Geographic Coverage & Granularity | Records | Key Limitations |
| --- | --- | --- | --- | --- | --- |
| **Bengaluru Road Crashes** (`crashes.csv`) | Official source extracts (Bengaluru Traffic Police / OpenCity) | 2018–2025 | Police-station × Year (`44` stations in 2018–22; `48` in 2023; `50` in 2024; `53` in 2025) | 371 rows | Station coverage & boundaries shift; no vehicle-km exposure denominator; `people_killed` & `people_injured` are `NULL` in 2024–25; map plots approximate station references |
| **Bengaluru Traffic Violations** (`offences.csv`, `offence_totals.csv`, `drink_drive.csv`) | Official source extracts (Bengaluru Traffic Police / OpenCity) | 2018–2025 (Offences); Jan 2016–Feb 2018 (DUI) | Citywide × Offence Category × Year (`40` categories) / Monthly DUI | 320 + 8 totals + 12 DUI rows | Measures detection/enforcement bookings, not true violation prevalence; 13 categories `NULL` in 2023 & 2025; 2018 DUI covers Jan–Feb only |
| **Traffic Enforcement and Fines** (`enforcement.csv`) | Official source extracts (Bengaluru Traffic Police / OpenCity) | 2011–2025 | Citywide annual totals (M.V. Act, K.P. Act, Automation) | 15 annual rows | Includes `980` K.P. Act cases in 2025 absent from `offence_totals.csv`; revenue reflects fine structure/recovery drives, not road safety |
| **Bengaluru Traffic Pulse** (`congestion.csv`) | Third-party dataset (`Banglore_traffic_Dataset.csv` via Kaggle) | Jan 1, 2022 – Aug 9, 2024 | 8 Bengaluru areas, 16 monitored roads/intersections (daily) | 8,936 observations | Historical only (not live); no time-of-day field; `43.5%` at `congestion_level = 100` & `58.5%` at `TTI = 1.5` indicate probable capping; volume units unverified; `incident_reports` ≠ police crashes |
| **Bengaluru Comprehensive Mobility Plan (CMP) 2020** | Historical planning report reference | 2020 | Citywide planning reference | Excluded (0 loaded) | Documented in SQL project README as intentionally excluded until manual extraction QA is completed; not used in dashboard calculations |

**Source References:**
- Official portal reference: [Bengaluru Traffic Police (`btp.gov.in`)](https://btp.gov.in/) *(automated check timed out from build environment; project uses local CSV extracts in `DataSets/`)*
- Civic open-data portal reference: [OpenCity India (`data.opencity.in`)](https://data.opencity.in/) *(returned HTTP 403 to automated requests; project uses local CSV extracts in `DataSets/`)*
- Third-party congestion host: [Kaggle (`kaggle.com`)](https://www.kaggle.com/) *(HTTP 200 verified)*

---

### 6. Data Cleaning and Preparation

All transformations are traceable in `Bengaluru_SQL_Analysis/` (`data/` and `sql/`) and `dashboard/scripts/build_data.py`:

1. **Subtotal & Total Row Removal:** Excluded aggregate/subtotal rows from station-level crash extracts and excluded the source drink-and-drive total row (whose 2016 total differed from the sum of monthly rows by 100 cases).
2. **Missing-Value Preservation:** Kept missing cells as SQL `NULL` (rendered as `Missing (NULL)` in the dashboard rather than `0`) across unrecorded offence categories, 2018 Mar–Dec drink-and-drive months, and 2024–2025 `people_killed` / `people_injured` fields.
3. **Station-Name & Boundary Audit:** Verified exact spelling consistency across 2023–2025 for Top-10 repeaters (`K R Puram`, `Yalahanka`, `Kengeri`, `Kamakshipalya`, `Electronic City`, `Int. Aiport`, `Chikkajala`, `Whitefield`, `Peenya`, `Hebbala`), while keeping `Chickpet` (2023–2024) and `Sheshadripuram/Chickpet` (2025) distinct rather than assuming boundary equivalence.
4. **Cross-Table Reconciliation:** Checked annual offence sums against `offence_totals.csv` (`0` discrepancy across 2018–2025) and documented why 2025 `offence_totals.csv` (`6,988,400` = M.V. Act + Automation) differs from `enforcement.csv` (`6,989,380`) by `980` K.P. Act cases present in the raw enforcement extract.
5. **Congestion Quality Checks:** Verified unique `(obs_date, area, road)` keys (`0` duplicates), quantified ceiling-capped readings (`3,884` at `100`; `5,226` at `1.5` TTI), and prohibited spatial joins between police-station crash zones and congestion road names.
6. **Deterministic Bundle Generation:** `dashboard/scripts/build_data.py` compiles the 6 cleaned CSVs directly into `dashboard/src/data/trafficData.json` with no fabricated coordinates (`None` fallback for unmapped stations).

---

### 7. Dashboard Features

1. **01 — Overview:** Executive KPIs (`2025` default with YoY deltas and station-coverage alerts), Bengaluru civic banner, station reference map, 2018–2025 crash trend, top offences, enforcement snapshot, and historical congestion ranking.
2. **02 — Traffic & Safety Map:** Dual-layer Leaflet + OpenStreetMap GIS explorer separating approximate police-station circles from historical congestion-corridor diamonds, with clustering (`Clustered` / `All Pins`), zoom/reset controls, and 5-part structured site briefings.
3. **03 — Road Safety:** Zone-level fatal vs. non-fatal comparison, crash-volume vs. fatal-share scatter quadrant, 2023–2025 recurring Top-10 analysis, and searchable 53-station crash registry.
4. **04 — Violations:** Behavioural group filter, category share bars, 2018–2025 group trajectories, 2016–2018 drink-and-drive seasonality, and 40-category ledger explicitly displaying `Missing (NULL)`.
5. **05 — Congestion:** Historical (Jan 2022–Aug 9, 2024) controls by year, 8 areas, and weekday/weekend; area ranking, monthly speed vs. congestion trend, congestion vs. speed scatter, and ceiling-cap audit table.
6. **06 — Enforcement:** 15-year (2011–2025) automated vs. manual bookings trend, ₹/Lakh/Crore fine collections, average fine per case, and non-causal interpretation notes.
7. **07 — Government Action Plan:** Interactive station and corridor priority weighting sliders, presets (`Fatal Focus`, `Balanced`, `Volume`), transparent scoring methodology, illustrative scenario estimator, CSV export, and print brief.
8. **08 — Executive Insights:** Five verified key findings, interactive Priority Action Matrix, `Explore Supporting Analysis →` cross-view filter jumps, and an automated 5-part executive summary.
9. **09 — Sources & Methods:** Complete dataset provenance table, verification audit, limitations ledger, and project stack overview.

---

### 8. Key Analytical Findings

- **2025 Road Crashes (`53` stations):** `4,890` total crashes, `807` fatal crashes, `4,083` non-fatal crashes, and a `16.50%` fatal crash share (compared to `4,800` total and `852` fatal crashes across `50` stations in `2024`; coverage expansion affects cross-year totals). *Note: Fatal crash counts measure incidents, not the number of people killed.*
- **2025 Top Police Stations:** `K R Puram` recorded `267` total crashes (`34` fatal), `Yalahanka` recorded `257` total crashes and the highest fatal crash count (`54` fatal, `21.01%`), and `Chikkajala` recorded `214` total crashes (`48` fatal, `22.43%`).
- **Recurring High-Crash Stations (2023–2025):** Five stations appeared in the Top 10 for total crashes across all 3 years: **K R Puram (`762`)**, **Yalahanka (`735`)**, **Kengeri (`656`)**, **Kamakshipalya (`578`)**, and **Electronic City (`552`)**. Seven stations appeared in the Top 10 for fatal crashes across all 3 years (`Yalahanka`, `Int. Aiport`, `Electronic City`, `Chikkajala`, `Kengeri`, `Whitefield`, `K R Puram`). *Raw station counts are not exposure-adjusted crash-risk rates.*
- **Traffic Violations (2025):** Recorded offences totalled `6,988,400`, led by `Rider- without Helmet` (`2,033,259`) and `Pillion Rider- without Helmet` (`1,127,924` — combined `3,161,183` or `45.23%`), followed by `Wrong parking` (`1,116,278`). These figures reflect enforcement and detection activity rather than measured driver behaviour rates.
- **Historical Congestion (Jan 2022–Aug 9, 2024):** Across `8,936` records (mean index `80.82`, mean speed `39.45 km/h`, mean TTI `1.38x`), **Koramangala** (`93.99` index, `75.5%` at cap) and **M.G. Road** (`90.58`, `63.3%` at cap) showed the highest dataset averages, led at road level by **Sony World Junction** (`94.13`, `77.0%` at cap).
- **Enforcement & Fines (2011–2025):** Automated enforcement expanded from `4.7%` (`164,592` of `3,475,474`) in 2011 to `87.8%` (`6,138,868` of `6,989,380`) in 2025 (peaking at `97.2%` in 2023). Fine collections reached `₹258.17 Cr` (`₹2,58,16,69,480`, `₹369.37`/case) in 2025 vs. `₹84.91 Cr` (`₹102.42`/case) in 2024.

---

### 9. Interactive Dashboard Screenshots

All screenshots below were captured directly from the live deployed Vercel application at `1440×900`.

| **01 — Overview** | **02 — Traffic & Safety Map** |
| :---: | :---: |
| ![Overview Dashboard](docs/screenshots/overview.png) | ![Traffic and Safety Map](docs/screenshots/traffic-safety-map.png) |
| **03 — Road Safety** | **05 — Congestion (Historical 2022–2024)** |
| ![Road Safety Analysis](docs/screenshots/road-safety.png) | ![Historical Congestion](docs/screenshots/congestion.png) |
| **07 — Government Action Plan** | **08 — Executive Insights** |
| ![Government Action Plan](docs/screenshots/government-action-plan.png) | ![Executive Insights](docs/screenshots/executive-insights.png) |

---

### 10. Prioritisation Methodology

Priority rankings in **07 — Government Action Plan** are **relative screening indicators** based on observed dataset metrics — not scientifically validated predictions of future crashes.

- **Police Station Input Variables:**
  - `F` = Fatal crashes in selected year
  - `T` = Total crashes in selected year
  - `R` = Combined Top-10 appearances in 2023–2025 (`Total` + `Fatal`, capped at `6`)
  - `S` = Fatal crash share (`100 × Fatal / Total`)
- **Min-Max Normalisation (`0–100`):** Each variable is scaled relative to the active slice maximum (`X_norm = 100 × X / max(X)`), with recurrence scaled as `min(100, 100 × (recTotal + recFatal) / 6)` and zero-denominator guards.
- **Weighted Score Formula:**
  `Score = (wF·F_norm + wT·T_norm + wR·R_norm + wS·S_norm) / (wF + wT + wR + wS)`
  Default balanced weights: `40 / 25 / 20 / 15` (presets: `Fatal Focus` `50/15/15/20`, `Volume` `20/45/25/10`; zero-sum weights safely return `0`).
- **Priority Tiers:** Sorted descending by score with alphabetical tie-break. **Tier 1 (Critical):** Rank `≤ 8` or Score `≥ 65`; **Tier 2 (High):** Rank `≤ 18` or Score `≥ 45`; **Tier 3:** Monitor.
- **Corridor Prioritisation (Independent):** Scores the 16 historical congestion roads using Avg Congestion, Speed Deficit, Incident Reports, and Cap Saturation % (`35 / 25 / 20 / 20` defaults) without joining to police stations.
- **Scenario Estimator Assumptions:** Scales user-selected reduction percentages across Tier-1 or recurring stations to show *Estimated fatal crashes prevented*, *Estimated non-fatal crashes prevented*, and *Illustrative remaining fatal crashes* (clamped at `0`). Explicitly labelled as an illustrative scenario, not a causal forecast.
- **Evaluation KPIs:** Quarterly fatal crashes and fatal share vs. 2023–2025 baseline and untreated zone peers; uncapped hourly corridor travel times and `% days below 100 cap`; independent roadside compliance sampling.

---

### 11. Recommendations

To maintain analytical discipline, the dashboard separates **verified observations** from **hypotheses to investigate** and **candidate interventions**:

- **Site-Level Safety Audits & FIR Geocoding:** Geocode exact collision coordinates inside Tier-1 recurring jurisdictions (`K R Puram`, `Yalahanka`, `Kengeri`, `Kamakshipalya`, `Electronic City`) to isolate specific blackspot stretches rather than treating entire station boundaries as hotspots.
- **Speed Management & Pedestrian Audits:** Investigate high-fatal-share arterial jurisdictions (`Yalahanka`, `Chikkajala`, `Int. Aiport`, `Electronic City`) for speed differentials, nighttime lighting gaps, and unprotected pedestrian crossings before deploying speed-calming or refuge-island treatments.
- **Junction Design & Curb Management:** Evaluate signal phase timing, turning-pocket geometry, and tow-away curb enforcement on high-volume urban conflict stations and historically saturated corridors (`Koramangala`, `M.G. Road`, `Indiranagar`).
- **Telemetry Upgrades & Controlled Evaluation:** Replace ceiling-capped congestion indices with uncapped hourly speed sensors, collect AADT traffic-exposure counts, and evaluate interventions using before-vs-after comparisons against untreated control corridors.

---

### 12. Project Architecture & Repository Structure

```text
Raw Sources (DataSets/ & BTP/OpenCity CSVs)
  ↓
Data Cleaning & QA Auditing (Excel Workbooks + Excluded Subtotals & NULL Preservation)
  ↓
PostgreSQL Schema & Exploratory SQL (Bengaluru_SQL_Analysis/sql/)
  ↓
Deterministic JSON Pipeline (dashboard/scripts/build_data.py → trafficData.json)
  ↓
React + Vite Interactive Dashboard (9 Code-Split Views, Recharts, Leaflet + OSM)
  ↓
Priority Scoring, Illustrative Scenarios & Evidence-Based Action Matrix
```

```text
bengaluru-smart-traffic-analytics/
├── README.md
├── Problem Statement.txt
├── Bengaluru_SQL_Analysis/
│   ├── data/                  # Cleaned CSVs & QA Excel workbooks
│   ├── sql/                   # PostgreSQL schema, import & EDA SQL scripts
│   └── README.md
├── dashboard/
│   ├── public/                # Static Bengaluru civic & corridor images
│   ├── scripts/               # build_data.py CSV-to-JSON pipeline
│   ├── src/                   # React views, Leaflet map, charts & analytics utils
│   ├── package.json
│   ├── vite.config.js
│   └── vercel.json
├── DataSets/                  # Raw source CSV extracts
├── docs/
│   └── screenshots/           # Live dashboard PNG screenshots
└── .gitignore
```

---

### 13. Installation and Local Setup

Prerequisites: **Node.js** (v18+ recommended) and **npm** (plus **Python 3** only if rebuilding `trafficData.json` from CSVs).

```bash
# 1. Clone the repository
git clone https://github.com/ravi8147-2005/bengaluru-smart-traffic-analytics.git
cd bengaluru-smart-traffic-analytics/dashboard

# 2. Install frontend dependencies
npm install

# 3. Start the local Vite development server
npm run dev

# 4. Build the production bundle (outputs to dashboard/dist)
npm run build
```

Optional — regenerate `dashboard/src/data/trafficData.json` from cleaned CSV extracts:

```bash
cd dashboard
npm run build-data
```

---

### 14. Deployment

The frontend is deployed as a static Vite application on **Vercel** using [dashboard/vercel.json](dashboard/vercel.json) (`Root Directory: dashboard`, `Framework Preset: Vite`, `Build Command: npm run build`, `Output Directory: dist`, SPA rewrite `/(.*) -> /index.html`).

- **Live Production URL:** [https://bengaluru-smart-traffic-analytics.vercel.app/](https://bengaluru-smart-traffic-analytics.vercel.app/)

---

### 15. Limitations

- **Historical, Not Real-Time:** Congestion data spans Jan 1, 2022 – Aug 9, 2024 only; no live traffic or live enforcement feed is connected.
- **Changing Reporting Coverage:** Police stations expanded from `44` (2018–22) to `48` (2023), `50` (2024), and `53` (2025), affecting raw cross-year totals.
- **Approximate Geographic References:** Station markers represent approximate jurisdictional centroids, not exact crash GPS coordinates.
- **Incompatible Spatial & Temporal Granularity:** Crash, violation, enforcement, and congestion datasets cover different periods and geographic units and are not spatially joined.
- **Missing Exposure Denominators:** Absence of vehicle-km / AADT volume prevents computing true per-vehicle crash-risk rates.
- **Congestion Metric Quality:** High shares of `100` congestion index (`43.5%`) and `1.5` TTI (`58.5%`) suggest ceiling capping; `traffic_volume` units/intervals are unverified; no time-of-day column exists.
- **Correlation ≠ Causation:** Observed associations between traffic metrics, enforcement counts, and crashes do not establish causal effects.
- **Assumption-Driven Scenarios:** Action Plan reduction projections depend entirely on user-chosen target percentages.

---

### 16. Future Improvements

- Integrate verified road-segment / GPS-geocoded crash microdata for sub-station blackspot isolation.
- Incorporate AADT traffic-volume counts to compute exposure-adjusted crash and fatality rates.
- Add hourly time-of-day speed and volume telemetry free from ceiling caps.
- Complete manual QA on historical planning documents (such as CMP 2020) before integrating long-term baselines.
- Add structured before-vs-after evaluation tracking as verifiable intervention dates become available.
- Automate periodic dataset validation and JSON regeneration where reliable public APIs or structured releases exist.

---

### 17. Author

- **GitHub:** [RAVI8147-2005 (`ravi8147-2005`)](https://github.com/ravi8147-2005)
- **Repository:** [bengaluru-smart-traffic-analytics](https://github.com/ravi8147-2005/bengaluru-smart-traffic-analytics)
