import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Area,
  ScatterChart,
  Scatter,
  ZAxis,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts';
import data from '../data/trafficData.json';
import KpiCard from '../components/KpiCard';
import ChartCard from '../components/ChartCard';
import CaveatBanner from '../components/CaveatBanner';
import { aggregateCongestion } from '../utils/analytics';
import { formatIN, formatMonthLabel } from '../utils/formatters';

export default function CongestionView() {
  const [congYear, setCongYear] = useState('All');
  const [areaFilter, setAreaFilter] = useState('All');
  const [dayType, setDayType] = useState('All');

  const agg = useMemo(
    () => aggregateCongestion({ year: congYear, area: areaFilter, dayType }),
    [congYear, areaFilter, dayType]
  );

  const weekdayVsWeekend = useMemo(() => {
    const wd = aggregateCongestion({ year: congYear, area: areaFilter, dayType: 'Weekday' }).summary;
    const we = aggregateCongestion({ year: congYear, area: areaFilter, dayType: 'Weekend' }).summary;
    return { wd, we };
  }, [congYear, areaFilter]);

  const s = agg.summary || {
    observations: 0,
    avgCongestion: 0,
    avgSpeed: 0,
    avgTTI: 0,
    avgVolume: 0,
    atCapPct: 0,
    totalIncidents: 0,
  };

  return (
    <div className="space-y-4">
      {/* Contextual Bengaluru Corridor Header */}
      <div className="relative overflow-hidden rounded-lg border border-[#243040] bg-[#141A23] text-white shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="flex flex-col justify-center p-4 sm:p-5 lg:col-span-7">
            <p className="text-[10.5px] font-bold uppercase tracking-widest text-[#F59E0B]">
              Corridor Mobility &amp; Saturation Assessment
            </p>
            <h2 className="mt-1 text-base font-bold text-white sm:text-lg">
              16 Monitored Arterials &amp; Junctions (Jan 2022 – Aug 2024)
            </h2>
            <p className="mt-1 text-xs text-[#CBD5E1]">
              Identifies persistent ceiling-saturated corridors where Adaptive Traffic Control (ATCS), curb-parking clearance, and incident response teams yield maximum speed recovery.
            </p>
          </div>
          <div className="relative hidden min-h-[125px] lg:col-span-5 lg:block">
            <img
              src="/images/bengaluru-junction.jpg"
              alt="Bengaluru smart traffic junction with elevated corridor and overhead cameras"
              className="h-full w-full object-cover object-center opacity-85"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#141A23] via-[#141A23]/50 to-transparent" />
          </div>
        </div>
      </div>

      <CaveatBanner title="Dataset Scope &amp; Limitations" tone="warn">
        Covers <strong>Jan 1, 2022 – Aug 9, 2024</strong> (8,936 rows; 2024 is partial). No time-of-day column exists, and frequent ceiling values (<code>congestion_level = 100</code>, <code>TTI = 1.5</code>) mask extreme peak delays. Keep separate from police-station crash counts.
      </CaveatBanner>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#DFE3E8] bg-white px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#52606D]">Controls:</span>
          <select
            value={congYear}
            onChange={(e) => setCongYear(e.target.value)}
            className="rounded border border-[#CBD2D9] bg-[#F8F9FB] px-2.5 py-1 text-xs font-semibold text-[#141A23] focus:outline-none"
          >
            <option value="All">All Years (2022 – Aug 2024)</option>
            <option value="2022">2022 (Full Year)</option>
            <option value="2023">2023 (Full Year)</option>
            <option value="2024">2024 (Jan – Aug 9)</option>
          </select>

          <select
            value={areaFilter}
            onChange={(e) => setAreaFilter(e.target.value)}
            className="rounded border border-[#CBD2D9] bg-[#F8F9FB] px-2.5 py-1 text-xs font-semibold text-[#141A23] focus:outline-none"
          >
            <option value="All">All 8 Areas</option>
            {data.metadata.areas.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>

          <div className="flex rounded border border-[#DFE3E8] bg-[#F6F7F9] p-0.5 text-[11px] font-semibold">
            {['All', 'Weekday', 'Weekend'].map((dt) => (
              <button
                key={dt}
                type="button"
                onClick={() => setDayType(dt)}
                className={`rounded px-2.5 py-0.5 transition ${
                  dayType === dt ? 'bg-[#141A23] text-white' : 'text-[#52606D]'
                }`}
              >
                {dt}
              </button>
            ))}
          </div>
        </div>
        <span className="font-mono-num text-xs font-semibold text-[#52606D]">
          {formatIN(s.observations)} observations
        </span>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          title="Avg Congestion Level"
          subtitle="0–100 capped dataset index"
          value={s.avgCongestion.toFixed(2)}
          accent="red"
          deltaText={`${s.atCapPct}% at 100 cap`}
          actionHint="Track % days below 100 cap as primary relief KPI."
        />
        <KpiCard
          title="Average Speed"
          subtitle="Mean corridor speed"
          value={`${s.avgSpeed.toFixed(2)} km/h`}
          accent="green"
          deltaText={`Vol: ${formatIN(s.avgVolume)}/day`}
          actionHint="Target +4–5 km/h speed lift via junction de-bottlenecking."
        />
        <KpiCard
          title="Travel Time Index (TTI)"
          subtitle="1.0 = free flow • 1.5 = cap"
          value={`${s.avgTTI.toFixed(2)}x`}
          accent="amber"
          deltaText={
            weekdayVsWeekend.wd && weekdayVsWeekend.we
              ? `WD ${weekdayVsWeekend.wd.avgCongestion} vs WE ${weekdayVsWeekend.we.avgCongestion}`
              : null
          }
          actionHint="Run 7-day signal timing plans (weekends stay ~80.6)."
        />
        <KpiCard
          title="Incident Reports"
          subtitle="Cumulative logged incidents"
          value={formatIN(s.totalIncidents)}
          accent="steel"
          actionHint="Stage breakdown recovery cranes near top-incident corridors."
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <ChartCard
          className="lg:col-span-7"
          title="Monthly Congestion Index &amp; Avg Speed Trend"
          subtitle={`${areaFilter === 'All' ? 'All 8 areas combined' : areaFilter} • ${dayType} days`}
          actionTone="amber"
          actionPoint="Upgrade sensors to collect hourly peak-vs-off-peak telemetry; flat ~80 monthly index shows chronic all-day saturation."
        >
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={agg.monthly} margin={{ top: 8, right: 12, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="govCongGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#D97706" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#D97706" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E6E9EE" vertical={false} />
                <XAxis
                  dataKey="ym"
                  tickFormatter={formatMonthLabel}
                  tick={{ fontSize: 10, fill: '#616E7C' }}
                  axisLine={false}
                  tickLine={false}
                  minTickGap={20}
                />
                <YAxis yAxisId="left" domain={[40, 100]} tick={{ fontSize: 11, fill: '#616E7C' }} axisLine={false} tickLine={false} />
                <YAxis yAxisId="right" orientation="right" domain={[30, 50]} tick={{ fontSize: 11, fill: '#15803D' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 6, borderColor: '#DFE3E8', fontSize: 12 }} labelFormatter={formatMonthLabel} />
                <Area yAxisId="left" type="monotone" dataKey="avgCongestion" name="Avg Congestion" stroke="#D97706" strokeWidth={2} fill="url(#govCongGrad)" />
                <Line yAxisId="right" type="monotone" dataKey="avgSpeed" name="Avg Speed (km/h)" stroke="#15803D" strokeWidth={2} dot={false} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          className="lg:col-span-5"
          title="Traffic Volume vs Speed (16 Corridors)"
          subtitle="Bubble size = % of observations hitting 100 congestion cap"
          actionTone="red"
          actionPoint="Divert heavy commercial traffic & enforce lane discipline on >35k-volume corridors where speeds collapse to 36 km/h."
        >
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 10, right: 14, bottom: 10, left: -12 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E6E9EE" />
                <XAxis
                  type="number"
                  dataKey="avgVolume"
                  name="Avg Volume"
                  tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
                  tick={{ fontSize: 10, fill: '#616E7C' }}
                />
                <YAxis type="number" dataKey="avgSpeed" name="Avg Speed" unit=" km/h" domain={['auto', 'auto']} tick={{ fontSize: 10, fill: '#616E7C' }} />
                <ZAxis type="number" dataKey="atCapPct" range={[60, 380]} name="% At Cap" />
                <Tooltip
                  contentStyle={{ borderRadius: 6, borderColor: '#DFE3E8', fontSize: 12 }}
                  formatter={(v, name) => [name === 'Avg Volume' ? formatIN(v) : v, name]}
                  labelFormatter={(_, p) => {
                    const row = p?.[0]?.payload;
                    return row ? `${row.road} (${row.area})` : '';
                  }}
                />
                <Scatter data={agg.byRoad}>
                  {agg.byRoad.map((r, i) => (
                    <Cell
                      key={i}
                      fill={r.avgCongestion >= 88 ? '#B91C1C' : r.avgCongestion >= 75 ? '#D97706' : '#2B5B84'}
                      fillOpacity={0.85}
                    />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>

      {/* Table */}
      <ChartCard
        title={`Corridor & Intersection Priority Table (${agg.byRoad.length} Roads)`}
        subtitle="Sorted by dataset average congestion index; includes ceiling-cap frequency"
        actionTone="red"
        actionPoint="Deploy ATCS & zero-tolerance curb parking bans first at Sony World Jct (77% capped), Sarjapur Rd (74%) & M.G. Road circles."
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F4F5F7] text-[10.5px] font-bold uppercase tracking-wider text-[#52606D]">
              <tr>
                <th className="px-3 py-2">#</th>
                <th className="px-3 py-2">Road / Intersection</th>
                <th className="px-3 py-2">Area</th>
                <th className="px-3 py-2 text-right">Obs.</th>
                <th className="px-3 py-2 text-right">Avg Congestion</th>
                <th className="px-3 py-2 text-right">% at 100 Cap</th>
                <th className="px-3 py-2 text-right">Avg Speed</th>
                <th className="px-3 py-2 text-right">Avg TTI</th>
                <th className="px-3 py-2 text-right">Avg Volume</th>
                <th className="px-3 py-2 text-right">Incidents</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF0F3] font-mono-num">
              {agg.byRoad.map((r, idx) => (
                <tr key={`${r.area}-${r.road}`} className="hover:bg-[#F8FAFC]">
                  <td className="px-3 py-2 text-[#7B8794]">{idx + 1}</td>
                  <td className="px-3 py-2 font-sans font-semibold text-[#141A23]">{r.road}</td>
                  <td className="px-3 py-2 font-sans text-[#52606D]">{r.area}</td>
                  <td className="px-3 py-2 text-right text-[#7B8794]">{formatIN(r.observations)}</td>
                  <td className="px-3 py-2 text-right font-bold text-[#141A23]">{r.avgCongestion.toFixed(2)}</td>
                  <td className="px-3 py-2 text-right">
                    <span
                      className={`rounded px-1.5 py-0.5 text-[11px] font-semibold ${
                        r.atCapPct >= 55
                          ? 'bg-red-50 text-[#B91C1C]'
                          : r.atCapPct >= 25
                          ? 'bg-amber-50 text-[#B45309]'
                          : 'bg-emerald-50 text-[#15803D]'
                      }`}
                    >
                      {r.atCapPct.toFixed(1)}%
                    </span>
                  </td>
                  <td className="px-3 py-2 text-right text-[#323F4B]">{r.avgSpeed.toFixed(2)} km/h</td>
                  <td className="px-3 py-2 text-right text-[#323F4B]">{r.avgTTI.toFixed(2)}</td>
                  <td className="px-3 py-2 text-right text-[#323F4B]">{formatIN(r.avgVolume)}</td>
                  <td className="px-3 py-2 text-right font-semibold text-[#2B5B84]">{formatIN(r.totalIncidents)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ChartCard>
    </div>
  );
}
