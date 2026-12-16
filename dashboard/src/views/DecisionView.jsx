import React, { useMemo, useState } from 'react';
import { Download, Printer, RotateCcw, AlertTriangle, CheckSquare, Calculator } from 'lucide-react';
import ChartCard from '../components/ChartCard';
import CaveatBanner from '../components/CaveatBanner';
import {
  DEFAULT_CORRIDOR_WEIGHTS,
  DEFAULT_STATION_WEIGHTS,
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
  const [stationWeights, setStationWeights] = useState({ ...DEFAULT_STATION_WEIGHTS });
  const [corridorWeights, setCorridorWeights] = useState({ ...DEFAULT_CORRIDOR_WEIGHTS });

  const [targetScope, setTargetScope] = useState('tier1');
  const [fatalTargetPct, setFatalTargetPct] = useState(15);
  const [nonFatalTargetPct, setNonFatalTargetPct] = useState(12);

  const rankedStations = useMemo(
    () => computeStationPriorities(stationWeights, year, zone),
    [stationWeights, year, zone]
  );

  const cong = useMemo(
    () => aggregateCongestion({ year: 'All', area: 'All', dayType: 'All' }),
    []
  );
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

    const preventedFatalCrashes = Math.round((selFatal * fatalTargetPct) / 100);
    const preventedNonFatalCrashes = Math.round((selNonFatal * nonFatalTargetPct) / 100);

    return {
      stationCount: selected.length,
      selTotal,
      selFatal,
      selNonFatal,
      citySharePct: cityTotal > 0 ? ((100 * selTotal) / cityTotal).toFixed(1) : '0.0',
      fatalShareOfCityPct: cityFatal > 0 ? ((100 * selFatal) / cityFatal).toFixed(1) : '0.0',
      preventedFatalCrashes,
      preventedNonFatalCrashes,
      preventedTotalCrashes: preventedFatalCrashes + preventedNonFatalCrashes,
      projectedCityFatalCrashes: Math.max(0, cityFatal - preventedFatalCrashes),
    };
  }, [rankedStations, targetScope, fatalTargetPct, nonFatalTargetPct]);

  const applyPreset = (preset) => {
    if (preset === 'lives') {
      setStationWeights({ fatalCount: 50, totalCount: 15, recurrence: 15, fatalRate: 20 });
    } else if (preset === 'balanced') {
      setStationWeights({ ...DEFAULT_STATION_WEIGHTS });
    } else {
      setStationWeights({ fatalCount: 20, totalCount: 45, recurrence: 25, fatalRate: 10 });
    }
  };

  const resetEstimator = () => {
    setTargetScope('tier1');
    setFatalTargetPct(15);
    setNonFatalTargetPct(12);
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
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#243040] bg-[#141A23] px-5 py-4 text-white">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-[#F59E0B]">
            Decision-Support Prototype • Prioritization &amp; Scenario Tool
          </p>
          <h2 className="mt-0.5 text-base font-bold sm:text-lg">
            Prioritize Police Stations &amp; Historical Congestion Corridors
          </h2>
          <p className="mt-0.5 text-xs text-[#CBD5E1]">
            Workflow: Data → Analysis → Insights → Priority Areas → Recommended Intervention → Impact Evaluation
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={domainTab === 'corridors' ? handleExportCorridors : handleExportStations}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <Download className="h-3.5 w-3.5" /> Export Priority CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#D97706] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#B45309] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
          >
            <Printer className="h-3.5 w-3.5" /> Print Brief
          </button>
        </div>
      </div>

      {/* Mode Switcher */}
      <div className="no-print flex flex-wrap gap-2">
        {[
          { id: 'stations', label: `1. Police Station Safety Priority (${year})` },
          { id: 'corridors', label: '2. Historical Corridor Priority (16 Roads)' },
          { id: 'framework', label: '3. Scoring Methodology & Evaluation Audit' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setDomainTab(t.id)}
            className={`rounded-lg border px-3.5 py-2 text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B5B84] ${
              domainTab === t.id
                ? 'border-[#141A23] bg-[#141A23] text-white'
                : 'border-[#DFE3E8] bg-white text-[#334155] hover:bg-[#F8F9FB]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {domainTab === 'stations' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* Weight Controls */}
            <ChartCard
              className="lg:col-span-6"
              title="Station Priority Weighting Controls"
              subtitle="Adjust policy weights to re-rank police stations live (default: 40 / 25 / 20 / 15)"
              rightSlot={
                <div className="flex flex-wrap gap-1 text-[11px]">
                  <button
                    type="button"
                    onClick={() => applyPreset('lives')}
                    className="rounded border border-red-200 bg-red-50 px-2 py-0.5 font-semibold text-[#B91C1C]"
                  >
                    Fatal Focus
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
                    className="rounded border border-[#CBD2D9] bg-[#F6F7F9] px-2 py-0.5 font-semibold text-[#475569]"
                  >
                    Volume
                  </button>
                  <button
                    type="button"
                    onClick={() => setStationWeights({ ...DEFAULT_STATION_WEIGHTS })}
                    title="Reset weights to default (40/25/20/15)"
                    className="inline-flex items-center gap-1 rounded border border-[#CBD2D9] bg-white px-2 py-0.5 font-semibold text-[#334155] hover:bg-[#F8F9FB]"
                  >
                    <RotateCcw className="h-3 w-3" /> Reset
                  </button>
                </div>
              }
              actionTone="steel"
              actionPoint="Review Tab 3 ('Scoring Methodology') for the exact min-max normalization formula and missing-value rules."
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
                      <label htmlFor={`w-${item.key}`} className="font-semibold text-[#334155]">
                        {item.label}
                      </label>
                      <span className="font-mono-num font-bold text-[#141A23]">
                        {stationWeights[item.key]}
                      </span>
                    </div>
                    <input
                      id={`w-${item.key}`}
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

            {/* Illustrative Scenario Estimator */}
            <ChartCard
              className="lg:col-span-6"
              title={`Illustrative Scenario Estimator (${year})`}
              subtitle={`Illustrative scenario — not a forecast of actual lives saved or crashes prevented.`}
              rightSlot={
                <div className="flex items-center gap-1.5">
                  <select
                    aria-label="Select target station group"
                    value={targetScope}
                    onChange={(e) => setTargetScope(e.target.value)}
                    className="rounded-lg border border-[#CBD2D9] bg-[#F8F9FB] px-2 py-1 text-xs font-semibold text-[#141A23]"
                  >
                    <option value="tier1">Tier-1 Critical Stations</option>
                    <option value="recurring">2023–25 Recurring Top-10</option>
                  </select>
                  <button
                    type="button"
                    onClick={resetEstimator}
                    title="Reset estimator assumptions"
                    className="inline-flex items-center gap-1 rounded-lg border border-[#CBD2D9] bg-white px-2 py-1 text-xs font-semibold text-[#334155] hover:bg-[#F8F9FB]"
                  >
                    <RotateCcw className="h-3 w-3" /> Reset
                  </button>
                </div>
              }
              actionTone="green"
              actionPoint="Measures crash incidents only (not person-level fatalities). Non-negative clamp prevents projected crashes below zero."
            >
              <div className="space-y-3">
                <p className="rounded-lg border border-[#F3D9A4] bg-[#FFFBEB] px-3 py-1.5 text-[11px] text-[#78350F]">
                  <strong>Illustrative Scenario — Not a Forecast of Actual Lives Saved or Crashes Prevented:</strong> Applies your assumed {fatalTargetPct}% fatal / {nonFatalTargetPct}% non-fatal target rates across{' '}
                  {scenarioMetrics.stationCount} stations ({scenarioMetrics.fatalShareOfCityPct}% of fatal crashes in slice).
                </p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <div className="mb-1 flex justify-between text-xs">
                      <label htmlFor="est-fatal" className="font-semibold text-[#334155]">
                        Assumed Fatal Crash Reduction
                      </label>
                      <span className="font-mono-num font-bold text-[#B91C1C]">{fatalTargetPct}%</span>
                    </div>
                    <input
                      id="est-fatal"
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
                      <label htmlFor="est-nonfatal" className="font-semibold text-[#334155]">
                        Assumed Non-Fatal Reduction
                      </label>
                      <span className="font-mono-num font-bold text-[#2B5B84]">{nonFatalTargetPct}%</span>
                    </div>
                    <input
                      id="est-nonfatal"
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

                <div className="grid grid-cols-1 gap-2.5 pt-1 sm:grid-cols-3">
                  <div className="rounded-lg border border-[#E6E9EE] bg-[#F8F9FB] p-2.5">
                    <p className="text-[10px] font-bold uppercase text-[#B91C1C]">
                      Estimated Fatal Crashes Prevented
                    </p>
                    <p className="font-mono-num text-xl font-bold text-[#141A23]">
                      -{formatIN(scenarioMetrics.preventedFatalCrashes)}
                    </p>
                    <p className="text-[10px] text-[#64748B]">
                      of {formatIN(scenarioMetrics.selFatal)} fatal crashes in group
                    </p>
                  </div>
                  <div className="rounded-lg border border-[#E6E9EE] bg-[#F8F9FB] p-2.5">
                    <p className="text-[10px] font-bold uppercase text-[#2B5B84]">
                      Estimated Non-Fatal Crashes Prevented
                    </p>
                    <p className="font-mono-num text-xl font-bold text-[#141A23]">
                      -{formatIN(scenarioMetrics.preventedNonFatalCrashes)}
                    </p>
                    <p className="text-[10px] text-[#64748B]">
                      of {formatIN(scenarioMetrics.selNonFatal)} non-fatal in group
                    </p>
                  </div>
                  <div className="rounded-lg border border-[#E6E9EE] bg-[#F8F9FB] p-2.5">
                    <p className="text-[10px] font-bold uppercase text-[#15803D]">
                      Illustrative Remaining Fatal Crashes
                    </p>
                    <p className="font-mono-num text-xl font-bold text-[#141A23]">
                      {formatIN(scenarioMetrics.projectedCityFatalCrashes)}
                    </p>
                    <p className="text-[10px] text-[#64748B]">Scenario benchmark only</p>
                  </div>
                </div>
              </div>
            </ChartCard>
          </div>

          {/* Prioritized Station Matrix */}
          <ChartCard
            title={`Prioritized Station Action Matrix (${year} • ${rankedStations.length} Stations)`}
            subtitle="Ranks stations by normalized weighted score; paired with archetype, intervention & evaluation KPI"
            actionTone="red"
            actionPoint="Begin site-level FIR geocoding and road-safety audits on Tier-1 Critical stations before deploying physical works."
          >
            <div className="max-h-[420px] overflow-auto">
              <table className="w-full text-left text-xs">
                <thead className="sticky top-0 bg-[#F4F5F7] text-[10.5px] font-bold uppercase tracking-wider text-[#475569]">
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
                    <tr key={r.station} className="align-top hover:bg-[#F8FAFC]">
                      <td className="px-3 py-2.5 font-mono-num font-bold text-[#475569]">#{r.rank}</td>
                      <td className="px-3 py-2.5 whitespace-nowrap">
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
                      <td className="px-3 py-2.5">
                        <div className="font-bold text-[#141A23]">{r.station}</div>
                        <div className="text-[10.5px] text-[#64748B]">
                          {r.zone} Zone
                          {r.recTotalYrs > 0 || r.recFatalYrs > 0
                            ? ` • Top-10 (${r.recTotalYrs}T/${r.recFatalYrs}F)`
                            : ''}
                        </div>
                      </td>
                      <td
                        className="px-3 py-2.5 text-right font-mono-num font-bold text-[#2B5B84]"
                        title={`Normalized inputs — Fatal:${r.components.sFatal}, Total:${r.components.sTotal}, Recurrence:${r.components.sRec}, Share:${r.components.sShare}`}
                      >
                        {r.priorityScore}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono-num">{formatIN(r.total)}</td>
                      <td className="px-3 py-2.5 text-right font-mono-num">
                        <span className="font-bold text-[#B91C1C]">{formatIN(r.fatal)}</span>{' '}
                        <span className="text-[10.5px] text-[#64748B]">({r.fatalSharePct}%)</span>
                      </td>
                      <td className="px-3 py-2.5 whitespace-nowrap font-semibold text-[#141A23]">
                        {r.archetype}
                      </td>
                      <td className="max-w-xs px-3 py-2.5 text-[#334155]">{r.intervention}</td>
                      <td className="max-w-xs px-3 py-2.5 text-[#475569]">{r.kpi}</td>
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
          <CaveatBanner title="Spatial Separation &amp; Historical Period" tone="info">
            Corridor priorities operate strictly on the <strong>16 historical congestion roads</strong> (Jan 2022–Aug 9, 2024; global Year/Zone filters do not apply) and are kept separate from police-station crash counts.
          </CaveatBanner>

          <ChartCard
            title="Corridor Congestion Weighting Sliders"
            subtitle="Default weights: 35 / 25 / 20 / 20"
            rightSlot={
              <button
                type="button"
                onClick={() => setCorridorWeights({ ...DEFAULT_CORRIDOR_WEIGHTS })}
                className="inline-flex items-center gap-1 rounded-lg border border-[#CBD2D9] bg-white px-2.5 py-1 text-xs font-semibold text-[#334155] hover:bg-[#F8F9FB]"
              >
                <RotateCcw className="h-3 w-3" /> Reset Defaults
              </button>
            }
            actionTone="amber"
            actionPoint="Increase 'Cap Saturation (%)' weight to spotlight corridors hitting 100 congestion index most frequently."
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
                    <label htmlFor={`cw-${w.key}`} className="font-semibold text-[#334155]">
                      {w.label}
                    </label>
                    <span className="font-mono-num font-bold text-[#141A23]">{corridorWeights[w.key]}</span>
                  </div>
                  <input
                    id={`cw-${w.key}`}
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
            subtitle="Descriptive ranking across historical Jan 2022–Aug 2024 observations"
            actionTone="red"
            actionPoint="Pair any signal/curb intervention on Tier-1 Saturated corridors with hourly before-vs-after travel-time validation."
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F4F5F7] text-[10.5px] font-bold uppercase tracking-wider text-[#475569]">
                  <tr>
                    <th className="px-3 py-2">Rank</th>
                    <th className="px-3 py-2">Tier</th>
                    <th className="px-3 py-2">Road / Intersection (Area)</th>
                    <th className="px-3 py-2 text-right">Score</th>
                    <th className="px-3 py-2 text-right">Congestion</th>
                    <th className="px-3 py-2 text-right">Cap %</th>
                    <th className="px-3 py-2 text-right">Avg Speed</th>
                    <th className="px-3 py-2">Recommended Action</th>
                    <th className="px-3 py-2">Evaluation Metric</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF0F3]">
                  {rankedCorridors.map((r) => (
                    <tr key={`${r.area}-${r.road}`} className="align-top hover:bg-[#F8FAFC]">
                      <td className="px-3 py-2.5 font-mono-num font-bold text-[#475569]">#{r.rank}</td>
                      <td className="px-3 py-2.5 whitespace-nowrap">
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
                      <td className="px-3 py-2.5">
                        <div className="font-bold text-[#141A23]">{r.road}</div>
                        <div className="text-[10.5px] text-[#64748B]">{r.area}</div>
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono-num font-bold text-[#D97706]">
                        {r.priorityScore}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono-num font-semibold">{r.avgCongestion}</td>
                      <td className="px-3 py-2.5 text-right font-mono-num">{r.atCapPct}%</td>
                      <td className="px-3 py-2.5 text-right font-mono-num">{r.avgSpeed} km/h</td>
                      <td className="max-w-xs px-3 py-2.5 text-[#334155]">{r.action}</td>
                      <td className="max-w-xs px-3 py-2.5 text-[#475569]">{r.evalMetric}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </ChartCard>
        </div>
      )}

      {domainTab === 'framework' && (
        <div className="space-y-4">
          {/* Detailed Priority Scoring Methodology */}
          <ChartCard
            title="Priority Scoring Methodology (Transparent Specification)"
            subtitle="Exact variables, normalization, weighting formula, missing-value handling, and tier thresholds"
            rightSlot={<Calculator className="h-4 w-4 text-[#2B5B84]" />}
            actionTone="steel"
            actionPoint="Scores support relative screening within the selected slice; always validate with site audits and exposure data."
          >
            <div className="grid grid-cols-1 gap-3 text-xs leading-relaxed text-[#334155] md:grid-cols-2 lg:grid-cols-3">
              <div className="rounded-lg border border-[#E6E9EE] bg-[#F8F9FB] p-3">
                <p className="font-bold text-[#141A23]">1. Input Variables (Stations)</p>
                <ul className="mt-1 space-y-1">
                  <li>• <strong>F</strong>: Fatal crash count in selected year</li>
                  <li>• <strong>T</strong>: Total crash count in selected year</li>
                  <li>• <strong>R</strong>: Top-10 appearances in 2023–25 (Total + Fatal, max 6)</li>
                  <li>• <strong>S</strong>: Fatal share (%) = 100 × Fatal / Total</li>
                </ul>
              </div>
              <div className="rounded-lg border border-[#E6E9EE] bg-[#F8F9FB] p-3">
                <p className="font-bold text-[#141A23]">2. Min-Max Normalization (0–100)</p>
                <p className="mt-1">
                  Each metric is scaled relative to the slice maximum: <code>X_norm = 100 × X / max(X)</code> (guarded against zero max). Recurrence scales as <code>min(100, 100 × (recTot + recFat) / 6)</code>.
                </p>
              </div>
              <div className="rounded-lg border border-[#E6E9EE] bg-[#F8F9FB] p-3">
                <p className="font-bold text-[#141A23]">3. Weighting Formula &amp; Score</p>
                <p className="mt-1 font-mono-num text-[11px]">
                  Score = (wF·F_norm + wT·T_norm + wR·R_norm + wS·S_norm) / (wF + wT + wR + wS)
                </p>
                <p className="mt-1">If all weights are set to 0, score safely returns 0.</p>
              </div>
              <div className="rounded-lg border border-[#E6E9EE] bg-[#F8F9FB] p-3">
                <p className="font-bold text-[#141A23]">4. Ranking Logic &amp; Tiers</p>
                <p className="mt-1">
                  Sorted descending by <code>Score</code> with alphabetical tie-break on station name. <strong>Tier 1 (Critical)</strong>: Rank ≤ 8 or Score ≥ 65; <strong>Tier 2 (High)</strong>: Rank ≤ 18 or Score ≥ 45; <strong>Tier 3</strong>: Monitor.
                </p>
              </div>
              <div className="rounded-lg border border-[#E6E9EE] bg-[#F8F9FB] p-3">
                <p className="font-bold text-[#141A23]">5. Missing-Value Handling</p>
                <p className="mt-1">
                  Unreported <code>people_killed</code> and <code>people_injured</code> (NULL in 2024–25) are excluded from scoring so missing columns never bias rankings.
                </p>
              </div>
              <div className="rounded-lg border border-[#E6E9EE] bg-[#F8F9FB] p-3">
                <p className="font-bold text-[#141A23]">6. Default Weight Selection (40/25/20/15)</p>
                <p className="mt-1">
                  Allocates 55% combined weight to severity (40 fatal count + 15 fatal share) and 45% to volume/persistence (25 total + 20 recurrence).
                </p>
              </div>
            </div>
          </ChartCard>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <ChartCard
              title="Correlation vs Causation &amp; Data Limitations"
              subtitle="Analytical safeguards maintained across the project"
              actionTone="amber"
              actionPoint="Never claim a causal link from observational traffic correlations without controlled before/after evaluation."
            >
              <ul className="space-y-2.5 text-xs leading-relaxed text-[#334155]">
                <li className="rounded-lg border border-[#E6E9EE] bg-[#F8F9FB] p-3">
                  <strong>Station Coverage Drift (2018–2025):</strong> Reporting stations expanded from 44 (2018–22) to 48 (2023), 50 (2024), and 53 (2025).
                </li>
                <li className="rounded-lg border border-[#E6E9EE] bg-[#F8F9FB] p-3">
                  <strong>Fatal Crashes vs People Killed:</strong> Kept strictly distinct; 2024–2025 station files omit deaths/injuries.
                </li>
                <li className="rounded-lg border border-[#E6E9EE] bg-[#F8F9FB] p-3">
                  <strong>Enforcement ≠ True Violation Rate:</strong> Challan counts reflect camera coverage and enforcement drives.
                </li>
                <li className="rounded-lg border border-[#E6E9EE] bg-[#F8F9FB] p-3">
                  <strong>Congestion Capping &amp; Partial 2024:</strong> 43.5% of rows hit 100 index and 58.5% hit 1.5 TTI; 2024 ends Aug 9.
                </li>
              </ul>
            </ChartCard>

            <ChartCard
              title="Before-vs-After Impact Evaluation Framework"
              subtitle="Measurable outcomes for validating interventions"
              actionTone="green"
              actionPoint="Compare treated locations against untreated control corridors over at least two full quarters."
            >
              <div className="space-y-2.5 text-xs leading-relaxed text-[#334155]">
                <div className="rounded-lg border border-[#E6E9EE] bg-[#F8F9FB] p-3">
                  <p className="font-bold text-[#141A23]">1. Outer-Corridor High-Severity Stations</p>
                  <p className="mt-1">
                    <strong>KPI:</strong> Quarterly fatal crash share (%) and fatal crash counts vs 2023–25 baseline and untreated zone peers.
                  </p>
                </div>
                <div className="rounded-lg border border-[#E6E9EE] bg-[#F8F9FB] p-3">
                  <p className="font-bold text-[#141A23]">2. Historically Saturated Corridors</p>
                  <p className="mt-1">
                    <strong>KPI:</strong> Uncapped hourly travel time, mean speed (+km/h), and share of days below ceiling saturation.
                  </p>
                </div>
                <div className="rounded-lg border border-[#E6E9EE] bg-[#F8F9FB] p-3">
                  <p className="font-bold text-[#141A23]">3. Compliance Programs (Helmet / Parking)</p>
                  <p className="mt-1">
                    <strong>KPI:</strong> Independent roadside compliance sampling alongside ANPR detection rates.
                  </p>
                </div>
              </div>
            </ChartCard>
          </div>
        </div>
      )}
    </div>
  );
}
