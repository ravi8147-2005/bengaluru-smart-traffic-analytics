import React, { useMemo, useState } from 'react';
import { ArrowRight, FileText, Search, Layers } from 'lucide-react';
import data from '../data/trafficData.json';
import ChartCard from '../components/ChartCard';
import CaveatBanner from '../components/CaveatBanner';
import {
  DEFAULT_CORRIDOR_WEIGHTS,
  DEFAULT_STATION_WEIGHTS,
  aggregateCongestion,
  computeCorridorPriorities,
  computeStationPriorities,
  getCrashSummary,
} from '../utils/analytics';
import { formatCompactIN, formatIN, formatRupeesCr } from '../utils/formatters';

export default function ExecutiveInsightsView({ year, zone, onNavigateWithFilter }) {
  const [matrixFilter, setMatrixFilter] = useState('all'); // all | station | corridor
  const [searchTerm, setSearchTerm] = useState('');

  const crashSummary = useMemo(() => getCrashSummary(year, zone), [year, zone]);
  const congestion = useMemo(
    () => aggregateCongestion({ year: 'All', area: 'All', dayType: 'All' }),
    []
  );

  // Finding 1: 3/3-yr recurring stations (2023-2025)
  const recurring3Yr = useMemo(
    () => data.recurringTotal.filter((r) => r.appearances === 3),
    []
  );

  // Finding 2: Top fatal stations in selected year
  const topFatalStations = useMemo(() => {
    return crashSummary.rows
      .slice()
      .sort((a, b) => b.fatal - a.fatal || a.station.localeCompare(b.station))
      .slice(0, 5);
  }, [crashSummary.rows]);

  // Finding 4: Offences in selected year
  const yearTotalRow = useMemo(
    () =>
      data.offenceTotals.find((t) => t.year === year) ||
      data.offenceTotals[data.offenceTotals.length - 1],
    [year]
  );
  const topOffences = useMemo(() => {
    return data.offences
      .filter((o) => o.year === year && o.cases !== null && o.offence !== 'Others')
      .sort((a, b) => b.cases - a.cases)
      .slice(0, 4);
  }, [year]);
  const helmetCombo = useMemo(() => {
    const r =
      data.offences.find((o) => o.year === year && o.offence === 'Rider- without Helmet')?.cases || 0;
    const p =
      data.offences.find((o) => o.year === year && o.offence === 'Pillion Rider- without Helmet')
        ?.cases || 0;
    return r + p;
  }, [year]);

  // Finding 5: Enforcement
  const enfLatest = useMemo(
    () => data.enforcement.find((e) => e.year === year) || data.enforcement[data.enforcement.length - 1],
    [year]
  );
  const enfFirst = data.enforcement[0];
  const enfPeakAuto = useMemo(
    () =>
      data.enforcement
        .slice()
        .sort((a, b) => b.automationSharePct - a.automationSharePct)[0],
    []
  );

  // Priority Action Matrix combining top station priorities & top historical corridor priorities
  const actionMatrix = useMemo(() => {
    const stations = computeStationPriorities(DEFAULT_STATION_WEIGHTS, year, zone)
      .slice(0, 8)
      .map((s) => ({
        id: `st-${s.station}`,
        domain: 'station',
        rankLabel: `Safety #${s.rank}`,
        location: `${s.station} (${s.zone} Zone)`,
        problem: s.archetype,
        evidence: `${formatIN(s.total)} total crashes, ${formatIN(s.fatal)} fatal (${s.fatalSharePct}%) in ${year}; Top-10 in ${s.recTotalYrs}/3 total & ${s.recFatalYrs}/3 fatal yrs (2023–25).`,
        investigation:
          'Geocode FIR collision points, audit nighttime lighting & speed profile, and collect AADT traffic volume.',
        intervention: s.intervention,
        kpi: s.kpi,
        limitations:
          'Station-level aggregate only; lacks vehicle-km exposure; 2024–25 deaths unreported (NULL).',
        target: { tab: 'safety', station: s.station },
      }));

    const corridors = computeCorridorPriorities(DEFAULT_CORRIDOR_WEIGHTS, congestion.byRoad)
      .slice(0, 6)
      .map((c) => ({
        id: `rd-${c.road}`,
        domain: 'corridor',
        rankLabel: `Corridor #${c.rank}`,
        location: `${c.road} (${c.area})`,
        problem: c.atCapPct >= 55 ? 'Chronic Ceiling Saturation' : 'Elevated Corridor Delay',
        evidence: `Historical avg congestion ${c.avgCongestion} (${c.atCapPct}% at 100 cap), avg speed ${c.avgSpeed} km/h, TTI ${c.avgTTI}x across ${formatIN(c.observations)} records.`,
        investigation:
          'Collect 15-min/hourly speed telemetry and audit curb-parking turnover & intersection cycle saturation.',
        intervention: c.action,
        kpi: c.evalMetric,
        limitations:
          'Historical Jan 2022–Aug 2024 data only; no time-of-day field; probable 100/1.5 ceiling capping.',
        target: { tab: 'congestion', area: c.area },
      }));

    return [...stations, ...corridors].filter((row) => {
      if (matrixFilter !== 'all' && row.domain !== matrixFilter) return false;
      if (
        searchTerm &&
        !`${row.location} ${row.problem} ${row.evidence}`
          .toLowerCase()
          .includes(searchTerm.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [year, zone, congestion.byRoad, matrixFilter, searchTerm]);

  const topArea = congestion.byArea[0];
  const topRoad = congestion.byRoad[0];

  return (
    <div className="space-y-6">
      {/* Executive Page Header */}
      <div className="rounded-xl border border-[#243040] bg-[#141A23] px-5 py-5 text-white shadow-sm">
        <p className="text-[11px] font-bold uppercase tracking-widest text-[#F59E0B]">
          08 / Executive Insights • Evidence-to-Action Synthesis
        </p>
        <h2 className="mt-1 text-lg font-bold tracking-tight sm:text-xl">
          Bengaluru Traffic Intelligence — Key Findings &amp; Recommended Actions
        </h2>
        <p className="mt-1 max-w-3xl text-xs leading-relaxed text-[#CBD5E1]">
          Synthesizes verified findings from cleaned crash ({year} slice: {formatIN(crashSummary.total)} crashes),
          offence ({formatIN(yearTotalRow.recordedCases)} in {year}), enforcement (2011–2025), and historical congestion
          (Jan 2022–Aug 9, 2024) tables without unsupported causal claims.
        </p>
      </div>

      <CaveatBanner title="Analytical Discipline" tone="info">
        All findings below reflect observed dataset records only. Correlation between volume, violations, enforcement, and crashes does not prove causation; each recommendation specifies site-level validation prior to or alongside intervention.
      </CaveatBanner>

      {/* SECTION A: FIVE KEY FINDINGS */}
      <section aria-labelledby="findings-heading" className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 id="findings-heading" className="text-sm font-bold uppercase tracking-wider text-[#334155]">
            Section A — Five Key Verified Findings
          </h3>
          <span className="text-xs text-[#64748B]">Active Crash/Violation Year: {year}</span>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 xl:grid-cols-3">
          {/* Finding 1 */}
          <ChartCard
            title="Finding 1: Recurring Road-Crash Hotspots"
            subtitle="Reporting period: 2023–2025 (48 → 50 → 53 stations)"
            actionTone="red"
            actionPoint="Focus multi-year engineering audits on the 5 stations appearing in the Top 10 all 3 years."
            rightSlot={
              <button
                type="button"
                onClick={() => onNavigateWithFilter({ tab: 'safety', station: 'K R Puram' })}
                className="inline-flex items-center gap-1 rounded-lg border border-[#CBD2D9] bg-[#F8F9FB] px-2.5 py-1 text-[11px] font-bold text-[#141A23] hover:bg-[#E6E9EE]"
              >
                Explore Supporting Analysis <ArrowRight className="h-3 w-3" />
              </button>
            }
          >
            <div className="space-y-2 text-xs text-[#334155]">
              <p className="leading-relaxed">
                Five police stations ranked in Bengaluru&apos;s Top 10 for total crashes across{' '}
                <strong>all 3 years (2023–2025)</strong>:
              </p>
              <div className="divide-y divide-[#EEF0F3] rounded-lg border border-[#E6E9EE] bg-[#F8F9FB]">
                {recurring3Yr.map((r) => (
                  <div key={r.station} className="flex items-center justify-between px-3 py-1.5 font-mono-num">
                    <span className="font-sans font-semibold text-[#141A23]">
                      {r.station} <span className="text-[11px] text-[#64748B]">({r.appearances}/3 yrs)</span>
                    </span>
                    <span className="font-bold text-[#141A23]">{formatIN(r.full3YrTotal)} crashes</span>
                  </div>
                ))}
              </div>
            </div>
          </ChartCard>

          {/* Finding 2 */}
          <ChartCard
            title="Finding 2: Fatal Crash Concentration"
            subtitle={`Reporting year: ${year} (distinct from people killed)`}
            actionTone="red"
            actionPoint="Prioritize speed calming, lighting & pedestrian protection where fatal counts and shares both peak."
            rightSlot={
              <button
                type="button"
                onClick={() =>
                  onNavigateWithFilter({
                    tab: 'safety',
                    station: topFatalStations[0]?.station || null,
                  })
                }
                className="inline-flex items-center gap-1 rounded-lg border border-[#CBD2D9] bg-[#F8F9FB] px-2.5 py-1 text-[11px] font-bold text-[#141A23] hover:bg-[#E6E9EE]"
              >
                Explore Supporting Analysis <ArrowRight className="h-3 w-3" />
              </button>
            }
          >
            <div className="space-y-2 text-xs text-[#334155]">
              <p className="leading-relaxed">
                In <strong>{year}</strong>, {crashSummary.stations} reporting stations logged{' '}
                <strong className="text-[#B91C1C]">{formatIN(crashSummary.fatal)} fatal crashes</strong> out of{' '}
                <strong>{formatIN(crashSummary.total)}</strong> ({crashSummary.fatalSharePct.toFixed(2)}%).{' '}
                <em>Fatal crashes measure incident count; people_killed is unreported (NULL) in 2024–2025.</em>
              </p>
              <div className="divide-y divide-[#EEF0F3] rounded-lg border border-[#E6E9EE] bg-[#F8F9FB]">
                {topFatalStations.map((s) => (
                  <div key={s.station} className="flex items-center justify-between px-3 py-1.5 font-mono-num">
                    <span className="font-sans font-semibold text-[#141A23]">{s.station}</span>
                    <span className="font-bold text-[#B91C1C]">
                      {formatIN(s.fatal)} fatal ({s.total > 0 ? ((100 * s.fatal) / s.total).toFixed(1) : '0.0'}%)
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </ChartCard>

          {/* Finding 3 */}
          <ChartCard
            title="Finding 3: Historical Congestion Concentration"
            subtitle="Historical Jan 2022–Aug 9, 2024 (NOT live traffic)"
            actionTone="amber"
            actionPoint="Deploy uncapped hourly sensors before ATCS rollout in Koramangala & M.G. Road."
            rightSlot={
              <button
                type="button"
                onClick={() => onNavigateWithFilter({ tab: 'congestion', area: topArea?.area || 'All' })}
                className="inline-flex items-center gap-1 rounded-lg border border-[#CBD2D9] bg-[#F8F9FB] px-2.5 py-1 text-[11px] font-bold text-[#141A23] hover:bg-[#E6E9EE]"
              >
                Explore Supporting Analysis <ArrowRight className="h-3 w-3" />
              </button>
            }
          >
            <div className="space-y-2 text-xs text-[#334155]">
              <p className="leading-relaxed">
                Across 8,936 historical observations (Jan 2022–Aug 2024),{' '}
                <strong>{topArea?.area}</strong> averaged <strong>{topArea?.avgCongestion}</strong> index ({topArea?.atCapPct}% capped at 100), led by{' '}
                <strong>{topRoad?.road}</strong> ({topRoad?.avgCongestion} index, {topRoad?.avgSpeed} km/h).
              </p>
              <div className="divide-y divide-[#EEF0F3] rounded-lg border border-[#E6E9EE] bg-[#F8F9FB]">
                {congestion.byArea.slice(0, 4).map((a) => (
                  <div key={a.area} className="flex items-center justify-between px-3 py-1.5 font-mono-num">
                    <span className="font-sans font-semibold text-[#141A23]">{a.area}</span>
                    <span className="text-[#334155]">
                      <strong>{a.avgCongestion}</strong> ({a.atCapPct}% at cap)
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </ChartCard>

          {/* Finding 4 */}
          <ChartCard
            title="Finding 4: Most Recorded Traffic Offences"
            subtitle={`Reporting year: ${year} • Enforcement detections only`}
            actionTone="steel"
            actionPoint="Pair automated helmet/parking ANPR with roadside sampling so detection shifts aren't misread as behavior."
            rightSlot={
              <button
                type="button"
                onClick={() => onNavigateWithFilter({ tab: 'violations' })}
                className="inline-flex items-center gap-1 rounded-lg border border-[#CBD2D9] bg-[#F8F9FB] px-2.5 py-1 text-[11px] font-bold text-[#141A23] hover:bg-[#E6E9EE]"
              >
                Explore Supporting Analysis <ArrowRight className="h-3 w-3" />
              </button>
            }
          >
            <div className="space-y-2 text-xs text-[#334155]">
              <p className="leading-relaxed">
                Out of <strong>{formatIN(yearTotalRow.recordedCases)}</strong> recorded cases in {year}, rider + pillion{' '}
                <strong>without helmet</strong> totalled <strong>{formatIN(helmetCombo)}</strong> (
                {((100 * helmetCombo) / yearTotalRow.recordedCases).toFixed(2)}%). These reflect{' '}
                <strong>enforcement &amp; detection activity</strong>, not necessarily real-world violation frequency.
              </p>
              <div className="divide-y divide-[#EEF0F3] rounded-lg border border-[#E6E9EE] bg-[#F8F9FB]">
                {topOffences.slice(0, 3).map((o) => (
                  <div key={o.offence} className="flex items-center justify-between px-3 py-1.5 font-mono-num">
                    <span className="font-sans font-semibold text-[#141A23] truncate pr-2">{o.offence}</span>
                    <span className="font-bold text-[#141A23]">{formatCompactIN(o.cases)}</span>
                  </div>
                ))}
              </div>
            </div>
          </ChartCard>

          {/* Finding 5 */}
          <ChartCard
            className="lg:col-span-2 xl:col-span-2"
            title="Finding 5: Long-Term Shift in Traffic Enforcement (2011–2025)"
            subtitle="Automation share & fine yield trends — not proof of safer roads"
            actionTone="green"
            actionPoint="Evaluate enforcement programs using crash-severity reductions rather than challan counts or fine revenue."
            rightSlot={
              <button
                type="button"
                onClick={() => onNavigateWithFilter({ tab: 'enforcement' })}
                className="inline-flex items-center gap-1 rounded-lg border border-[#CBD2D9] bg-[#F8F9FB] px-2.5 py-1 text-[11px] font-bold text-[#141A23] hover:bg-[#E6E9EE]"
              >
                Explore Supporting Analysis <ArrowRight className="h-3 w-3" />
              </button>
            }
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs text-[#334155]">
              <div className="rounded-lg border border-[#E6E9EE] bg-[#F8F9FB] p-3">
                <p className="text-[10.5px] font-bold uppercase text-[#475569]">Automation Transition</p>
                <p className="mt-1 font-mono-num text-base font-bold text-[#15803D]">
                  {enfFirst.automationSharePct.toFixed(1)}% → {enfLatest.automationSharePct.toFixed(1)}%
                </p>
                <p className="mt-1 text-[11px] text-[#475569]">
                  From 2011 to {enfLatest.year} (peaked at {enfPeakAuto.automationSharePct.toFixed(1)}% in {enfPeakAuto.year}).
                </p>
              </div>
              <div className="rounded-lg border border-[#E6E9EE] bg-[#F8F9FB] p-3">
                <p className="text-[10.5px] font-bold uppercase text-[#475569]">Recorded Bookings ({enfLatest.year})</p>
                <p className="mt-1 font-mono-num text-base font-bold text-[#141A23]">
                  {formatIN(enfLatest.totalCases)}
                </p>
                <p className="mt-1 text-[11px] text-[#475569]">
                  {formatCompactIN(enfLatest.automationCases)} automated vs {formatCompactIN(enfLatest.manualCases)} manual.
                </p>
              </div>
              <div className="rounded-lg border border-[#E6E9EE] bg-[#F8F9FB] p-3">
                <p className="text-[10.5px] font-bold uppercase text-[#475569]">Fine Yield ({enfLatest.year})</p>
                <p className="mt-1 font-mono-num text-base font-bold text-[#141A23]">
                  {formatRupeesCr(enfLatest.fineCollected)}
                </p>
                <p className="mt-1 text-[11px] text-[#475569]">
                  ₹{enfLatest.avgFinePerCase.toFixed(2)} avg/case. Reflects penalty structure &amp; recovery, not safety outcomes.
                </p>
              </div>
            </div>
          </ChartCard>
        </div>
      </section>

      {/* SECTION B & C: PRIORITY ACTION MATRIX WITH INSIGHT-TO-EVIDENCE NAVIGATION */}
      <ChartCard
        title="Section B — Priority Action Matrix (Traceable to Underlying Analysis)"
        subtitle="Top safety stations (default weights) and top historical congestion corridors; click Explore to drill down with filters applied"
        rightSlot={
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex rounded-lg border border-[#DFE3E8] bg-[#F6F7F9] p-0.5 text-[11px] font-semibold">
              {[
                { id: 'all', label: 'All (14)' },
                { id: 'station', label: 'Stations (8)' },
                { id: 'corridor', label: 'Corridors (6)' },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setMatrixFilter(f.id)}
                  className={`rounded-md px-2.5 py-0.5 transition ${
                    matrixFilter === f.id ? 'bg-[#141A23] text-white' : 'text-[#475569]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <div className="relative">
              <Search className="absolute left-2.5 top-1.5 h-3.5 w-3.5 text-[#64748B]" />
              <input
                type="text"
                aria-label="Filter priority action matrix"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Filter location..."
                className="rounded-lg border border-[#CBD2D9] bg-[#F8F9FB] py-1 pl-8 pr-2.5 text-xs text-[#141A23] focus:border-[#2B5B84] focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        }
        actionTone="amber"
        actionPoint="Use the 'Explore Supporting Analysis' link on any row to inspect the full dataset slice and limitations."
      >
        {actionMatrix.length === 0 ? (
          <div className="py-10 text-center text-[13px] text-[#475569]">
            No priority rows match your current filter.
          </div>
        ) : (
          <div>
            <p className="mb-2 text-xs text-[#475569] xl:hidden">
              Scroll horizontally to view all Priority Action Matrix columns →
            </p>
            <div className="overflow-x-auto rounded-lg border border-[#E6E9EE]">
              <table className="w-full min-w-[1340px] text-left text-[12.5px] leading-relaxed">
                <thead className="bg-[#F4F5F7] text-[11px] font-bold uppercase tracking-wider text-[#334155]">
                  <tr>
                    <th className="px-3.5 py-3 whitespace-nowrap">Priority Rank</th>
                    <th className="px-3.5 py-3 min-w-[155px]">Station / Corridor</th>
                    <th className="px-3.5 py-3 min-w-[150px]">Identified Problem</th>
                    <th className="px-3.5 py-3 min-w-[230px]">Supporting Evidence</th>
                    <th className="px-3.5 py-3 min-w-[215px]">Suggested Investigation</th>
                    <th className="px-3.5 py-3 min-w-[215px]">Potential Intervention</th>
                    <th className="px-3.5 py-3 min-w-[190px]">Evaluation KPI</th>
                    <th className="px-3.5 py-3 min-w-[195px]">Data Limitations</th>
                    <th className="px-3.5 py-3 text-right whitespace-nowrap">Evidence Link</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF0F3]">
                  {actionMatrix.map((row) => (
                    <tr key={row.id} className="align-top odd:bg-white even:bg-[#FAFBFD] hover:bg-[#F1F5F9]/70">
                      <td className="px-3.5 py-3 whitespace-nowrap font-mono-num">
                        <span
                          className={`rounded px-2 py-0.5 text-[11px] font-bold ${
                            row.domain === 'station'
                              ? 'bg-red-50 text-[#B91C1C]'
                              : 'bg-amber-50 text-[#B45309]'
                          }`}
                        >
                          {row.rankLabel}
                        </span>
                      </td>
                      <td className="px-3.5 py-3 font-bold text-[#141A23]">
                        {row.location}
                      </td>
                      <td className="px-3.5 py-3 font-semibold text-[#1E293B]">
                        {row.problem}
                      </td>
                      <td className="px-3.5 py-3 text-[#334155]">{row.evidence}</td>
                      <td className="px-3.5 py-3 text-[#334155]">{row.investigation}</td>
                      <td className="px-3.5 py-3 text-[#334155]">{row.intervention}</td>
                      <td className="px-3.5 py-3 text-[#334155]">{row.kpi}</td>
                      <td className="px-3.5 py-3 text-[#475569]">{row.limitations}</td>
                      <td className="px-3.5 py-3 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onNavigateWithFilter(row.target)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#CBD2D9] bg-white px-2.5 py-1.5 text-xs font-bold text-[#2B5B84] hover:bg-[#EFF6FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B5B84]"
                        >
                          Explore Supporting Analysis <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </ChartCard>

      {/* SECTION D: AUTOMATICALLY GENERATED EXECUTIVE SUMMARY */}
      <ChartCard
        title="Section D — Automated Executive Summary"
        subtitle="Dynamically generated from verified dashboard aggregates"
        rightSlot={<FileText className="h-4 w-4 text-[#2B5B84]" />}
        actionTone="green"
        actionPoint="Use this synthesis as a structured briefing note alongside Tab 07 (Action Plan) and Tab 09 (Sources & Methods)."
      >
        <div className="grid grid-cols-1 gap-4 text-xs leading-relaxed text-[#334155] md:grid-cols-2 lg:grid-cols-5">
          <div className="rounded-lg border border-[#E6E9EE] bg-[#F8F9FB] p-3.5">
            <p className="mb-1 flex items-center gap-1.5 font-bold text-[#141A23]">
              <Layers className="h-3.5 w-3.5 text-[#2B5B84]" />
              1. What the Data Shows
            </p>
            <p>
              In <strong>{year}</strong>, {crashSummary.stations} stations recorded{' '}
              <strong>{formatIN(crashSummary.total)}</strong> crashes (<strong>{formatIN(crashSummary.fatal)}</strong> fatal,{' '}
              {crashSummary.fatalSharePct.toFixed(2)}%). Citywide offence records reached{' '}
              <strong>{formatIN(yearTotalRow.recordedCases)}</strong>, while historical congestion (2022–Aug 2024) averaged{' '}
              <strong>{data.congestionSummary.avgCongestion}</strong> across 16 monitored links.
            </p>
          </div>
          <div className="rounded-lg border border-[#E6E9EE] bg-[#F8F9FB] p-3.5">
            <p className="mb-1 font-bold text-[#141A23]">2. Priority Locations to Investigate</p>
            <p>
              Multi-year safety screening highlights{' '}
              <strong>{recurring3Yr.map((r) => r.station).join(', ')}</strong> (all 3/3 years Top-10 total crashes), plus high-fatal nodes like{' '}
              <strong>{topFatalStations.slice(0, 3).map((s) => s.station).join(', ')}</strong>. Historical congestion is concentrated in{' '}
              <strong>{congestion.byArea.slice(0, 3).map((a) => a.area).join(', ')}</strong>.
            </p>
          </div>
          <div className="rounded-lg border border-[#E6E9EE] bg-[#F8F9FB] p-3.5">
            <p className="mb-1 font-bold text-[#141A23]">3. Why They Are Priorities</p>
            <p>
              Persistence across consecutive years suggests structural road-environment or traffic-mix conditions rather than single-year noise, while saturated links ({topRoad?.road}: {topRoad?.atCapPct}% at cap) show demand routinely reaching measurement ceilings.
            </p>
          </div>
          <div className="rounded-lg border border-[#E6E9EE] bg-[#F8F9FB] p-3.5">
            <p className="mb-1 font-bold text-[#141A23]">4. What Authorities Could Test</p>
            <p>
              Geocode FIR crash points inside Tier-1 stations, collect hourly speed and exposure (AADT) counts, audit street lighting and pedestrian crossings on high-fatal corridors, and pilot adaptive signal control (ATCS) with curb management on saturated links.
            </p>
          </div>
          <div className="rounded-lg border border-[#E6E9EE] bg-[#F8F9FB] p-3.5">
            <p className="mb-1 font-bold text-[#141A23]">5. How Outcomes Could Be Measured</p>
            <p>
              Evaluate quarterly fatal crash counts and fatal shares against untreated zone peers, track uncapped hourly speed and TTI improvements on treated corridors, and pair ANPR detection trends with independent roadside compliance surveys.
            </p>
          </div>
        </div>
      </ChartCard>
    </div>
  );
}
