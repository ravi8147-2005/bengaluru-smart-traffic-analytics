import React, { useMemo, useState } from 'react';
import {
  MapPin,
  CheckCircle2,
  HelpCircle,
  SearchCheck,
  Wrench,
  BarChart2,
  Navigation,
  Users,
  Briefcase,
  RotateCcw,
} from 'lucide-react';
import data from '../data/trafficData.json';
import BengaluruMap from '../components/BengaluruMap';
import ChartCard from '../components/ChartCard';
import CaveatBanner from '../components/CaveatBanner';
import { aggregateCongestion, getCrashSummary } from '../utils/analytics';
import { getCorridorWhereWhyHow, getStationWhereWhyHow } from '../utils/locationInsights';
import { formatIN } from '../utils/formatters';

const QUICK_SPOTS = [
  { kind: 'station', name: 'Yalahanka', tag: 'Fatal #1 (2025)' },
  { kind: 'station', name: 'K R Puram', tag: 'Crashes #1 (2025)' },
  { kind: 'station', name: 'Electronic City', tag: 'NH-44 Hub' },
  { kind: 'station', name: 'Chikkajala', tag: 'Airport Stretch' },
  { kind: 'corridor', name: 'Sony World Junction', tag: 'Congestion #1' },
  { kind: 'corridor', name: 'Sarjapur Road', tag: '74% Capped' },
  { kind: 'corridor', name: 'Anil Kumble Circle', tag: 'M.G. Road CBD' },
  { kind: 'corridor', name: 'Hebbal Flyover', tag: 'North Chokepoint' },
];

export default function CityMapView({ year, zone, initialItem = null }) {
  const [layerMode, setLayerMode] = useState('both'); // both | stations | corridors
  const [selectedItem, setSelectedItem] = useState(
    initialItem || { kind: 'station', name: 'Yalahanka' }
  );
  const [crashMetric, setCrashMetric] = useState('total');

  React.useEffect(() => {
    if (initialItem) {
      setSelectedItem(initialItem);
      setLayerMode('both');
    }
  }, [initialItem]);

  const crashSummary = useMemo(() => getCrashSummary(year, zone), [year, zone]);
  const congestion = useMemo(
    () => aggregateCongestion({ year: 'All', area: 'All', dayType: 'All' }),
    []
  );

  const recTotalMap = useMemo(
    () => new Map(data.recurringTotal.map((r) => [r.station, r.appearances])),
    []
  );
  const recFatalMap = useMemo(
    () => new Map(data.recurringFatal.map((r) => [r.station, r.appearances])),
    []
  );

  const activeStation = useMemo(() => {
    if (selectedItem?.kind !== 'station') return null;
    return (
      crashSummary.rows.find((r) => r.station === selectedItem.name) ||
      crashSummary.rows[0] ||
      null
    );
  }, [selectedItem, crashSummary.rows]);

  const activeCorridor = useMemo(() => {
    if (selectedItem?.kind !== 'corridor') return null;
    return (
      congestion.byRoad.find((r) => r.road === selectedItem.name) ||
      congestion.byRoad[0] ||
      null
    );
  }, [selectedItem, congestion.byRoad]);

  const insight = useMemo(() => {
    if (selectedItem?.kind === 'corridor' && activeCorridor) {
      return getCorridorWhereWhyHow(activeCorridor);
    }
    if (activeStation) {
      return getStationWhereWhyHow(
        activeStation,
        crashSummary.fatalSharePct,
        recTotalMap.get(activeStation.station) || 0,
        recFatalMap.get(activeStation.station) || 0
      );
    }
    return null;
  }, [
    selectedItem,
    activeCorridor,
    activeStation,
    crashSummary.fatalSharePct,
    recTotalMap,
    recFatalMap,
  ]);

  const handleResetFilters = () => {
    setLayerMode('both');
    setCrashMetric('total');
    setSelectedItem({ kind: 'station', name: 'Yalahanka' });
  };

  return (
    <div className="space-y-4">
      <CaveatBanner title="Geographic Reference &amp; Temporal Scope Notice" tone="info">
        Police-station circles mark <strong>approximate station reference coordinates</strong> (not exact crash spots) for{' '}
        <strong>{year}</strong>. Corridor diamonds mark <strong>approximate road locations</strong> from historical data (
        <strong>Jan 2022–Aug 9, 2024</strong> — not a real-time traffic feed). The two layers have distinct geographic boundaries and are not spatially joined.
      </CaveatBanner>

      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DFE3E8] bg-white px-4 py-3 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#475569]">
            Map Layers:
          </span>
          <div className="flex rounded-lg border border-[#DFE3E8] bg-[#F6F7F9] p-0.5 text-[11px] font-semibold">
            {[
              { id: 'both', label: 'Both Layers' },
              { id: 'stations', label: 'Crash Stations Only' },
              { id: 'corridors', label: 'Congestion Roads Only' },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setLayerMode(m.id)}
                className={`rounded-md px-2.5 py-1 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B5B84] ${
                  layerMode === m.id ? 'bg-[#141A23] text-white' : 'text-[#475569]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {layerMode !== 'corridors' && (
            <div className="flex rounded-lg border border-[#DFE3E8] bg-[#F6F7F9] p-0.5 text-[11px] font-semibold">
              <button
                type="button"
                onClick={() => setCrashMetric('total')}
                className={`rounded-md px-2.5 py-1 ${
                  crashMetric === 'total' ? 'bg-[#2B5B84] text-white' : 'text-[#475569]'
                }`}
              >
                Scale by Total
              </button>
              <button
                type="button"
                onClick={() => setCrashMetric('fatal')}
                className={`rounded-md px-2.5 py-1 ${
                  crashMetric === 'fatal' ? 'bg-[#B91C1C] text-white' : 'text-[#475569]'
                }`}
              >
                Scale by Fatal
              </button>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Select a station or corridor"
            value={selectedItem ? `${selectedItem.kind}::${selectedItem.name}` : ''}
            onChange={(e) => {
              const [kind, name] = e.target.value.split('::');
              if (kind && name) {
                if (kind === 'corridor' && layerMode === 'stations') setLayerMode('both');
                if (kind === 'station' && layerMode === 'corridors') setLayerMode('both');
                setSelectedItem({ kind, name });
              }
            }}
            className="rounded-lg border border-[#CBD2D9] bg-[#F8F9FB] px-2.5 py-1 text-xs font-semibold text-[#141A23] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B5B84]"
          >
            <optgroup label={`Police Stations (${year})`}>
              {crashSummary.rows
                .slice()
                .sort((a, b) => a.station.localeCompare(b.station))
                .map((s) => (
                  <option key={`st-${s.station}`} value={`station::${s.station}`}>
                    Station: {s.station} ({s.zone})
                  </option>
                ))}
            </optgroup>
            <optgroup label="Historical Congestion Roads (2022–2024)">
              {congestion.byRoad.map((r) => (
                <option key={`rd-${r.road}`} value={`corridor::${r.road}`}>
                  Road: {r.road} ({r.area})
                </option>
              ))}
            </optgroup>
          </select>

          <button
            type="button"
            onClick={handleResetFilters}
            className="inline-flex items-center gap-1 rounded-lg border border-[#CBD2D9] bg-[#F8F9FB] px-2.5 py-1 text-xs font-semibold text-[#334155] hover:bg-[#EEF0F3]"
          >
            <RotateCcw className="h-3 w-3" /> Reset
          </button>
        </div>
      </div>

      {/* Quick Hotspot Chips */}
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="mr-1 inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#475569]">
          <Navigation className="h-3 w-3 text-[#D97706]" /> Key Locations:
        </span>
        {QUICK_SPOTS.map((spot) => {
          const active = selectedItem?.kind === spot.kind && selectedItem?.name === spot.name;
          return (
            <button
              key={`${spot.kind}-${spot.name}`}
              type="button"
              onClick={() => {
                if (spot.kind === 'corridor' && layerMode === 'stations') setLayerMode('both');
                if (spot.kind === 'station' && layerMode === 'corridors') setLayerMode('both');
                setSelectedItem({ kind: spot.kind, name: spot.name });
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B5B84] ${
                active
                  ? 'border-[#141A23] bg-[#141A23] text-white'
                  : 'border-[#DFE3E8] bg-white text-[#334155] hover:bg-[#F8F9FB]'
              }`}
            >
              <span
                className={`h-2 w-2 ${
                  spot.kind === 'corridor'
                    ? 'rotate-45 rounded-[1px] bg-[#D97706]'
                    : 'rounded-full bg-[#B91C1C]'
                }`}
              />
              <span>{spot.name}</span>
              <span className={`text-[10px] ${active ? 'text-[#CBD5E1]' : 'text-[#64748B]'}`}>
                ({spot.tag})
              </span>
            </button>
          );
        })}
      </div>

      {/* Main Split: Balanced Height Between Map & 5-Part Intelligence Panel */}
      <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
        <ChartCard
          className="lg:col-span-7"
          bodyClassName="flex flex-1 flex-col"
          title="Interactive Traffic &amp; Safety Map — Bengaluru"
          subtitle="Click any station circle or corridor diamond (or cluster badge) to inspect details"
          actionTone="amber"
          actionPoint="Use approximate station and corridor markers for priority screening, then geocode exact FIR coordinates on site."
        >
          <BengaluruMap
            stations={crashSummary.rows}
            corridors={congestion.byRoad}
            roadCoords={data.metadata.roadCoords}
            showStations={layerMode !== 'corridors'}
            showCorridors={layerMode !== 'stations'}
            metric={crashMetric}
            selectedItem={selectedItem}
            onSelectStation={(name) => setSelectedItem({ kind: 'station', name })}
            onSelectCorridor={(name) => setSelectedItem({ kind: 'corridor', name })}
            onResetSelection={() => setSelectedItem({ kind: 'station', name: 'Yalahanka' })}
            heightClass="h-[460px] lg:h-[620px]"
          />
        </ChartCard>

        {/* 5-Section Structured Briefing Panel */}
        <div className="flex flex-col rounded-xl border border-[#DFE3E8] bg-white shadow-[0_1px_3px_rgba(15,23,42,0.05)] lg:col-span-5 lg:max-h-[775px]">
          {insight ? (
            <div className="flex h-full flex-col justify-between overflow-hidden p-4 sm:p-5 space-y-3">
              {/* Header */}
              <div className="border-b border-[#EEF0F3] pb-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                      insight.kind === 'station'
                        ? 'bg-red-50 text-[#B91C1C]'
                        : 'bg-amber-50 text-[#B45309]'
                    }`}
                  >
                    {insight.kind === 'station'
                      ? 'Police Station Reference'
                      : 'Historical Corridor Reference'}
                  </span>
                  <span className="font-mono-num text-[11px] text-[#64748B]">{insight.subtitle}</span>
                </div>
                <h3 className="mt-1.5 text-lg font-bold text-[#141A23]">{insight.title}</h3>
                <p className="mt-0.5 flex items-start gap-1.5 text-xs text-[#475569]">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D97706]" />
                  <span>{insight.where}</span>
                </p>

                {/* Verified KPI Strip */}
                {insight.kind === 'station' && activeStation && (
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    <div className="rounded-lg border border-[#E6E9EE] bg-[#F8F9FB] p-2">
                      <p className="text-[10px] font-bold uppercase text-[#475569]">Total Crashes</p>
                      <p className="font-mono-num text-base font-bold text-[#141A23]">
                        {formatIN(activeStation.total)}
                      </p>
                    </div>
                    <div className="rounded-lg border border-[#E6E9EE] bg-[#F8F9FB] p-2">
                      <p className="text-[10px] font-bold uppercase text-[#B91C1C]">Fatal Crashes</p>
                      <p className="font-mono-num text-base font-bold text-[#B91C1C]">
                        {formatIN(activeStation.fatal)}
                      </p>
                    </div>
                    <div className="rounded-lg border border-[#E6E9EE] bg-[#F8F9FB] p-2">
                      <p className="text-[10px] font-bold uppercase text-[#475569]">Fatal Share</p>
                      <p className="font-mono-num text-base font-bold text-[#141A23]">
                        {insight.fatalShare}%
                      </p>
                    </div>
                  </div>
                )}

                {insight.kind === 'corridor' && activeCorridor && (
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    <div className="rounded-lg border border-[#E6E9EE] bg-[#F8F9FB] p-2">
                      <p className="text-[10px] font-bold uppercase text-[#475569]">Avg Congestion</p>
                      <p className="font-mono-num text-base font-bold text-[#B91C1C]">
                        {activeCorridor.avgCongestion}
                      </p>
                      <p className="text-[10px] text-[#64748B]">{activeCorridor.atCapPct}% at 100 cap</p>
                    </div>
                    <div className="rounded-lg border border-[#E6E9EE] bg-[#F8F9FB] p-2">
                      <p className="text-[10px] font-bold uppercase text-[#475569]">Avg Speed</p>
                      <p className="font-mono-num text-base font-bold text-[#141A23]">
                        {activeCorridor.avgSpeed} km/h
                      </p>
                      <p className="text-[10px] text-[#64748B]">TTI {activeCorridor.avgTTI}x</p>
                    </div>
                    <div className="rounded-lg border border-[#E6E9EE] bg-[#F8F9FB] p-2">
                      <p className="text-[10px] font-bold uppercase text-[#475569]">Avg Volume</p>
                      <p className="font-mono-num text-base font-bold text-[#2B5B84]">
                        {formatIN(activeCorridor.avgVolume)}
                      </p>
                      <p className="text-[10px] text-[#64748B]">{formatIN(activeCorridor.totalIncidents)} inc.</p>
                    </div>
                  </div>
                )}
              </div>

              {/* 5 Structured Analytical Sections */}
              <div className="flex-1 space-y-2.5 overflow-y-auto pr-1 text-[12.5px] leading-relaxed">
                <div className="rounded-lg border border-[#E6E9EE] bg-[#F8F9FB] p-2.5">
                  <p className="mb-1 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#141A23]">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#15803D]" />
                    1. Verified Observations
                  </p>
                  <ul className="space-y-1 text-[#334155]">
                    {insight.verifiedObservations.map((pt, i) => (
                      <li key={i}>• {pt}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-lg border border-[#E6E9EE] bg-[#FFFBEB]/60 p-2.5">
                  <p className="mb-1 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#92400E]">
                    <HelpCircle className="h-3.5 w-3.5 text-[#D97706]" />
                    2. Potential Contributing Factors (To Investigate)
                  </p>
                  <ul className="space-y-1 text-[#334155]">
                    {insight.potentialFactors.map((pt, i) => (
                      <li key={i}>• {pt}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-lg border border-[#E6E9EE] bg-white p-2.5">
                  <p className="mb-1 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#2B5B84]">
                    <SearchCheck className="h-3.5 w-3.5" />
                    3. Recommended Site-Level Investigations
                  </p>
                  <ul className="space-y-1 text-[#334155]">
                    {insight.siteInvestigations.map((pt, i) => (
                      <li key={i}>• {pt}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-lg border border-[#E6E9EE] bg-white p-2.5">
                  <p className="mb-1 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#141A23]">
                    <Wrench className="h-3.5 w-3.5 text-[#475569]" />
                    4. Possible Interventions
                  </p>
                  <ul className="space-y-1 text-[#334155]">
                    {insight.possibleInterventions.map((pt, i) => (
                      <li key={i}>• {pt}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-lg border border-[#E6E9EE] bg-[#F8F9FB] p-2.5">
                  <p className="mb-1 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#141A23]">
                    <BarChart2 className="h-3.5 w-3.5 text-[#2B5B84]" />
                    5. Evaluation KPIs
                  </p>
                  <ul className="space-y-1 text-[#334155]">
                    {insight.evaluationKpis.map((pt, i) => (
                      <li key={i}>• {pt}</li>
                    ))}
                  </ul>
                </div>

                {/* Operational Notes for Citizens & Businesses */}
                <div className="grid grid-cols-1 gap-2 pt-1 sm:grid-cols-2">
                  <div className="rounded-lg border border-[#E6E9EE] bg-white p-2.5 text-[11px] text-[#334155]">
                    <p className="mb-0.5 flex items-center gap-1 font-bold text-[#15803D]">
                      <Users className="h-3 w-3" /> Commuters
                    </p>
                    {insight.peopleAdvisory}
                  </div>
                  <div className="rounded-lg border border-[#E6E9EE] bg-white p-2.5 text-[11px] text-[#334155]">
                    <p className="mb-0.5 flex items-center gap-1 font-bold text-[#D97706]">
                      <Briefcase className="h-3 w-3" /> Businesses
                    </p>
                    {insight.businessAdvisory}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-6 text-center text-xs text-[#64748B]">
              Select a police station or road marker on the map to view its structured profile.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
