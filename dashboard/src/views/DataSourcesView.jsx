import React from 'react';
import { Database, ShieldAlert, FileCode2, Info, CheckCircle2, ExternalLink } from 'lucide-react';
import ChartCard from '../components/ChartCard';
import CaveatBanner from '../components/CaveatBanner';
import data from '../data/trafficData.json';
import { formatIN } from '../utils/formatters';

export default function DataSourcesView() {
  const datasets = [
    {
      name: 'Bengaluru Road Crashes (crashes.csv)',
      provider: 'Official Government Source (Bengaluru Traffic Police / OpenCity extracts)',
      originBadge: 'Official Govt Data',
      period: '2018 – 2025',
      coverage: 'Bengaluru Traffic Police stations (44 in 2018–22; 48 in 2023; 50 in 2024; 53 in 2025)',
      granularity: 'Police station × Year',
      rows: formatIN(data.metadata.crashRows),
      limitations:
        'Station boundaries/counts change across years; no traffic-volume denominator; 2024–25 deaths/injuries unreported (NULL); map plots approximate station centroids only.',
      sourceUrl: 'https://btp.gov.in/',
      sourceLabel: 'btp.gov.in',
      linkNote: 'Automated check timed out; compiled from local verified CSVs',
      verifiedDate: '2026-12-14 (local CSV audit)',
    },
    {
      name: 'Traffic Offences & Annual Totals (offences.csv, offence_totals.csv)',
      provider: 'Official Government Source (Bengaluru Traffic Police / OpenCity)',
      originBadge: 'Official Govt Data',
      period: '2018 – 2025',
      coverage: 'Citywide Bengaluru Traffic Police (40 offence categories × 8 years)',
      granularity: 'Offence category × Year',
      rows: `${formatIN(data.metadata.offenceRows)} + 8 totals`,
      limitations:
        'Reflects enforcement/detection activity, not true driving violation rates; missing cells kept as NULL; differs from Enforcement ledger by 980 K.P. Act cases in 2025 (69,88,400 vs 69,89,380).',
      sourceUrl: 'https://data.opencity.in/',
      sourceLabel: 'data.opencity.in',
      linkNote: 'Portal returned HTTP 403 to bot check; verified via local CSVs',
      verifiedDate: '2026-12-14 (local CSV audit)',
    },
    {
      name: 'Traffic Enforcement & Fines (enforcement.csv)',
      provider: 'Official Government Source (Bengaluru Traffic Police)',
      originBadge: 'Official Govt Data',
      period: '2011 – 2025',
      coverage: 'Citywide Bengaluru Traffic Police',
      granularity: 'Annual aggregate',
      rows: formatIN(data.metadata.enforcementRows),
      limitations:
        'Fine revenue & automated bookings reflect statutory penalty changes, camera uptime, and recovery drives — not automatic proof of safer roads.',
      sourceUrl: 'https://btp.gov.in/',
      sourceLabel: 'btp.gov.in',
      linkNote: 'Automated check timed out; verified via local CSVs',
      verifiedDate: '2026-12-14 (local CSV audit)',
    },
    {
      name: 'Monthly Drink & Drive Cases (drink_drive.csv)',
      provider: 'Official Government Source (Bengaluru Traffic Police / OpenCity)',
      originBadge: 'Official Govt Data',
      period: 'Jan 2016 – Feb 2018',
      coverage: 'Citywide Bengaluru Traffic Police',
      granularity: 'Month × Year',
      rows: formatIN(data.metadata.drinkDriveRows),
      limitations:
        '2018 includes Jan–Feb only (Mar–Dec NULL); source 2016 annual total row differed from monthly sum by 100 cases and was excluded.',
      sourceUrl: 'https://data.opencity.in/',
      sourceLabel: 'data.opencity.in',
      linkNote: 'Portal returned HTTP 403 to bot check; verified via local CSVs',
      verifiedDate: '2026-12-14 (local CSV audit)',
    },
    {
      name: 'Bangalore Traffic Pulse (congestion.csv)',
      provider: 'Third-Party Hosted Dataset (Banglore_traffic_Dataset.csv)',
      originBadge: 'Third-Party Dataset',
      period: 'Jan 1, 2022 – Aug 9, 2024',
      coverage: '8 Bengaluru areas, 16 monitored roads/intersections',
      granularity: 'Date × Area × Road (no hour-of-day)',
      rows: formatIN(data.metadata.congestionRows),
      limitations:
        'Historical only (NOT real-time); 43.5% at congestion=100 & 58.5% at TTI=1.5 suggest capping; volume units/provenance unverified; incident_reports ≠ police crashes.',
      sourceUrl: 'https://www.kaggle.com/',
      sourceLabel: 'kaggle.com',
      linkNote: 'HTTP 200 verified; local CSV audited',
      verifiedDate: '2026-12-14 (local CSV & HTTP audit)',
    },
    {
      name: 'Historical CMP 2020 Extract',
      provider: 'Independently Compiled / Historical Planning Report',
      originBadge: 'Excluded Report',
      period: '2020 Reference Report',
      coverage: 'Citywide mobility planning summary',
      granularity: 'Report summary',
      rows: 'Excluded (0 loaded)',
      limitations:
        'Intentionally excluded from dashboard calculations pending manual extraction quality assurance.',
      sourceUrl: null,
      sourceLabel: 'Local project archive',
      linkNote: 'Not loaded into dashboard',
      verifiedDate: 'Pending manual QA',
    },
  ];

  return (
    <div className="space-y-5">
      <CaveatBanner title="Independent Prototype &amp; Source Attribution Notice" tone="info">
        <strong>Bengaluru Smart Traffic Analytics</strong> is an independent data-analytics and decision-support prototype —{' '}
        <strong>not</strong> an officially endorsed government system. Not all datasets are government-verified: official BTP/OpenCity extracts are strictly separated from the third-party traffic congestion dataset.
      </CaveatBanner>

      {/* Dataset Inventory Table */}
      <ChartCard
        title="Dataset Inventory, Provenance, Coverage &amp; Verification Audit"
        subtitle="Full metadata across official extracts, third-party hosted data, and excluded historical reports"
        rightSlot={<Database className="h-4 w-4 text-[#2B5B84]" />}
        actionTone="steel"
        actionPoint="Verify source classification and date range before comparing crash, violation, and congestion indicators."
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F4F5F7] text-[10.5px] font-bold uppercase tracking-wider text-[#475569]">
              <tr>
                <th className="px-3 py-2.5">Dataset Name</th>
                <th className="px-3 py-2.5">Provider &amp; Classification</th>
                <th className="px-3 py-2.5">Period</th>
                <th className="px-3 py-2.5">Coverage &amp; Granularity</th>
                <th className="px-3 py-2.5 text-right">Records</th>
                <th className="px-3 py-2.5">Known Limitations</th>
                <th className="px-3 py-2.5">Source Link &amp; Last Verified</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF0F3]">
              {datasets.map((d) => (
                <tr key={d.name} className="align-top hover:bg-[#F8FAFC]">
                  <td className="px-3 py-2.5 font-bold text-[#141A23] min-w-[170px]">{d.name}</td>
                  <td className="px-3 py-2.5 min-w-[170px]">
                    <span
                      className={`inline-block rounded px-1.5 py-0.5 text-[10.5px] font-bold ${
                        d.originBadge === 'Official Govt Data'
                          ? 'bg-emerald-50 text-[#15803D]'
                          : d.originBadge === 'Third-Party Dataset'
                          ? 'bg-amber-50 text-[#B45309]'
                          : 'bg-[#F1F5F9] text-[#475569]'
                      }`}
                    >
                      {d.originBadge}
                    </span>
                    <div className="mt-1 text-[11px] text-[#475569]">{d.provider}</div>
                  </td>
                  <td className="px-3 py-2.5 whitespace-nowrap font-mono-num text-[#334155]">
                    {d.period}
                  </td>
                  <td className="px-3 py-2.5 min-w-[190px] text-[#334155]">
                    <div className="font-medium text-[#141A23]">{d.coverage}</div>
                    <div className="mt-0.5 text-[11px] text-[#64748B]">Granularity: {d.granularity}</div>
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono-num font-bold text-[#141A23] whitespace-nowrap">
                    {d.rows}
                  </td>
                  <td className="px-3 py-2.5 text-[#475569] min-w-[220px]">{d.limitations}</td>
                  <td className="px-3 py-2.5 min-w-[170px]">
                    {d.sourceUrl ? (
                      <a
                        href={d.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-[#2B5B84] hover:underline"
                      >
                        {d.sourceLabel} <ExternalLink className="h-3 w-3" />
                      </a>
                    ) : (
                      <span className="font-semibold text-[#475569]">{d.sourceLabel}</span>
                    )}
                    <div className="mt-0.5 text-[10.5px] text-[#64748B]">{d.linkNote}</div>
                    <div className="mt-0.5 font-mono-num text-[10px] text-[#475569]">
                      Verified: {d.verifiedDate}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ChartCard>

      {/* Analytical Workflow & About Project */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ChartCard
          title="Analytical Methodology &amp; Data Pipeline"
          subtitle="Python → SQL → Data Analysis → Visualization → Decision Support → Recommendations"
          rightSlot={<CheckCircle2 className="h-4 w-4 text-[#15803D]" />}
          actionTone="green"
          actionPoint="Run 'npm run build-data' inside dashboard/ after updating any CSV to regenerate trafficData.json deterministically."
        >
          <ol className="space-y-2.5 text-xs leading-relaxed text-[#334155]">
            <li className="rounded-lg border border-[#E6E9EE] bg-[#F8F9FB] p-3">
              <strong>1. Cleaning &amp; Workbook QA:</strong> Removed aggregate/subtotal rows, preserved SQL NULLs, and reconciled category sums against official annual totals.
            </li>
            <li className="rounded-lg border border-[#E6E9EE] bg-[#F8F9FB] p-3">
              <strong>2. PostgreSQL Schema &amp; EDA Queries:</strong> Modeled under <code>traffic.*</code> (<code>01_create_tables.sql</code>, <code>03_analysis_queries.sql</code>) using deterministic <code>ROW_NUMBER()</code> alphabetical tie-breaks.
            </li>
            <li className="rounded-lg border border-[#E6E9EE] bg-[#F8F9FB] p-3">
              <strong>3. Python Deterministic Export (build_data.py):</strong> Builds <code>trafficData.json</code> directly from the 6 CSV extracts without fabricating missing coordinates or totals.
            </li>
            <li className="rounded-lg border border-[#E6E9EE] bg-[#F8F9FB] p-3">
              <strong>4. Data Update Cadence:</strong> Static verified snapshot (crashes &amp; enforcement through 2025; third-party congestion through August 9, 2024). No live feed is connected.
            </li>
          </ol>
        </ChartCard>

        <ChartCard
          title="About Project &amp; Technology Stack"
          subtitle="Portfolio architecture &amp; analytical guardrails"
          rightSlot={<FileCode2 className="h-4 w-4 text-[#141A23]" />}
          actionTone="amber"
          actionPoint="Demonstrates end-to-end civic analytics from raw CSV/SQL auditing to transparent interactive decision tooling."
        >
          <div className="space-y-3 text-xs leading-relaxed text-[#334155]">
            <p className="rounded-lg border border-[#E6E9EE] bg-[#F8F9FB] p-3">
              <Info className="mr-1.5 -mt-0.5 inline h-3.5 w-3.5 text-[#2B5B84]" />
              <strong>Project Purpose:</strong> Convert Bengaluru crash, violation, enforcement, and congestion datasets into transparent, non-causal intelligence that highlights where issues recur and how interventions can be evaluated.
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-lg border border-[#E6E9EE] bg-white p-3">
                <p className="font-bold text-[#141A23]">Data &amp; SQL</p>
                <p className="mt-1 text-[#475569]">PostgreSQL SQL, Excel QA, Python CSV-to-JSON pipeline</p>
              </div>
              <div className="rounded-lg border border-[#E6E9EE] bg-white p-3">
                <p className="font-bold text-[#141A23]">Frontend</p>
                <p className="mt-1 text-[#475569]">React 18 (lazy routes), Vite 6, Tailwind CSS v4, Lucide</p>
              </div>
              <div className="rounded-lg border border-[#E6E9EE] bg-white p-3">
                <p className="font-bold text-[#141A23]">Charts &amp; GIS</p>
                <p className="mt-1 text-[#475569]">Recharts, Leaflet + OpenStreetMap street tiles</p>
              </div>
              <div className="rounded-lg border border-[#E6E9EE] bg-white p-3">
                <p className="font-bold text-[#141A23]">Guardrails</p>
                <p className="mt-1 text-[#475569]">Correlation ≠ causation, NULL preservation, no spatial joins</p>
              </div>
            </div>
            <div className="flex items-start gap-2 rounded-lg border border-[#F3D9A4] bg-[#FFFBEB] p-3 text-[#78350F]">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" />
              <span>
                Independent portfolio prototype — not an official government portal or certified safety forecast.
              </span>
            </div>
          </div>
        </ChartCard>
      </div>
    </div>
  );
}
