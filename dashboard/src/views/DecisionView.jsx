import React, { useMemo, useState } from 'react';
import { Sliders, Download, Printer, Target, AlertTriangle, CheckSquare } from 'lucide-react';
import ChartCard from '../components/ChartCard';
import CaveatBanner from '../components/CaveatBanner';
import {
  aggregateCongestion,
  computeCorridorPriorities,
  computeStationPriorities,
} from '../utils/analytics';
import { formatIN } from '../utils/formatters';

function downloadCsv(filename, rows, headers) {
  const escape = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
  const lines = [
    headers.map((h) => escape(h.label)).join(','),
    ...rows.map((r) => headers.map((h) => escape(r[h.key])).join(',')),
  ];
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function DecisionView({ year, zone }) {
  const [domainTab, setDomainTab] = useState('stations');
  const [stationWeights, setStationWeights] = useState({
    fatalCount: 40,
    totalCount: 25,
    recurrence: 20,
    fatalRate: 15,
  });

  const [corridorWeights, setCorridorWeights] = useState({
    congestion: 35,
    speedDeficit: 25,
    incidents: 20,
    capRate: 20,
  });

  const [targetScope, setTargetScope] = useState('tier1');
  const [fatalTargetPct, setFatalTargetPct] = useState(15);
  const [nonFatalTargetPct, setNonFatalTargetPct] = useState(12);

  const rankedStations = useMemo(
    () => computeStationPriorities(stationWeights, year, zone),
    [stationWeights, year, zone]
  );

  const cong = useMemo(() => aggregateCongestion({ year: 'All', area: 'All', dayType: 'All' }), []);
  const rankedCorridors = useMemo(
    () => computeCorridorPriorities(corridorWeights, cong.byRoad),
    [corridorWeights, cong.byRoad]
  );

  const scenarioMetrics = useMemo(() => {
    const cityTotal = rankedStations.reduce((s, r) => s + r.total, 0);
    const cityFatal = rankedStations.reduce((s, r) => s + r.fatal, 0);

    const selected =
      targetScope === 'tier1'
        ? rankedStations.filter((r) => r.tier === 'Tier 1: Critical')
        : rankedStations.filter((r) => r.recTotalYrs >= 2 || r.recFatalYrs >= 2);

    const selFatal = selected.reduce((s, r) => s + r.fatal, 0);
    const selNonFatal = selected.reduce((s, r) => s + r.nonFatal, 0);
    const selTotal = selected.reduce((s, r) => s + r.total, 0);

    const avoidedFatal = Math.round((selFatal * fatalTargetPct) / 100);
    const avoidedNonFatal = Math.round((selNonFatal * nonFatalTargetPct) / 100);

    return {
      stationCount: selected.length,
      selTotal,
      selFatal,
      citySharePct: cityTotal > 0 ? ((100 * selTotal) / cityTotal).toFixed(1) : '0.0',
      fatalShareOfCityPct: cityFatal > 0 ? ((100 * selFatal) / cityFatal).toFixed(1) : '0.0',
      avoidedFatal,
      avoidedNonFatal,
      avoidedTotal: avoidedFatal + avoidedNonFatal,
      projectedCityFatal: cityFatal - avoidedFatal,
    };
  }, [rankedStations, targetScope, fatalTargetPct, nonFatalTargetPct]);

  const applyPreset = (preset) => {
    if (preset === 'lives') {
      setStationWeights({ fatalCount: 50, totalCount: 15, recurrence: 15, fatalRate: 20 });
    } else if (preset === 'balanced') {
      setStationWeights({ fatalCount: 40, totalCount: 25, recurrence: 20, fatalRate: 15 });
    } else {
      setStationWeights({ fatalCount: 20, totalCount: 45, recurrence: 25, fatalRate: 10 });
    }
  };

  const handleExportStations = () => {
    downloadCsv(`bengaluru_station_priorities_${year}_${zone}.csv`, rankedStations, [
      { key: 'rank', label: 'Priority Rank' },
      { key: 'tier', label: 'Tier' },
      { key: 'station', label: 'Police Station' },
      { key: 'zone', label: 'Zone' },
      { key: 'priorityScore', label: 'Priority Score (0-100)' },
      { key: 'total', label: 'Total Crashes' },
      { key: 'fatal', label: 'Fatal Crashes' },
      { key: 'fatalSharePct', label: 'Fatal Share %' },
      { key: 'recTotalYrs', label: 'Top-10 Total Appearances (2023-25)' },
      { key: 'recFatalYrs', label: 'Top-10 Fatal Appearances (2023-25)' },
      { key: 'archetype', label: 'Problem Archetype' },
      { key: 'intervention', label: 'Recommended Intervention' },
      { key: 'kpi', label: 'Evaluation KPI' },
    ]);
  };

  const handleExportCorridors = () => {
    downloadCsv('bengaluru_corridor_priorities_2022_2024.csv', rankedCorridors, [
      { key: 'rank', label: 'Priority Rank' },
      { key: 'tier', label: 'Tier' },
      { key: 'road', label: 'Road / Intersection' },
      { key: 'area', label: 'Area' },
      { key: 'priorityScore', label: 'Priority Score (0-100)' },
      { key: 'avgCongestion', label: 'Avg Congestion Index' },
      { key: 'atCapPct', label: '% Observations at 100 Cap' },
      { key: 'avgSpeed', label: 'Avg Speed (km/h)' },
      { key: 'avgTTI', label: 'Avg TTI' },
      { key: 'totalIncidents', label: 'Incident Reports' },
      { key: 'action', label: 'Recommended Intervention' },
      { key: 'evalMetric', label: 'Evaluation KPI' },
    ]);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#243040] bg-[#141A23] px-5 py-4 text-white">
        <div>
          <p className="text-[10.5px] font-bold uppercase tracking-widest text-[#F59E0B]">
            Government Decision &amp; Resource Allocation System
          </p>
          <h2 className="mt-0.5 text-base font-bold sm:text-lg">
            Prioritize Police Stations &amp; Congestion Corridors for Immediate Action
          </h2>
          <p className="mt-0.5 text-xs text-[#CBD5E1]">
            Workflow: Data → Analysis → Insights → Priority Areas → Recommended Intervention → Impact Measurement
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={domainTab === 'corridors' ? handleExportCorridors : handleExportStations}
            className="inline-flex items-center gap-1.5 rounded border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20"
          >
            <Download className="h-3.5 w-3.5" /> Export Action CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded bg-[#D97706] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#B45309]"
          >
            <Printer className="h-3.5 w-3.5" /> Print Govt Brief
          </button>
        </div>
      </div>

      {/* Mode Switcher */}
      <div className="no-print flex flex-wrap gap-2">
        {[
          { id: 'stations', label: `1. Police Station Safety Priority (${year})` },
          { id: 'corridors', label: '2. Corridor Congestion Priority (16 Roads)' },
          { id: 'framework', label: '3. Correlation Audit & Evaluation Plan' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setDomainTab(t.id)}
            className={`rounded border px-3.5 py-2 text-xs font-bold transition ${
              domainTab === t.id
                ? 'border-[#141A23] bg-[#141A23] text-white'
                : 'border-[#DFE3E8] bg-white text-[#3E4C59] hover:bg-[#F8F9FB]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {domainTab === 'stations' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <ChartCard
              className="lg:col-span-6"
              title="Station Priority Weighting Controls"
              subtitle="Adjust policy priorities to re-rank police stations live"
              rightSlot={
                <div className="flex gap-1 text-[11px]">
                  <button
                    type="button"
                    onClick={() => applyPreset('lives')}
                    className="rounded border border-red-200 bg-red-50 px-2 py-0.5 font-semibold text-[#B91C1C]"
                  >
                    Save Lives
                  </button>
                  <button
                    type="button"
                    onClick={() => applyPreset('balanced')}
                    className="rounded border border-[#CBD2D9] bg-[#F6F7F9] px-2 py-0.5 font-semibold text-[#141A23]"
                  >
                    Balanced
                  </button>
                  <button
                    type="button"
                    onClick={() => applyPreset('volume')}
                    className="rounded border border-[#CBD2D9] bg-[#F6F7F9] px-2 py-0.5 font-semibold text-[#52606D]"
                  >
                    Volume
                  </button>
                </div>
              }
              actionTone="steel"
              actionPoint="Use the 'Save Lives' preset when allocating highway trauma & speed-camera budgets."
            >
              <div className="space-y-3">
                {[
                  { key: 'fatalCount', label: 'Fatal Crash Count Weight', color: 'accent-[#B91C1C]' },
                  { key: 'totalCount', label: 'Total Crash Volume Weight', color: 'accent-[#2B5B84]' },
                  { key: 'recurrence', label: '3-Year Top-10 Recurrence (2023–25)', color: 'accent-[#D97706]' },
                  { key: 'fatalRate', label: 'Fatal Share (%) Severity Weight', color: 'accent-[#1E293B]' },
                ].map((item) => (
                  <div key={item.key}>
                    <div className="mb-1 flex justify-between text-xs">
                      <span className="font-semibold text-[#323F4B]">{item.label}</span>
                      <span className="font-mono-num font-bold text-[#141A23]">{stationWeights[item.key]}</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="60"
                      step="5"
                      value={stationWeights[item.key]}
                      onChange={(e) =>
                        setStationWeights((w) => ({ ...w, [item.key]: Number(e.target.value) }))
                      }
                      className={`w-full cursor-pointer ${item.color}`}
                    />
                  </div>
                ))}
              </div>
            </ChartCard>

            <ChartCard
              className="lg:col-span-6"
              title={`Intervention Target & Impact Estimator (${year})`}
              subtitle={`Illustrative planning targets across ${scenarioMetrics.stationCount} priority stations (${scenarioMetrics.fatalShareOfCityPct}% of fatal crashes)`}
              rightSlot={
                <select
                  value={targetScope}
                  onChange={(e) => setTargetScope(e.target.value)}
                  className="rounded border border-[#CBD2D9] bg-[#F8F9FB] px-2.5 py-1 text-xs font-semibold text-[#141A23]"
                >
                  <option value="tier1">Tier-1 Critical Stations Only</option>
                  <option value="recurring">All 2023–25 Recurring Top-10</option>
                </select>
              }
              actionTone="green"
              actionPoint="Concentrating resources on just the top Tier-1 stations addresses the largest share of fatal incidents per rupee spent."
            >
              <div className="space-y-3">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <div className="mb-1 flex justify-between text-xs">
                      <span className="font-semibold text-[#323F4B]">Target Fatal Reduction</span>
                      <span className="font-mono-num font-bold text-[#B91C1C]">{fatalTargetPct}%</span>
                    </div>
                    <input
                      type="range"
                      min="5"
                      max="40"
                      step="1"
                      value={fatalTargetPct}
                      onChange={(e) => setFatalTargetPct(Number(e.target.value))}
                      className="w-full cursor-pointer accent-[#B91C1C]"
                    />
                  </div>
                  <div>
                    <div className="mb-1 flex justify-between text-xs">
                      <span className="font-semibold text-[#323F4B]">Target Non-Fatal Reduction</span>
                      <span className="font-mono-num font-bold text-[#2B5B84]">{nonFatalTargetPct}%</span>
                    </div>
                    <input
                      type="range"
                      min="5"
                      max="40"
                      step="1"
                      value={nonFatalTargetPct}
                      onChange={(e) => setNonFatalTargetPct(Number(e.target.value))}
                      className="w-full cursor-pointer accent-[#2B5B84]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2.5 pt-1">
                  <div className="rounded border border-[#E6E9EE] bg-[#F8F9FB] p-2.5">
                    <p className="text-[10px] font-bold uppercase text-[#B91C1C]">Fatalities Avoided</p>
                    <p className="font-mono-num text-xl font-bold text-[#141A23]">
                      -{formatIN(scenarioMetrics.avoidedFatal)}
                    </p>
                    <p className="text-[10px] text-[#7B8794]">of {formatIN(scenarioMetrics.selFatal)} target base</p>
                  </div>
                  <div className="rounded border border-[#E6E9EE] bg-[#F8F9FB] p-2.5">
                    <p className="text-[10px] font-bold uppercase text-[#2B5B84]">Crashes Avoided</p>
                    <p className="font-mono-num text-xl font-bold text-[#141A23]">
                      -{formatIN(scenarioMetrics.avoidedTotal)}
                    </p>
                    <p className="text-[10px] text-[#7B8794]">of {formatIN(scenarioMetrics.selTotal)} target base</p>
                  </div>
                  <div className="rounded border border-[#E6E9EE] bg-[#F8F9FB] p-2.5">
                    <p className="text-[10px] font-bold uppercase text-[#15803D]">Projected Fatal</p>
                    <p className="font-mono-num text-xl font-bold text-[#141A23]">
                      {formatIN(scenarioMetrics.projectedCityFatal)}
                    </p>
                    <p className="text-[10px] text-[#7B8794]">Planning benchmark</p>
                  </div>
                </div>
              </div>
            </ChartCard>
          </div>

          <ChartCard
            title={`Prioritized Station Action Matrix (${year} • ${rankedStations.length} Stations)`}
            subtitle="Ranks each police station by weighted score with matched intervention and evaluation KPI"
            actionTone="red"
            actionPoint="Assign Tier-1 stations immediately to joint Traffic Police + BBMP Road Engineering blackspot task forces."
          >
            <div className="max-h-[400px] overflow-auto">
              <table className="w-full text-left text-xs">
                <thead className="sticky top-0 bg-[#F4F5F7] text-[10.5px] font-bold uppercase tracking-wider text-[#52606D]">
                  <tr>
                    <th className="px-3 py-2">Rank</th>
                    <th className="px-3 py-2">Tier</th>
                    <th className="px-3 py-2">Station (Zone)</th>
                    <th className="px-3 py-2 text-right">Score</th>
                    <th className="px-3 py-2 text-right">Total</th>
                    <th className="px-3 py-2 text-right">Fatal (%)</th>
                    <th className="px-3 py-2">Archetype</th>
                    <th className="px-3 py-2">Recommended Intervention</th>
                    <th className="px-3 py-2">Evaluation KPI</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF0F3]">
                  {rankedStations.map((r) => (
                    <tr key={r.station} className="hover:bg-[#F8FAFC] align-top">
                      <td className="px-3 py-2 font-mono-num font-bold text-[#52606D]">#{r.rank}</td>
                      <td className="px-3 py-2 whitespace-nowrap">
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10.5px] font-bold ${
                            r.tier.startsWith('Tier 1')
                              ? 'bg-red-50 text-[#B91C1C]'
                              : r.tier.startsWith('Tier 2')
                              ? 'bg-amber-50 text-[#B45309]'
                              : 'bg-[#F1F5F9] text-[#475569]'
                          }`}
                        >
                          {r.tier}
                        </span>
                      </td>
                      <td className="px-3 py-2">
                        <div className="font-bold text-[#141A23]">{r.station}</div>
                        <div className="text-[10.5px] text-[#616E7C]">
                          {r.zone} Zone
                          {r.recTotalYrs > 0 || r.recFatalYrs > 0 ? ` • Top-10 (${r.recTotalYrs}T/${r.recFatalYrs}F)` : ''}
                        </div>
                      </td>
                      <td className="px-3 py-2 text-right font-mono-num font-bold text-[#2B5B84]">{r.priorityScore}</td>
                      <td className="px-3 py-2 text-right font-mono-num">{formatIN(r.total)}</td>
                      <td className="px-3 py-2 text-right font-mono-num">
                        <span className="font-bold text-[#B91C1C]">{formatIN(r.fatal)}</span>{' '}
                        <span className="text-[10.5px] text-[#7B8794]">({r.fatalSharePct}%)</span>
                      </td>
                      <td className="px-3 py-2 font-semibold text-[#141A23] whitespace-nowrap">{r.archetype}</td>
                      <td className="px-3 py-2 text-[#323F4B] max-w-xs">{r.intervention}</td>
                      <td className="px-3 py-2 text-[#616E7C] max-w-xs">{r.kpi}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </ChartCard>
        </div>
      )}

      {domainTab === 'corridors' && (
        <div className="space-y-4">
          <CaveatBanner title="Spatial Integrity Rule" tone="info">
            Corridor priorities operate strictly on the <strong>16 monitored congestion roads</strong> (2022–Aug 2024) and are kept separate from police-station crash counts.
          </CaveatBanner>

          <ChartCard
            title="Corridor Congestion Weighting Sliders"
            subtitle="Tune weights between congestion index, speed drop, incidents, and cap saturation"
            actionTone="amber"
            actionPoint="Raise 'Ceiling Cap Saturation' weight to isolate corridors stuck at 100 index most days of the year."
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { key: 'congestion', label: 'Avg Congestion Index' },
                { key: 'speedDeficit', label: 'Speed Deficit (km/h)' },
                { key: 'incidents', label: 'Incident Reports' },
                { key: 'capRate', label: 'Cap Saturation (%)' },
              ].map((w) => (
                <div key={w.key}>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="font-semibold text-[#323F4B]">{w.label}</span>
                    <span className="font-mono-num font-bold text-[#141A23]">{corridorWeights[w.key]}</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="60"
                    step="5"
                    value={corridorWeights[w.key]}
                    onChange={(e) =>
                      setCorridorWeights((prev) => ({ ...prev, [w.key]: Number(e.target.value) }))
                    }
                    className="w-full cursor-pointer accent-[#D97706]"
                  />
                </div>
              ))}
            </div>
          </ChartCard>

          <ChartCard
            title="16 Corridors Intervention Priority Matrix"
            subtitle="Actionable traffic-flow controls & measurable relief metrics"
            actionTone="red"
            actionPoint="Roll out Adaptive Signals (ATCS) & curb clearance first on Tier-1 Saturated corridors (Koramangala & M.G. Road)."
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F4F5F7] text-[10.5px] font-bold uppercase tracking-wider text-[#52606D]">
                  <tr>
                    <th className="px-3 py-2">Rank</th>
                    <th className="px-3 py-2">Tier</th>
                    <th className="px-3 py-2">Road / Intersection (Area)</th>
                    <th className="px-3 py-2 text-right">Score</th>
                    <th className="px-3 py-2 text-right">Congestion</th>
                    <th className="px-3 py-2 text-right">Cap %</th>
                    <th className="px-3 py-2 text-right">Avg Speed</th>
                    <th className="px-3 py-2">Recommended Action</th>
                    <th className="px-3 py-2">Success Metric</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF0F3]">
                  {rankedCorridors.map((r) => (
                    <tr key={`${r.area}-${r.road}`} className="hover:bg-[#F8FAFC] align-top">
                      <td className="px-3 py-2 font-mono-num font-bold text-[#52606D]">#{r.rank}</td>
                      <td className="px-3 py-2 whitespace-nowrap">
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10.5px] font-bold ${
                            r.tier.startsWith('Tier 1')
                              ? 'bg-red-50 text-[#B91C1C]'
                              : r.tier.startsWith('Tier 2')
                              ? 'bg-amber-50 text-[#B45309]'
                              : 'bg-emerald-50 text-[#15803D]'
                          }`}
                        >
                          {r.tier}
                        </span>
                      </td>
                      <td className="px-3 py-2">
                        <div className="font-bold text-[#141A23]">{r.road}</div>
                        <div className="text-[10.5px] text-[#616E7C]">{r.area}</div>
                      </td>
                      <td className="px-3 py-2 text-right font-mono-num font-bold text-[#D97706]">{r.priorityScore}</td>
                      <td className="px-3 py-2 text-right font-mono-num font-semibold">{r.avgCongestion}</td>
                      <td className="px-3 py-2 text-right font-mono-num">{r.atCapPct}%</td>
                      <td className="px-3 py-2 text-right font-mono-num">{r.avgSpeed} km/h</td>
                      <td className="px-3 py-2 text-[#323F4B] max-w-xs">{r.action}</td>
                      <td className="px-3 py-2 text-[#616E7C] max-w-xs">{r.evalMetric}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </ChartCard>
        </div>
      )}

      {domainTab === 'framework' && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <ChartCard
            title="Correlation vs Causation &amp; Data Limitations"
            subtitle="Analytical safeguards from the project SQL &amp; methodology review"
            actionTone="amber"
            actionPoint="Never evaluate policy success on raw unadjusted totals when station coverage or camera uptime changes."
          >
            <ul className="space-y-2.5 text-xs text-[#323F4B] leading-relaxed">
              <li className="rounded border border-[#E6E9EE] bg-[#F8F9FB] p-3">
                <strong>Station Coverage Drift (2018–2025):</strong> Reporting expanded from 44 stations (2018–22) to 48 (2023), 50 (2024), and 53 (2025). Apparent growth partly reflects added stations.
              </li>
              <li className="rounded border border-[#E6E9EE] bg-[#F8F9FB] p-3">
                <strong>Fatal Crashes vs People Killed:</strong> Kept distinct. Station-level <code>people_killed</code> and <code>people_injured</code> are NULL in 2024–2025 files.
              </li>
              <li className="rounded border border-[#E6E9EE] bg-[#F8F9FB] p-3">
                <strong>Enforcement Counts ≠ Behavior Rate:</strong> High helmet or parking challan volumes reflect enforcement effort and camera density, not standalone proof of rising violations.
              </li>
              <li className="rounded border border-[#E6E9EE] bg-[#F8F9FB] p-3">
                <strong>Congestion Capping &amp; Partial 2024:</strong> Readings cap at <code>100</code> index and <code>1.5</code> TTI, and 2024 ends Aug 9 with no hourly breakdown.
              </li>
            </ul>
          </ChartCard>

          <ChartCard
            title="Before-vs-After Impact Measurement Plan"
            subtitle="How government agencies should measure whether interventions work"
            actionTone="green"
            actionPoint="Establish a 90-day baseline before every signal or blackspot intervention and compare against untreated control corridors."
          >
            <div className="space-y-2.5 text-xs text-[#323F4B] leading-relaxed">
              <div className="rounded border border-[#E6E9EE] bg-[#F8F9FB] p-3">
                <p className="font-bold text-[#141A23]">1. Outer Ring &amp; Highway Fatal Corridors</p>
                <p className="mt-1">
                  <strong>Targets:</strong> Yalahanka, Int. Airport, Chikkajala, Electronic City, K R Puram (all 3/3 yrs Fatal Top-10).
                  <br />
                  <strong>KPI:</strong> Quarterly fatal-to-total ratio &amp; nighttime crash trend vs untreated control stations.
                </p>
              </div>
              <div className="rounded border border-[#E6E9EE] bg-[#F8F9FB] p-3">
                <p className="font-bold text-[#141A23]">2. Saturation Congestion Hubs</p>
                <p className="mt-1">
                  <strong>Targets:</strong> Sony World Jct, Sarjapur Rd, Anil Kumble Circle, Trinity Circle, CMH Rd, 100ft Rd.
                  <br />
                  <strong>KPI:</strong> % of days below 100 cap, mean speed (+km/h), and hourly peak delay once hourly feeds are added.
                </p>
              </div>
              <div className="rounded border border-[#E6E9EE] bg-[#F8F9FB] p-3">
                <p className="font-bold text-[#141A23]">3. Automated Compliance Loops</p>
                <p className="mt-1">
                  <strong>Targets:</strong> Helmetless riding (31.61 L cases in 2025), Wrong parking (11.16 L), Signal jumping (6.62 L).
                  <br />
                  <strong>KPI:</strong> Pair ANPR challan counts with independent roadside observational compliance audits.
                </p>
              </div>
            </div>
          </ChartCard>
        </div>
      )}
    </div>
  );
}
