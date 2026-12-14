import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts';
import { ArrowRight } from 'lucide-react';
import data from '../data/trafficData.json';
import KpiCard from '../components/KpiCard';
import ChartCard from '../components/ChartCard';
import BengaluruMap from '../components/BengaluruMap';
import CaveatBanner from '../components/CaveatBanner';
import { getCrashSummary, aggregateCongestion } from '../utils/analytics';
import { formatCompactIN, formatIN, formatRupeesCr } from '../utils/formatters';

export default function OverviewView({ year, zone, onNavigate }) {
  const [mapMetric, setMapMetric] = useState('total');
  const [selectedStation, setSelectedStation] = useState(null);

  const crashSummary = useMemo(() => getCrashSummary(year, zone), [year, zone]);

  const crashTrend = useMemo(() => {
    const years = [2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025];
    return years.map((y) => {
      const rows = data.crashes.filter((c) => c.year === y && (zone === 'All' || c.zone === zone));
      return {
        year: y,
        total: rows.reduce((s, r) => s + r.total, 0),
        fatal: rows.reduce((s, r) => s + r.fatal, 0),
        stations: rows.length,
      };
    });
  }, [zone]);

  const topOffences = useMemo(() => {
    return data.offences
      .filter((o) => o.year === year && o.cases !== null && o.offence !== 'Others')
      .sort((a, b) => b.cases - a.cases)
      .slice(0, 6);
  }, [year]);

  const enforcementRow = useMemo(
    () => data.enforcement.find((e) => e.year === year) || data.enforcement[data.enforcement.length - 1],
    [year]
  );

  const congestion = useMemo(() => aggregateCongestion({ year: 'All', area: 'All', dayType: 'All' }), []);

  const helmetCombo = useMemo(() => {
    const r = data.offences.find((o) => o.year === year && o.offence === 'Rider- without Helmet')?.cases || 0;
    const p = data.offences.find((o) => o.year === year && o.offence === 'Pillion Rider- without Helmet')?.cases || 0;
    return r + p;
  }, [year]);

  const formatDelta = (val, suffix = '%') => {
    if (val === null || val === undefined) return null;
    const sign = val > 0 ? '+' : '';
    return `${sign}${val.toFixed(1)}${suffix} vs ${year - 1}`;
  };

  return (
    <div className="space-y-4">
      {/* Government Command Brief Banner with Bengaluru Civic Photography */}
      <div className="relative overflow-hidden rounded-lg border border-[#243040] bg-[#141A23] text-white shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="relative z-10 flex flex-col justify-between p-5 lg:col-span-7">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-[10.5px] font-bold uppercase tracking-widest text-[#F59E0B]">
                <span>Government Traffic Control Brief</span>
                <span className="text-[#64748B]">|</span>
                <span className="text-[#CBD5E1]">Bengaluru City Jurisdiction ({year})</span>
              </div>
              <h2 className="mt-1.5 text-lg font-bold tracking-tight text-white sm:text-xl">
                Where to Intervene First to Reduce Fatalities &amp; Gridlock
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#CBD5E1] max-w-2xl">
                Consolidates {data.metadata.crashRows} station-year crash records, {data.metadata.offenceRows} offence records,
                15 years of enforcement telemetry, and {formatIN(data.metadata.congestionRows)} corridor observations into
                actionable controls.
              </p>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <div className="rounded border border-white/10 bg-white/5 px-2.5 py-2">
                <p className="text-[10px] font-bold uppercase text-[#FCA5A5]">1. Fatal Blackspots</p>
                <p className="mt-0.5 text-[11px] text-[#E2E8F0]">Audit 7 persistent Top-10 stations (N/E/S highways).</p>
              </div>
              <div className="rounded border border-white/10 bg-white/5 px-2.5 py-2">
                <p className="text-[10px] font-bold uppercase text-[#FCD34D]">2. Signal Saturation</p>
                <p className="mt-0.5 text-[11px] text-[#E2E8F0]">Deploy ATCS in Koramangala &amp; M.G. Road hubs.</p>
              </div>
              <div className="rounded border border-white/10 bg-white/5 px-2.5 py-2">
                <p className="text-[10px] font-bold uppercase text-[#93C5FD]">3. Helmet &amp; Parking</p>
                <p className="mt-0.5 text-[11px] text-[#E2E8F0]">Target {formatCompactIN(helmetCombo)} helmet &amp; curb violations.</p>
              </div>
              <div className="rounded border border-white/10 bg-white/5 px-2.5 py-2">
                <p className="text-[10px] font-bold uppercase text-[#86EFAC]">4. Officer Re-Tasking</p>
                <p className="mt-0.5 text-[11px] text-[#E2E8F0]">Use {enforcementRow.automationSharePct.toFixed(0)}% ANPR to free peak patrols.</p>
              </div>
            </div>
          </div>

          <div className="relative hidden min-h-[190px] lg:col-span-5 lg:block">
            <img
              src="/images/bengaluru-civic.jpg"
              alt="Bengaluru Vidhana Soudha and urban traffic boulevard"
              className="h-full w-full object-cover object-center opacity-85"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#141A23] via-[#141A23]/55 to-transparent" />
            <div className="absolute bottom-3 right-3 rounded bg-[#141A23]/80 px-2.5 py-1 text-[10px] font-medium text-[#CBD5E1] backdrop-blur-sm">
              Vidhana Soudha Corridor • Bengaluru
            </div>
          </div>
        </div>
      </div>

      {crashSummary.coverageChanged && (
        <CaveatBanner title="Station Coverage Note" tone="info">
          Reporting police stations expanded from {crashSummary.prevStations} in {year - 1} to {crashSummary.stations} in{' '}
          {year} (44 stations 2018–22 → 48 in 2023 → 50 in 2024 → 53 in 2025). Evaluate trends per station alongside totals.
        </CaveatBanner>
      )}

      {/* 4 KPI Cards with inline Control Hints */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          title="Total Road Crashes"
          subtitle={`${year} • ${crashSummary.stations} stations (${zone === 'All' ? 'All Zones' : zone})`}
          value={formatIN(crashSummary.total)}
          accent="steel"
          deltaText={formatDelta(crashSummary.totalDeltaPct)}
          deltaPositive={crashSummary.totalDeltaPct !== null ? crashSummary.totalDeltaPct > 0 : null}
          actionHint="Focus junction geometry fixes on top 10 stations."
        />
        <KpiCard
          title="Fatal Crashes"
          subtitle={`${year} • Distinct from people killed`}
          value={formatIN(crashSummary.fatal)}
          accent="red"
          deltaText={formatDelta(crashSummary.fatalDeltaPct)}
          deltaPositive={crashSummary.fatalDeltaPct !== null ? crashSummary.fatalDeltaPct > 0 : null}
          note="People killed is unreported in 2024–2025 station files."
          actionHint="Enforce speed calming & night lighting on highway corridors."
        />
        <KpiCard
          title="Non-Fatal Crashes"
          subtitle={`${year} • Injury & property collisions`}
          value={formatIN(crashSummary.nonFatal)}
          accent="green"
          deltaText={formatDelta(crashSummary.nonFatalDeltaPct)}
          deltaPositive={crashSummary.nonFatalDeltaPct !== null ? crashSummary.nonFatalDeltaPct > 0 : null}
          actionHint="Clear bus bays, turning conflicts & wrong-side merging."
        />
        <KpiCard
          title="Fatal Crash Share"
          subtitle={`${year} • Crash severity ratio`}
          value={`${crashSummary.fatalSharePct.toFixed(2)}%`}
          accent="amber"
          deltaText={
            crashSummary.fatalShareDeltaPp !== null
              ? `${crashSummary.fatalShareDeltaPp > 0 ? '+' : ''}${crashSummary.fatalShareDeltaPp.toFixed(2)} pp vs ${year - 1}`
              : null
          }
          deltaPositive={crashSummary.fatalShareDeltaPp !== null ? crashSummary.fatalShareDeltaPp > 0 : null}
          actionHint="Target stations >20% severity for trauma & speed audits."
        />
      </div>

      {/* Middle Row: Map + Yearly Trend */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <ChartCard
          className="lg:col-span-6"
          title={`Bengaluru Crash Hotspots (${year})`}
          subtitle="Schematic station mapping — click any station node to inspect counts"
            rightSlot={
              <div className="flex items-center gap-1.5">
                <div className="flex rounded border border-[#DFE3E8] bg-[#F6F7F9] p-0.5 text-[11px] font-semibold">
                  <button
                    type="button"
                    onClick={() => setMapMetric('total')}
                    className={`rounded px-2.5 py-0.5 transition ${
                      mapMetric === 'total' ? 'bg-[#141A23] text-white' : 'text-[#52606D]'
                    }`}
                  >
                    Total
                  </button>
                  <button
                    type="button"
                    onClick={() => setMapMetric('fatal')}
                    className={`rounded px-2.5 py-0.5 transition ${
                      mapMetric === 'fatal' ? 'bg-[#B91C1C] text-white' : 'text-[#52606D]'
                    }`}
                  >
                    Fatal
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('citymap')}
                  className="inline-flex items-center gap-1 rounded border border-[#DFE3E8] bg-[#F6F7F9] px-2 py-1 text-[11px] font-semibold text-[#141A23] hover:bg-[#E6E9EE]"
                >
                  Where/Why/How <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            }
          actionTone="red"
          actionPoint="Prioritize highway entry corridors (Yalahanka, Int. Airport, Chikkajala, K R Puram, Electronic City) for speed & pedestrian infrastructure."
        >
          <BengaluruMap
            stations={crashSummary.rows}
            metric={mapMetric}
            selectedItem={selectedStation ? { kind: 'station', name: selectedStation } : null}
            onSelectStation={setSelectedStation}
            heightClass="h-[275px]"
          />
        </ChartCard>

        <ChartCard
          className="lg:col-span-6"
          title="Yearly Road Crashes Trend (2018–2025)"
          subtitle={`${zone === 'All' ? 'Citywide totals' : `${zone} Zone`} • Hover for reporting station counts`}
          rightSlot={
            <button
              type="button"
              onClick={() => onNavigate('safety')}
              className="inline-flex items-center gap-1 rounded border border-[#DFE3E8] bg-[#F6F7F9] px-2.5 py-1 text-[11px] font-semibold text-[#141A23] hover:bg-[#E6E9EE]"
            >
              Station Drilldown <ArrowRight className="h-3 w-3" />
            </button>
          }
          actionTone="amber"
          actionPoint="Standardize reporting across all 53 stations and set a binding citywide goal to push Fatal Share below 15.0%."
        >
          <div className="h-[275px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={crashTrend} margin={{ top: 10, right: 12, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="govCrashArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2B5B84" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#2B5B84" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E6E9EE" vertical={false} />
                <XAxis dataKey="year" tick={{ fontSize: 11, fill: '#52606D' }} axisLine={false} tickLine={false} />
                <YAxis
                  yAxisId="left"
                  tick={{ fontSize: 11, fill: '#52606D' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => formatIN(v)}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  tick={{ fontSize: 11, fill: '#B91C1C' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{ borderRadius: 6, borderColor: '#DFE3E8', fontSize: 12 }}
                  formatter={(value, name) => [formatIN(value), name]}
                  labelFormatter={(lbl, payload) => {
                    const st = payload?.[0]?.payload?.stations;
                    return `Year ${lbl} (${st} reporting stations)`;
                  }}
                />
                <Area
                  yAxisId="left"
                  type="monotone"
                  dataKey="total"
                  name="Total Crashes"
                  stroke="#2B5B84"
                  strokeWidth={2.2}
                  fill="url(#govCrashArea)"
                  dot={{ r: 3, fill: '#2B5B84', strokeWidth: 1.5, stroke: '#fff' }}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="fatal"
                  name="Fatal Crashes"
                  stroke="#B91C1C"
                  strokeWidth={2.2}
                  dot={{ r: 3, fill: '#B91C1C', strokeWidth: 1.5, stroke: '#fff' }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>

      {/* Bottom Row: Top Offences, Enforcement Summary, Congestion by Area */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <ChartCard
          className="lg:col-span-5"
          title={`Top Recorded Offences (${year})`}
          subtitle="Citywide violation volume (excluding 'Others')"
          rightSlot={
            <button
              type="button"
              onClick={() => onNavigate('violations')}
              className="inline-flex items-center gap-1 rounded border border-[#DFE3E8] bg-[#F6F7F9] px-2 py-1 text-[11px] font-semibold text-[#141A23] hover:bg-[#E6E9EE]"
            >
              Details <ArrowRight className="h-3 w-3" />
            </button>
          }
          actionTone="steel"
          actionPoint="Scale automated helmet & seatbelt e-challans and enforce strict tow-away clearance on Wrong Parking arterials."
        >
          <div className="h-[230px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={topOffences}
                layout="vertical"
                margin={{ top: 0, right: 18, left: 4, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#F0F2F5" />
                <XAxis
                  type="number"
                  tick={{ fontSize: 10, fill: '#616E7C' }}
                  tickFormatter={(v) => formatCompactIN(v)}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="offence"
                  width={136}
                  tick={{ fontSize: 11, fill: '#323F4B', fontWeight: 500 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => (v.length > 22 ? `${v.slice(0, 20)}…` : v)}
                />
                <Tooltip
                  contentStyle={{ borderRadius: 6, borderColor: '#DFE3E8', fontSize: 12 }}
                  formatter={(v) => [formatIN(v), 'Cases Booked']}
                />
                <Bar dataKey="cases" radius={[0, 3, 3, 0]} barSize={16}>
                  {topOffences.map((_, idx) => (
                    <Cell key={idx} fill={idx < 2 ? '#1E293B' : idx === 2 ? '#D97706' : '#64748B'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          className="lg:col-span-3"
          title={`Enforcement Summary (${enforcementRow.year})`}
          subtitle="Police & camera output"
          rightSlot={
            <button
              type="button"
              onClick={() => onNavigate('enforcement')}
              className="rounded border border-[#DFE3E8] bg-[#F6F7F9] px-2 py-1 text-[11px] font-semibold text-[#141A23] hover:bg-[#E6E9EE]"
            >
              2011–25
            </button>
          }
          actionTone="green"
          actionPoint="Keep field officers off routine camera-covered challans; redeploy to peak congestion & DUI checks."
        >
          <div className="space-y-2.5">
            <div className="rounded border border-[#E6E9EE] bg-[#F8F9FB] p-2.5">
              <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#616E7C]">Total Cases Booked</p>
              <p className="mt-0.5 font-mono-num text-lg font-bold text-[#141A23]">
                {formatIN(enforcementRow.totalCases)}
              </p>
            </div>
            <div className="rounded border border-[#E6E9EE] bg-[#F8F9FB] p-2.5">
              <div className="flex items-center justify-between">
                <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#616E7C]">Automation Share</p>
                <span className="rounded bg-emerald-50 px-1.5 py-0.5 font-mono-num text-[11px] font-bold text-[#15803D]">
                  {enforcementRow.automationSharePct.toFixed(1)}%
                </span>
              </div>
              <p className="mt-0.5 font-mono-num text-lg font-bold text-[#141A23]">
                {formatCompactIN(enforcementRow.automationCases)}
              </p>
            </div>
            <div className="rounded border border-[#E6E9EE] bg-[#F8F9FB] p-2.5">
              <div className="flex items-center justify-between">
                <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#616E7C]">Fine Collected</p>
                <span className="font-mono-num text-[11px] font-semibold text-[#52606D]">
                  ₹{formatIN(enforcementRow.avgFinePerCase)}/case
                </span>
              </div>
              <p className="mt-0.5 font-mono-num text-lg font-bold text-[#141A23]">
                {formatRupeesCr(enforcementRow.fineCollected)}
              </p>
            </div>
          </div>
        </ChartCard>

        <ChartCard
          className="lg:col-span-4"
          title="Area Congestion Index (2022–Aug 2024)"
          subtitle="Descriptive dataset averages across 8 areas"
          rightSlot={
            <button
              type="button"
              onClick={() => onNavigate('congestion')}
              className="inline-flex items-center gap-1 rounded border border-[#DFE3E8] bg-[#F6F7F9] px-2 py-1 text-[11px] font-semibold text-[#141A23] hover:bg-[#E6E9EE]"
            >
              16 Roads <ArrowRight className="h-3 w-3" />
            </button>
          }
          actionTone="red"
          actionPoint="Prioritize Adaptive Traffic Signals (ATCS) & curb-parking bans in Koramangala (94.0) & M.G. Road (90.6)."
        >
          <div className="h-[230px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={congestion.byArea}
                layout="vertical"
                margin={{ top: 0, right: 16, left: 2, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#F0F2F5" />
                <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 10, fill: '#616E7C' }} axisLine={false} tickLine={false} />
                <YAxis
                  type="category"
                  dataKey="area"
                  width={92}
                  tick={{ fontSize: 11, fill: '#323F4B', fontWeight: 500 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{ borderRadius: 6, borderColor: '#DFE3E8', fontSize: 12 }}
                  formatter={(v, _, props) => [
                    `${v} index (${props.payload.avgSpeed} km/h, ${props.payload.atCapPct}% at cap)`,
                    'Avg Congestion',
                  ]}
                />
                <Bar dataKey="avgCongestion" radius={[0, 3, 3, 0]} barSize={15}>
                  {congestion.byArea.map((entry, idx) => (
                    <Cell
                      key={idx}
                      fill={
                        entry.avgCongestion >= 90
                          ? '#B91C1C'
                          : entry.avgCongestion >= 80
                          ? '#D97706'
                          : entry.avgCongestion >= 65
                          ? '#2B5B84'
                          : '#15803D'
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>
    </div>
  );
}
