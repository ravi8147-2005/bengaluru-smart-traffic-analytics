import React, { useMemo, useState } from 'react';
import { MapPin, Users, Briefcase, ShieldCheck, HelpCircle, Navigation } from 'lucide-react';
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

export default function CityMapView({ year, zone }) {
  const [layerMode, setLayerMode] = useState('both'); // both | stations | corridors
  const [audience, setAudience] = useState('all'); // all | people | business | govt
  const [selectedItem, setSelectedItem] = useState({ kind: 'station', name: 'Yalahanka' });
  const [crashMetric, setCrashMetric] = useState('total');

  const crashSummary = useMemo(() => getCrashSummary(year, zone), [year, zone]);
  const congestion = useMemo(() => aggregateCongestion({ year: 'All', area: 'All', dayType: 'All' }), []);

  const recTotalMap = useMemo(
    () => new Map(data.recurringTotal.map((r) => [r.station, r.appearances])),
    []
  );
  const recFatalMap = useMemo(
    () => new Map(data.recurringFatal.map((r) => [r.station, r.appearances])),
    []
  );

  // Build selected detail object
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
  }, [selectedItem, activeCorridor, activeStation, crashSummary.fatalSharePct, recTotalMap, recFatalMap]);

  return (
    <div className="space-y-4">
      <CaveatBanner title="Dual-Layer Geographic Integrity" tone="info">
        Circles show <strong>Police Station Crash Zones</strong> ({year}, {crashSummary.stations} stations); diamonds show{' '}
        <strong>Monitored Congestion Corridors</strong> (16 roads, Jan 2022–Aug 2024). Both appear on the Bengaluru street map for side-by-side situational awareness without merging separate spatial definitions.
      </CaveatBanner>

      {/* Top Controls & Quick Hotspots */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#DFE3E8] bg-white px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#52606D]">Map Layers:</span>
          <div className="flex rounded border border-[#DFE3E8] bg-[#F6F7F9] p-0.5 text-[11px] font-semibold">
            {[
              { id: 'both', label: 'Both Layers' },
              { id: 'stations', label: 'Crash Stations Only' },
              { id: 'corridors', label: 'Congestion Roads Only' },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setLayerMode(m.id)}
                className={`rounded px-2.5 py-1 transition ${
                  layerMode === m.id ? 'bg-[#141A23] text-white' : 'text-[#52606D]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {layerMode !== 'corridors' && (
            <div className="flex rounded border border-[#DFE3E8] bg-[#F6F7F9] p-0.5 text-[11px] font-semibold">
              <button
                type="button"
                onClick={() => setCrashMetric('total')}
                className={`rounded px-2 py-1 ${
                  crashMetric === 'total' ? 'bg-[#2B5B84] text-white' : 'text-[#52606D]'
                }`}
              >
                By Total
              </button>
              <button
                type="button"
                onClick={() => setCrashMetric('fatal')}
                className={`rounded px-2 py-1 ${
                  crashMetric === 'fatal' ? 'bg-[#B91C1C] text-white' : 'text-[#52606D]'
                }`}
              >
                By Fatal
              </button>
            </div>
          )}
        </div>

        {/* Audience Lens */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#52606D]">Lens:</span>
          {[
            { id: 'all', label: 'All' },
            { id: 'people', label: 'People' },
            { id: 'business', label: 'Businesses' },
            { id: 'govt', label: 'Government' },
          ].map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => setAudience(a.id)}
              className={`rounded border px-2.5 py-1 text-[11px] font-semibold transition ${
                audience === a.id
                  ? 'border-[#D97706] bg-[#FFFBEB] text-[#92400E]'
                  : 'border-[#DFE3E8] bg-[#F8F9FB] text-[#52606D] hover:bg-[#EEF0F3]'
              }`}
            >
              {a.label}
            </button>
          ))}
        </div>
      </div>

      {/* Quick Landmark Jump Strip */}
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="mr-1 inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#52606D]">
          <Navigation className="h-3 w-3 text-[#D97706]" /> Jump to Hotspot:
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
              className={`inline-flex items-center gap-1.5 rounded border px-2.5 py-1 text-[11px] font-semibold transition ${
                active
                  ? 'border-[#141A23] bg-[#141A23] text-white'
                  : 'border-[#DFE3E8] bg-white text-[#323F4B] hover:bg-[#F8F9FB]'
              }`}
            >
              <span
                className={`h-2 w-2 ${
                  spot.kind === 'corridor' ? 'rotate-45 rounded-[1px] bg-[#D97706]' : 'rounded-full bg-[#B91C1C]'
                }`}
              />
              <span>{spot.name}</span>
              <span className={`text-[10px] ${active ? 'text-[#CBD5E1]' : 'text-[#7B8794]'}`}>
                ({spot.tag})
              </span>
            </button>
          );
        })}
      </div>

      {/* Main Split: Live Street Map + Where/Why/How Intelligence Brief */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <ChartCard
          className="lg:col-span-7"
          title="Interactive Bengaluru Street Map — Where Traffic &amp; Safety Issues Happen"
          subtitle="Click any circle (crash station) or diamond (congestion corridor) to inspect Why &amp; How"
          actionTone="amber"
          actionPoint="Commuters & logistics fleets can inspect high-risk corridors before dispatch; planners can match blackspots to street geometry."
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
            heightClass="h-[480px]"
          />
        </ChartCard>

        {/* Where / What / Why / How Briefing Panel */}
        <div className="flex flex-col justify-between rounded-lg border border-[#DFE3E8] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] lg:col-span-5">
          {insight ? (
            <div className="flex h-full flex-col justify-between">
              <div className="p-4 space-y-3.5">
                {/* Header */}
                <div className="border-b border-[#EEF0F3] pb-3">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                        insight.kind === 'station'
                          ? 'bg-red-50 text-[#B91C1C]'
                          : 'bg-amber-50 text-[#B45309]'
                      }`}
                    >
                      {insight.kind === 'station' ? 'Police Station Crash Zone' : 'Monitored Congestion Road'}
                    </span>
                    <span className="font-mono-num text-[11px] text-[#7B8794]">{insight.subtitle}</span>
                  </div>
                  <h3 className="mt-1.5 text-lg font-bold text-[#141A23]">{insight.title}</h3>
                  <p className="mt-0.5 flex items-start gap-1.5 text-xs text-[#52606D]">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D97706]" />
                    <span>
                      <strong>WHERE:</strong> {insight.where}
                    </span>
                  </p>
                </div>

                {/* Actual Metrics Snapshot */}
                {insight.kind === 'station' && activeStation && (
                  <div className="grid grid-cols-3 gap-2">
                    <div className="rounded border border-[#E6E9EE] bg-[#F8F9FB] p-2">
                      <p className="text-[10px] font-bold uppercase text-[#616E7C]">Total Crashes</p>
                      <p className="font-mono-num text-base font-bold text-[#141A23]">
                        {formatIN(activeStation.total)}
                      </p>
                    </div>
                    <div className="rounded border border-[#E6E9EE] bg-[#F8F9FB] p-2">
                      <p className="text-[10px] font-bold uppercase text-[#B91C1C]">Fatal Crashes</p>
                      <p className="font-mono-num text-base font-bold text-[#B91C1C]">
                        {formatIN(activeStation.fatal)}
                      </p>
                    </div>
                    <div className="rounded border border-[#E6E9EE] bg-[#F8F9FB] p-2">
                      <p className="text-[10px] font-bold uppercase text-[#616E7C]">Fatal Share</p>
                      <p className="font-mono-num text-base font-bold text-[#141A23]">
                        {insight.fatalShare}%
                      </p>
                    </div>
                  </div>
                )}

                {insight.kind === 'corridor' && activeCorridor && (
                  <div className="grid grid-cols-3 gap-2">
                    <div className="rounded border border-[#E6E9EE] bg-[#F8F9FB] p-2">
                      <p className="text-[10px] font-bold uppercase text-[#616E7C]">Avg Congestion</p>
                      <p className="font-mono-num text-base font-bold text-[#B91C1C]">
                        {activeCorridor.avgCongestion}
                      </p>
                      <p className="text-[10px] text-[#7B8794]">{activeCorridor.atCapPct}% at cap</p>
                    </div>
                    <div className="rounded border border-[#E6E9EE] bg-[#F8F9FB] p-2">
                      <p className="text-[10px] font-bold uppercase text-[#616E7C]">Avg Speed</p>
                      <p className="font-mono-num text-base font-bold text-[#141A23]">
                        {activeCorridor.avgSpeed} km/h
                      </p>
                      <p className="text-[10px] text-[#7B8794]">TTI {activeCorridor.avgTTI}x</p>
                    </div>
                    <div className="rounded border border-[#E6E9EE] bg-[#F8F9FB] p-2">
                      <p className="text-[10px] font-bold uppercase text-[#616E7C]">Avg Volume</p>
                      <p className="font-mono-num text-base font-bold text-[#2B5B84]">
                        {formatIN(activeCorridor.avgVolume)}
                      </p>
                      <p className="text-[10px] text-[#7B8794]">{formatIN(activeCorridor.totalIncidents)} inc.</p>
                    </div>
                  </div>
                )}

                {/* WHY */}
                <div className="rounded border border-[#E6E9EE] bg-[#F8F9FB] p-3">
                  <p className="mb-1 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#141A23]">
                    <HelpCircle className="h-3.5 w-3.5 text-[#2B5B84]" />
                    Why Is This Happening?
                  </p>
                  <ul className="space-y-1 text-xs leading-relaxed text-[#323F4B]">
                    {insight.why.map((reason, idx) => (
                      <li key={idx}>• {reason}</li>
                    ))}
                  </ul>
                </div>

                {/* HOW — People */}
                {(audience === 'all' || audience === 'people') && (
                  <div className="rounded border border-[#E6E9EE] bg-white p-3">
                    <p className="mb-1 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#15803D]">
                      <Users className="h-3.5 w-3.5" />
                      How It Affects People &amp; Commuters
                    </p>
                    <p className="text-xs leading-relaxed text-[#323F4B]">{insight.peopleImpact}</p>
                  </div>
                )}

                {/* HOW — Businesses */}
                {(audience === 'all' || audience === 'business') && (
                  <div className="rounded border border-[#E6E9EE] bg-white p-3">
                    <p className="mb-1 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#D97706]">
                      <Briefcase className="h-3.5 w-3.5" />
                      How Businesses &amp; Logistics Should Adapt
                    </p>
                    <p className="text-xs leading-relaxed text-[#323F4B]">{insight.businessImpact}</p>
                  </div>
                )}
              </div>

              {/* HOW — Govt Action Footer */}
              {(audience === 'all' || audience === 'govt') && (
                <div className="rounded-b-lg border-t border-[#E6E9EE] bg-[#141A23] px-4 py-3 text-white">
                  <p className="mb-1 flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider text-[#F59E0B]">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    How Government Should Control It
                  </p>
                  <p className="text-xs leading-relaxed text-[#E2E8F0]">{insight.govtAction}</p>
                </div>
              )}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
