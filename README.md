# Bengaluru Smart Traffic Analytics

An end-to-end **Data Analytics & Decision-Support Portfolio Project** transforming multi-source Bengaluru road-crash, traffic-violation, enforcement, and historical congestion datasets into an interactive React + Vite web dashboard.

**Workflow:** `Python → PostgreSQL SQL → Data Analysis → Visualization → Decision Support → Evidence-Based Recommendations`

> **Independent Project Disclaimer:** This website is an independent data-analytics and decision-support prototype created for portfolio and analytical demonstration purposes. It is **not** an officially endorsed government system, certified safety forecast, or real-time traffic feed.

---

## Problem Statement

Bengaluru experiences persistent traffic congestion, corridor bottlenecks, and road-safety challenges across diverse arterial corridors and police jurisdictions. Without systematic cleaning and analysis across crash, violation, enforcement, and mobility datasets, it is difficult to distinguish recurring structural hotspots from one-year fluctuations, identify priority locations for site-level investigation, and define measurable before-vs-after evaluation metrics.

## Project Objectives

1. **Identify Hotspots & Trends:** Quantify annual and recurring high-crash police stations (2018–2025) while accounting for reporting-station coverage changes.
2. **Audit Enforcement & Violations:** Analyze recorded offence categories (2018–2025), 15-year automation shifts (2011–2025), and seasonal drink-and-drive records (2016–2018).
3. **Evaluate Historical Congestion:** Profile 8 Bengaluru areas and 16 monitored roads (Jan 2022–Aug 9, 2024), explicitly surfacing ceiling-cap saturation (`congestion_level = 100` and `travel_time_index = 1.5`).
4. **Support Prioritized Decisions:** Provide transparent, adjustable multi-criteria weighting models, illustrative target scenarios, and traceable action matrices with measurable evaluation KPIs.
5. **Maintain Analytical Rigor:** Separate correlation from causation, preserve `NULL` values instead of replacing them with zero, and avoid invalid spatial joins across incompatible geographies.

---

## Technologies Used

- **Data Auditing & Preprocessing:** Python 3, Microsoft Excel QA workbooks
- **Relational Modeling & EDA:** PostgreSQL (`traffic.*` schema, SQL window functions & reconciliation checks)
- **Frontend Application:** React 18 (lazy-loaded route chunks), Vite 6, Tailwind CSS v4
- **Data Visualization & GIS:** Recharts, Leaflet + OpenStreetMap street tiles, Lucide React icons
- **Deployment Target:** Vercel (static Vite build with SPA rewrite configuration)

---

## Dataset Descriptions & Sources

| Dataset | Classification | Period | Coverage & Granularity | Records | Key Notes |
| --- | --- | --- | --- | --- | --- |
| `crashes.csv` | Official Source Extract (Cleaned) | 2018 – 2025 | Bengaluru Traffic Police stations (44 in 2018–22; 48 in 2023; 50 in 2024; 53 in 2025) | 371 station-years | `fatal_crashes` kept distinct from `people_killed` (`NULL` in 2024–25) |
| `offences.csv` & `offence_totals.csv` | Official Source Extract (Cleaned) | 2018 – 2025 | Citywide, 40 offence categories × 8 years | 320 + 8 totals | Missing cells kept as SQL `NULL`; 2025 total = `6,988,400` |
| `enforcement.csv` | Official Source Extract (Cleaned) | 2011 – 2025 | Citywide annual totals | 15 annual rows | Includes M.V. Act, K.P. Act & Automation totals (`6,989,380` in 2025) |
| `drink_drive.csv` | Official Source Extract (Cleaned) | Jan 2016 – Feb 2018 | Citywide monthly cases | 12 monthly rows | 2018 populated for Jan–Feb only (`Mar–Dec` `NULL`) |
| `congestion.csv` | Third-Party Dataset (*Bangalore Traffic Pulse*) | Jan 1, 2022 – Aug 9, 2024 | 8 areas, 16 monitored roads (daily) | 8,936 observations | Historical only (not live); no time-of-day field; high cap rates |
| Historical CMP 2020 | Historical Planning Report | 2020 Reference | Citywide summary | Excluded (0 loaded) | Excluded pending manual extraction QA |

Raw source CSVs reside in `DataSets/`, cleaned extracts and SQL scripts reside in `Bengaluru_SQL_Project_Step6/`, and the pre-built static JSON bundle consumed by the React app is `dashboard/src/data/trafficData.json`.

---

## Data Cleaning & Preprocessing

- Excluded aggregate/subtotal rows from `crashes.csv` and `drink_drive.csv` (the source 2016 drink-and-drive total row differed from the monthly sum by 100 cases and was excluded).
- Preserved missing values as SQL `NULL` (such as 13 unrecorded offence categories in 2023 and 2025, and unreported `people_killed` / `people_injured` in 2024–2025 crash files).
- Kept `Chickpet` (2023–2024) and `Sheshadripuram/Chickpet` (2025) distinct rather than assuming boundary equivalence.
- Verified annual offence sums against reported totals (`offence_totals.csv`) and documented the `980`-case K.P. Act difference between 2025 offence category totals (`6,988,400`) and the enforcement ledger (`6,989,380`).
- Flagged ceiling-capped congestion observations (`3,884` rows at `congestion_level = 100`; `5,226` rows at `travel_time_index = 1.5`).

---

## SQL & Python Analytical Workflow

1. **PostgreSQL Schema & Import (`Bengaluru_SQL_Project_Step6/`):**
   - `01_create_tables.sql` creates the `traffic` schema and normalized tables.
   - `02_import_psql.sql` documents `\copy` ingestion from cleaned CSVs.
   - `03_analysis_queries.sql` and `data/SQL_EDA_ANALYSIS.sql` compute annual totals, `ROW_NUMBER()` Top-10 recurring rankings (2023–2025), category share percentages, and descriptive area/road congestion metrics without cross-joining police stations to congestion areas.
2. **Deterministic Web Pipeline (`dashboard/scripts/build_data.py`):**
   - Reads the 6 cleaned CSVs directly and generates `dashboard/src/data/trafficData.json` (`~232 KB`) so the React frontend runs as a fast static app with zero dependency on local Windows paths or a live PostgreSQL instance.

---

## Nine Dashboard Sections

1. **01 — Overview:** Executive KPIs, Bengaluru civic banner, station reference map, 2018–2025 crash trend, top offences, enforcement snapshot, and historical congestion summary.
2. **02 — Traffic & Safety Map:** Dual-layer Leaflet + OpenStreetMap GIS explorer with approximate station and historical corridor pins, clustering, reset controls, and 5-part structured location briefings.
3. **03 — Road Safety:** Zone comparison, crash-volume vs fatal-share quadrant, 2023–2025 recurring Top-10 hotspots, and searchable station registry.
4. **04 — Violations:** Behavioural group breakdown, multi-year trends (2018–2025), 2016–2018 drink-and-drive seasonality, and 40-category ledger preserving `Missing (NULL)`.
5. **05 — Congestion:** Historical Jan 2022–Aug 9, 2024 area/road rankings, monthly speed vs congestion trends, congestion vs speed scatter, and ceiling-cap audit.
6. **06 — Enforcement:** 15-year (2011–2025) automated vs manual policing shift, ₹/Lakh/Crore fine collections, and annual ledger.
7. **07 — Govt Action Plan:** Interactive station and corridor priority weighting sliders, transparent scoring methodology, illustrative scenario estimator, CSV export, and print brief.
8. **08 — Executive Insights:** Five verified key findings, interactive Priority Action Matrix with `Explore Supporting Analysis →` drilldowns, and automated executive summary.
9. **09 — Sources & Methods:** Full dataset metadata, provenance classification, verification status, data limitations, and project technology overview.

---

## Key Findings (Verified from Cleaned Datasets)

- **Crash Totals & Coverage:** In **2025** (`53` stations), Bengaluru recorded **4,890** crashes (**807** fatal, **4,083** non-fatal, **16.50%** fatal share) compared to **4,800** crashes (**852** fatal) across `50` stations in **2024**.
- **Recurring Hotspots (2023–2025):** Five stations appeared in the Top 10 for total crashes across all 3 years: **K R Puram (762)**, **Yalahanka (735)**, **Kengeri (656)**, **Kamakshipalya (578)**, and **Electronic City (552)**.
- **Historical Congestion (Jan 2022–Aug 2024):** **Koramangala** (`93.99` avg index, `75.5%` at cap) and **M.G. Road** (`90.58`, `63.3%` at cap) recorded the highest dataset averages, led by **Sony World Junction** (`94.13`, `35.98 km/h`).
- **Recorded Violations (2025):** Of **6,988,400** recorded cases, **Rider + Pillion without Helmet** totaled **3,161,183** (`45.23%`), followed by **Wrong Parking** (`1,116,278`).
- **Enforcement Shift (2011–2025):** Automated enforcement grew from **4.7%** (2011) to **87.8%** (2025, peaking at **97.2%** in 2023). In 2025, **6,989,380** total cases yielded **₹258.17 Cr** (`₹369.37`/case).

---

## Screenshots

Initial design concept mockups included in the repository root:

- `dashboard image 1.png`
- `dashboard image 2.png`

*(After deploying or running locally, you can capture and add live production screenshots of the 9-page React dashboard here.)*

---

## Installation & Local Setup

```bash
# 1. Clone the repository
git clone https://github.com/<your-username>/<your-repo>.git
cd <your-repo>/dashboard

# 2. Install dependencies
npm install

# 3. Start local development server
npm run dev

# 4. Build production bundle (outputs to dashboard/dist)
npm run build
```

Optional — regenerate `dashboard/src/data/trafficData.json` from the cleaned CSVs (requires Python 3):

```bash
cd dashboard
npm run build-data
```

---

## Deployment Instructions (Vercel)

This project includes a Vercel SPA rewrite configuration in `dashboard/vercel.json`.

### Option A: Vercel Dashboard (GitHub Integration)
1. Push this repository to GitHub (`main` branch).
2. Open **Vercel → Add New Project → Import Git Repository**.
3. Set **Root Directory** to `dashboard`.
4. Verify settings:
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
5. Click **Deploy**.

### Option B: Vercel CLI
```bash
cd dashboard
npx vercel --prod
```

---

## Data Limitations

- **Coverage & Labels:** Crash station counts expanded from 44 (2018–2022) to 48 (2023), 50 (2024), and 53 (2025); raw counts are not per-vehicle risk rates because traffic exposure (AADT / vehicle-km) is unavailable.
- **Unreported Deaths/Injuries:** Station-level `people_killed` and `people_injured` are `NULL` in 2024–2025 extracts; fatal crash counts measure incidents only.
- **Approximate Map Coordinates:** Map pins represent approximate police-station or corridor reference coordinates, not exact collision GPS locations.
- **Enforcement ≠ Behaviour:** Violation and fine figures measure detection/enforcement activity and statutory penalty structures rather than true violation prevalence or road-safety proof.
- **Historical Congestion Only:** `congestion.csv` covers Jan 1, 2022 – Aug 9, 2024 only, lacks time-of-day timestamps, has unverified volume units, and exhibits probable ceiling capping (`100` index / `1.5` TTI).
