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
  Legend,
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

  const congestion = useMemo(
    () => aggregateCongestion({ year: 'All', area: 'All', dayType: 'All' }),
    []
  );

  const helmetCombo = useMemo(() => {
    const r =
      data.offences.find((o) => o.year === year && o.offence === 'Rider- without Helmet')?.cases || 0;
    const p =
      data.offences.find((o) => o.year === year && o.offence === 'Pillion Rider- without Helmet')
        ?.cases || 0;
    return r + p;
  }, [year]);

  const formatDelta = (val, suffix = '%') => {
    if (val === null || val === undefined) return null;
    const sign = val > 0 ? '+' : '';
    return `${sign}${val.toFixed(1)}${suffix} vs ${year - 1}`;
  };

  return (
    <div className="space-y-5">
      {/* Hero Summary Banner */}
      <div className="relative overflow-hidden rounded-xl border border-[#243040] bg-[#141A23] text-white shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="relative z-10 flex flex-col justify-between p-5 sm:p-6 lg:col-span-7">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-[#F59E0B]">
                <span>Independent Traffic Analytics Prototype</span>
                <span className="text-[#64748B]">|</span>
                <span className="text-[#CBD5E1]">Bengaluru • Selected Crash Year: {year}</span>
              </div>
              <h2 className="mt-1.5 text-lg font-bold tracking-tight text-white sm:text-xl">
                Bengaluru Road Safety, Enforcement &amp; Historical Congestion Overview
              </h2>
              <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-[#CBD5E1]">
                Reporting periods: <strong>Crashes &amp; Violations</strong> (2018–2025) •{' '}
                <strong>Enforcement</strong> (2011–2025) • <strong>Congestion</strong> (historical Jan 2022–Aug 9, 2024; 8,936 rows).
              </p>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
              <div className="rounded-lg border border-white/10 bg-white/5 px-3 py-2.5">
                <p className="text-[10.5px] font-bold uppercase text-[#FCA5A5]">1. Fatal Blackspots</p>
                <p className="mt-0.5 text-[11.5px] text-[#E2E8F0]">
                  Audit 7 persistent Top-10 fatal stations (2023–25).
                </p>
              </div>
              <div className="rounded-lg border border-white/10 bg-white/5 px-3 py-2.5">
                <p className="text-[10.5px] font-bold uppercase text-[#FCD34D]">2. Saturated Corridors</p>
                <p className="mt-0.5 text-[11.5px] text-[#E2E8F0]">
                  Koramangala &amp; M.G. Road lead historical congestion index.
                </p>
              </div>
              <div className="rounded-lg border border-white/10 bg-white/5 px-3 py-2.5">
                <p className="text-[10.5px] font-bold uppercase text-[#93C5FD]">3. Helmet Compliance</p>
                <p className="mt-0.5 text-[11.5px] text-[#E2E8F0]">
                  {formatCompactIN(helmetCombo)} rider + pillion helmet cases in {year}.
                </p>
              </div>
              <div className="rounded-lg border border-white/10 bg-white/5 px-3 py-2.5">
                <p className="text-[10.5px] font-bold uppercase text-[#86EFAC]">4. Camera Automation</p>
                <p className="mt-0.5 text-[11.5px] text-[#E2E8F0]">
                  {enforcementRow.automationSharePct.toFixed(1)}% of {enforcementRow.year} bookings automated.
                </p>
              </div>
            </div>
          </div>

          <div className="relative hidden min-h-[205px] lg:col-span-5 lg:block">
            <img
              src="/images/bengaluru-civic.jpg"
              alt="Bengaluru Vidhana Soudha and city boulevard"
              loading="lazy"
              className="h-full w-full object-cover object-center opacity-85"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#141A23] via-[#141A23]/55 to-transparent" />
            <div className="absolute bottom-3 right-3 rounded bg-[#141A23]/85 px-2.5 py-1 text-[10.5px] font-medium text-[#CBD5E1] backdrop-blur-sm">
              Vidhana Soudha Corridor • Bengaluru
            </div>
          </div>
        </div>
      </div>

      {crashSummary.coverageChanged && (
        <CaveatBanner title="Station Coverage Drift" tone="info">
          Reporting police stations changed from {crashSummary.prevStations} in {year - 1} to{' '}
          {crashSummary.stations} in {year} (44 stations in 2018–2022 → 48 in 2023 → 50 in 2024 → 53 in 2025).
          Compare year-over-year totals alongside station coverage changes.
        </CaveatBanner>
      )}

      {/* 4 Consistent KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          title="Total Road Crashes"
          subtitle={`${year} • ${crashSummary.stations} stations (${zone === 'All' ? 'All Zones' : zone})`}
          value={formatIN(crashSummary.total)}
          accent="steel"
          deltaText={formatDelta(crashSummary.totalDeltaPct)}
          deltaPositive={crashSummary.totalDeltaPct !== null ? crashSummary.totalDeltaPct > 0 : null}
          actionHint="Prioritize site-level engineering audits at top recurring stations."
        />
        <KpiCard
          title="Fatal Crashes"
          subtitle={`${year} • Incident count (distinct from deaths)`}
          value={formatIN(crashSummary.fatal)}
          accent="red"
          deltaText={formatDelta(crashSummary.fatalDeltaPct)}
          deltaPositive={crashSummary.fatalDeltaPct !== null ? crashSummary.fatalDeltaPct > 0 : null}
          note="Measures fatal crash incidents; people_killed is unreported in 2024–2025 station files."
          actionHint="Evaluate speed calming & lighting on high-severity corridors."
        />
        <KpiCard
          title="Non-Fatal Crashes"
          subtitle={`${year} • Non-fatal collision incidents`}
          value={formatIN(crashSummary.nonFatal)}
          accent="green"
          deltaText={formatDelta(crashSummary.nonFatalDeltaPct)}
          deltaPositive={crashSummary.nonFatalDeltaPct !== null ? crashSummary.nonFatalDeltaPct > 0 : null}
          actionHint="Address turning conflicts, bus-bay bottlenecks & lane discipline."
        />
        <KpiCard
          title="Fatal Crash Share"
          subtitle={`${year} • Fatal / Total crashes`}
          value={`${crashSummary.fatalSharePct.toFixed(2)}%`}
          accent="amber"
          deltaText={
            crashSummary.fatalShareDeltaPp !== null
              ? `${crashSummary.fatalShareDeltaPp > 0 ? '+' : ''}${crashSummary.fatalShareDeltaPp.toFixed(2)} pp vs ${year - 1}`
              : null
          }
          deltaPositive={crashSummary.fatalShareDeltaPp !== null ? crashSummary.fatalShareDeltaPp > 0 : null}
          actionHint="Investigate stations with >20% fatal share for speed risks."
        />
      </div>

      {/* Middle Row: Map + Yearly Trend */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <ChartCard
          className="lg:col-span-6"
          title={`Station Crash Reference Map (${year})`}
          subtitle="Approximate police-station reference coordinates (not exact crash spots)"
          rightSlot={
            <div className="flex flex-wrap items-center gap-1.5">
              <div className="flex rounded border border-[#DFE3E8] bg-[#F6F7F9] p-0.5 text-[11px] font-semibold">
                <button
                  type="button"
                  onClick={() => setMapMetric('total')}
                  className={`rounded px-2.5 py-0.5 transition ${
                    mapMetric === 'total' ? 'bg-[#141A23] text-white' : 'text-[#475569]'
                  }`}
                >
                  Total
                </button>
                <button
                  type="button"
                  onClick={() => setMapMetric('fatal')}
                  className={`rounded px-2.5 py-0.5 transition ${
                    mapMetric === 'fatal' ? 'bg-[#B91C1C] text-white' : 'text-[#475569]'
                  }`}
                >
                  Fatal
                </button>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('citymap')}
                className="inline-flex items-center gap-1 rounded border border-[#DFE3E8] bg-[#F6F7F9] px-2.5 py-1 text-[11px] font-semibold text-[#141A23] hover:bg-[#E6E9EE]"
              >
                Full Map <ArrowRight className="h-3 w-3" />
              </button>
            </div>
          }
          actionTone="red"
          actionPoint="Geocode exact FIR crash locations inside high-count outer-corridor jurisdictions before capital interventions."
        >
          <BengaluruMap
            stations={crashSummary.rows}
            metric={mapMetric}
            selectedItem={selectedStation ? { kind: 'station', name: selectedStation } : null}
            onSelectStation={setSelectedStation}
            onResetSelection={() => setSelectedStation(null)}
            heightClass="h-[300px]"
          />
        </ChartCard>

        <ChartCard
          className="lg:col-span-6"
          title="Annual Road Crashes Trend (2018–2025)"
          subtitle={`${zone === 'All' ? 'All reporting stations' : `${zone} Zone`} • Dual-axis: Total (left) vs Fatal (right)`}
          rightSlot={
            <button
              type="button"
              onClick={() => onNavigate('safety')}
              className="inline-flex items-center gap-1 rounded border border-[#DFE3E8] bg-[#F6F7F9] px-2.5 py-1 text-[11px] font-semibold text-[#141A23] hover:bg-[#E6E9EE]"
            >
              Road Safety <ArrowRight className="h-3 w-3" />
            </button>
          }
          actionTone="amber"
          actionPoint="Track fatal crash share alongside station coverage changes (44 → 53 stations) rather than raw totals alone."
        >
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={crashTrend} margin={{ top: 10, right: 14, left: -4, bottom: 0 }}>
                <defs>
                  <linearGradient id="govCrashArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2B5B84" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#2B5B84" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E6E9EE" vertical={false} />
                <XAxis dataKey="year" tick={{ fontSize: 12, fill: '#475569' }} axisLine={false} tickLine={false} />
                <YAxis
                  yAxisId="left"
                  tick={{ fontSize: 12, fill: '#475569' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => formatIN(v)}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  tick={{ fontSize: 12, fill: '#B91C1C' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{ borderRadius: 8, borderColor: '#DFE3E8', fontSize: 13, padding: '8px 12px' }}
                  formatter={(value, name) => [formatIN(value), name]}
                  labelFormatter={(lbl, payload) => {
                    const st = payload?.[0]?.payload?.stations;
                    return `Year ${lbl} (${st} reporting stations)`;
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Area
                  yAxisId="left"
                  type="monotone"
                  dataKey="total"
                  name="Total Crashes"
                  stroke="#2B5B84"
                  strokeWidth={2.5}
                  fill="url(#govCrashArea)"
                  dot={{ r: 3.5, fill: '#2B5B84', strokeWidth: 1.5, stroke: '#fff' }}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="fatal"
                  name="Fatal Crashes"
                  stroke="#B91C1C"
                  strokeWidth={2.5}
                  dot={{ r: 3.5, fill: '#B91C1C', strokeWidth: 1.5, stroke: '#fff' }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>

      {/* Bottom Row: Top Offences, Enforcement Summary, Historical Congestion */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <ChartCard
          className="lg:col-span-5"
          title={`Top Recorded Offences (${year})`}
          subtitle="Citywide enforcement bookings (excluding 'Others'); independent of zone filter"
          rightSlot={
            <button
              type="button"
              onClick={() => onNavigate('violations')}
              className="inline-flex items-center gap-1 rounded border border-[#DFE3E8] bg-[#F6F7F9] px-2.5 py-1 text-[11px] font-semibold text-[#141A23] hover:bg-[#E6E9EE]"
            >
              Violations <ArrowRight className="h-3 w-3" />
            </button>
          }
          actionTone="steel"
          actionPoint="Target automated e-challans at helmet compliance and curb-blocking wrong parking while pairing with roadside observation."
        >
          <div className="h-[245px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={topOffences}
                layout="vertical"
                margin={{ top: 0, right: 20, left: 4, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#F0F2F5" />
                <XAxis
                  type="number"
                  tick={{ fontSize: 12, fill: '#334155' }}
                  tickFormatter={(v) => formatCompactIN(v)}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="offence"
                  width={165}
                  tick={{ fontSize: 12, fill: '#1E293B', fontWeight: 500 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => (v.length > 24 ? `${v.slice(0, 22)}…` : v)}
                />
                <Tooltip
                  contentStyle={{ borderRadius: 8, borderColor: '#DFE3E8', fontSize: 13, padding: '8px 12px' }}
                  formatter={(v) => [formatIN(v), 'Recorded Cases']}
                />
                <Bar dataKey="cases" radius={[0, 4, 4, 0]} barSize={18}>
                  {topOffences.map((_, idx) => (
                    <Cell key={idx} fill={idx < 2 ? '#1E293B' : idx === 2 ? '#D97706' : '#2B5B84'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          className="lg:col-span-3"
          title={`Enforcement (${enforcementRow.year})`}
          subtitle="Citywide 2011–2025 ledger"
          rightSlot={
            <button
              type="button"
              onClick={() => onNavigate('enforcement')}
              className="rounded border border-[#DFE3E8] bg-[#F6F7F9] px-2.5 py-1 text-[11px] font-semibold text-[#141A23] hover:bg-[#E6E9EE]"
            >
              2011–25
            </button>
          }
          actionTone="green"
          actionPoint="Use camera automation to free officer capacity for peak-hour junction clearing & night DUI checks."
        >
          <div className="space-y-2.5">
            <div className="rounded-lg border border-[#E6E9EE] bg-[#F8F9FB] p-3">
              <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#475569]">Total Cases Booked</p>
              <p className="mt-0.5 font-mono-num text-lg font-bold text-[#141A23]">
                {formatIN(enforcementRow.totalCases)}
              </p>
              <p className="text-[11px] text-[#64748B]">{formatCompactIN(enforcementRow.totalCases)} cases</p>
            </div>
            <div className="rounded-lg border border-[#E6E9EE] bg-[#F8F9FB] p-3">
              <div className="flex items-center justify-between">
                <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#475569]">Automation Share</p>
                <span className="rounded bg-emerald-50 px-1.5 py-0.5 font-mono-num text-[11px] font-bold text-[#15803D]">
                  {enforcementRow.automationSharePct.toFixed(1)}%
                </span>
              </div>
              <p className="mt-0.5 font-mono-num text-lg font-bold text-[#141A23]">
                {formatCompactIN(enforcementRow.automationCases)}
              </p>
            </div>
            <div className="rounded-lg border border-[#E6E9EE] bg-[#F8F9FB] p-3">
              <div className="flex items-center justify-between">
                <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#475569]">Fine Collected</p>
                <span className="font-mono-num text-[11px] font-semibold text-[#475569]">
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
          title="Area Congestion Index (Historical 2022–Aug 2024)"
          subtitle="8,936 historical observations • Not live traffic"
          rightSlot={
            <button
              type="button"
              onClick={() => onNavigate('congestion')}
              className="inline-flex items-center gap-1 rounded border border-[#DFE3E8] bg-[#F6F7F9] px-2.5 py-1 text-[11px] font-semibold text-[#141A23] hover:bg-[#E6E9EE]"
            >
              16 Roads <ArrowRight className="h-3 w-3" />
            </button>
          }
          actionTone="red"
          actionPoint="Prioritize adaptive signal timing & curb clearance in Koramangala (93.99) and M.G. Road (90.58)."
        >
          <div className="h-[245px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={congestion.byArea}
                layout="vertical"
                margin={{ top: 0, right: 18, left: 2, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#F0F2F5" />
                <XAxis
                  type="number"
                  domain={[0, 100]}
                  tick={{ fontSize: 12, fill: '#334155' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="area"
                  width={106}
                  tick={{ fontSize: 12, fill: '#1E293B', fontWeight: 500 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{ borderRadius: 8, borderColor: '#DFE3E8', fontSize: 13, padding: '8px 12px' }}
                  formatter={(v, _, props) => [
                    `${v} index (${props.payload.avgSpeed} km/h, ${props.payload.atCapPct}% at cap)`,
                    'Historical Avg',
                  ]}
                />
                <Bar dataKey="avgCongestion" radius={[0, 4, 4, 0]} barSize={17}>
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
