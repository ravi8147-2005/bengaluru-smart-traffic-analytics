import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Area,
  BarChart,
  Bar,
  ScatterChart,
  Scatter,
  ZAxis,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Cell,
} from 'recharts';
import { RotateCcw } from 'lucide-react';
import data from '../data/trafficData.json';
import KpiCard from '../components/KpiCard';
import ChartCard from '../components/ChartCard';
import CaveatBanner from '../components/CaveatBanner';
import { aggregateCongestion } from '../utils/analytics';
import { formatIN, formatMonthLabel } from '../utils/formatters';

export default function CongestionView({ initialArea = 'All' }) {
  const [congYear, setCongYear] = useState('All');
  const [areaFilter, setAreaFilter] = useState(initialArea);
  const [dayType, setDayType] = useState('All');

  React.useEffect(() => {
    if (initialArea) setAreaFilter(initialArea);
  }, [initialArea]);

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
    atCapCount: 0,
    atCapPct: 0,
    ttiAtCapCount: 0,
    ttiAtCapPct: 0,
    totalIncidents: 0,
  };

  const isFiltered = congYear !== 'All' || areaFilter !== 'All' || dayType !== 'All';

  const resetSlice = () => {
    setCongYear('All');
    setAreaFilter('All');
    setDayType('All');
  };

  return (
    <div className="space-y-5">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-xl border border-[#243040] bg-[#141A23] text-white shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="flex flex-col justify-center p-5 lg:col-span-7">
            <p className="text-[11px] font-bold uppercase tracking-widest text-[#F59E0B]">
              Historical Congestion Dataset • January 2022 – August 9, 2024
            </p>
            <h2 className="mt-1 text-base font-bold text-white sm:text-lg">
              16 Monitored Arterials &amp; 8 Areas (8,936 Observations — Not Real-Time Traffic)
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#CBD5E1]">
              Descriptive historical comparison across corridors, speeds, and Travel Time Index (TTI). Notice high shares of ceiling-capped readings (congestion = 100 and TTI = 1.5) and partial 2024 coverage.
            </p>
          </div>
          <div className="relative hidden min-h-[135px] lg:col-span-5 lg:block">
            <img
              src="/images/bengaluru-junction.jpg"
              alt="Bengaluru smart traffic junction with elevated corridor and overhead cameras"
              loading="lazy"
              className="h-full w-full object-cover object-center opacity-85"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#141A23] via-[#141A23]/50 to-transparent" />
          </div>
        </div>
      </div>

      <CaveatBanner title="Important Dataset Limitations (Not Real-Time Traffic)" tone="warn">
        This dataset covers <strong>January 1, 2022 – August 9, 2024</strong> only (2024 is partial; global 2025 filter does not apply). No time-of-day column exists (do not infer morning/evening peak hours), traffic volume units/provenance are unverified, <code>incident_reports</code> is not equivalent to police crash records, and{' '}
        <strong>{formatIN(data.congestionSummary.atCapCount)} / 8,936 ({data.congestionSummary.atCapPct}%)</strong> rows hit <code>congestion_level = 100</code> while{' '}
        <strong>{formatIN(data.congestionSummary.ttiAtCapCount)} ({data.congestionSummary.ttiAtCapPct}%)</strong> hit <code>travel_time_index = 1.5</code>.
      </CaveatBanner>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DFE3E8] bg-white px-4 py-3 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#475569]">
            Historical Slice:
          </span>
          <select
            aria-label="Filter congestion year"
            value={congYear}
            onChange={(e) => setCongYear(e.target.value)}
            className="rounded-lg border border-[#CBD2D9] bg-[#F8F9FB] px-2.5 py-1 text-xs font-semibold text-[#141A23] focus:outline-none"
          >
            <option value="All">All Years (Jan 2022 – Aug 9, 2024)</option>
            <option value="2022">2022 (Full Year)</option>
            <option value="2023">2023 (Full Year)</option>
            <option value="2024">2024 (Jan – Aug 9 Partial)</option>
          </select>

          <select
            aria-label="Filter congestion area"
            value={areaFilter}
            onChange={(e) => setAreaFilter(e.target.value)}
            className="rounded-lg border border-[#CBD2D9] bg-[#F8F9FB] px-2.5 py-1 text-xs font-semibold text-[#141A23] focus:outline-none"
          >
            <option value="All">All 8 Areas</option>
            {data.metadata.areas.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>

          <div className="flex rounded-lg border border-[#DFE3E8] bg-[#F6F7F9] p-0.5 text-[11px] font-semibold">
            {['All', 'Weekday', 'Weekend'].map((dt) => (
              <button
                key={dt}
                type="button"
                onClick={() => setDayType(dt)}
                className={`rounded-md px-2.5 py-0.5 transition ${
                  dayType === dt ? 'bg-[#141A23] text-white' : 'text-[#475569]'
                }`}
              >
                {dt}
              </button>
            ))}
          </div>

          {isFiltered && (
            <button
              type="button"
              onClick={resetSlice}
              className="inline-flex items-center gap-1 rounded-lg border border-[#CBD2D9] bg-[#F8F9FB] px-2.5 py-1 text-xs font-semibold text-[#334155] hover:bg-[#EEF0F3]"
            >
              <RotateCcw className="h-3 w-3" /> Reset
            </button>
          )}
        </div>
        <span className="font-mono-num text-xs font-semibold text-[#475569]">
          {formatIN(s.observations)} observations
        </span>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          title="Avg Congestion Level"
          subtitle="0–100 potentially capped index"
          value={s.avgCongestion.toFixed(2)}
          accent="red"
          deltaText={`${s.atCapPct}% (${formatIN(s.atCapCount)}) at 100 cap`}
          actionHint="Track % of days below the 100 cap alongside mean index."
        />
        <KpiCard
          title="Average Speed"
          subtitle="Mean corridor speed (dataset)"
          value={`${s.avgSpeed.toFixed(2)} km/h`}
          accent="green"
          deltaText={`Volume metric: ${formatIN(s.avgVolume)}`}
          note="Traffic volume observation interval and units are unverified in the source dataset."
          actionHint="Target junction bottleneck relief on lowest-speed links."
        />
        <KpiCard
          title="Travel Time Index (TTI)"
          subtitle="1.0 = baseline • 1.5 = ceiling cap"
          value={`${s.avgTTI.toFixed(2)}x`}
          accent="amber"
          deltaText={`${s.ttiAtCapPct}% (${formatIN(s.ttiAtCapCount)}) at 1.5 cap`}
          actionHint="Add uncapped hourly telemetry to measure true peak TTI."
        />
        <KpiCard
          title="Logged Incidents &amp; Day Split"
          subtitle={
            weekdayVsWeekend.wd && weekdayVsWeekend.we
              ? `Weekday ${weekdayVsWeekend.wd.avgCongestion} vs Weekend ${weekdayVsWeekend.we.avgCongestion}`
              : 'Cumulative logged incidents'
          }
          value={formatIN(s.totalIncidents)}
          accent="steel"
          actionHint="Maintain 7-day signal plans (weekends mirror weekday averages)."
        />
      </div>

      {/* Large-Screen Balanced Charts: Area Bar + Monthly Trend + Volume vs Speed */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <ChartCard
          className="xl:col-span-4"
          title="Area-Wise Congestion Ranking"
          subtitle="Descriptive historical average across 8 Bengaluru areas"
          actionTone="red"
          actionPoint="Prioritize Koramangala (93.99) & M.G. Road (90.58) for signal & curb-parking audits."
        >
          <div className="h-[275px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={agg.byArea} layout="vertical" margin={{ top: 0, right: 16, left: 2, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#F0F2F5" />
                <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 12, fill: '#334155' }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="area" width={106} tick={{ fontSize: 12, fill: '#1E293B', fontWeight: 500 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ borderRadius: 8, borderColor: '#DFE3E8', fontSize: 13, padding: '8px 12px' }}
                  formatter={(v, _, p) => [
                    `${v} index (${p.payload.avgSpeed} km/h, ${p.payload.atCapPct}% at cap)`,
                    'Avg Congestion',
                  ]}
                />
                <Bar dataKey="avgCongestion" radius={[0, 4, 4, 0]} barSize={18}>
                  {agg.byArea.map((entry, idx) => (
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

        <ChartCard
          className="xl:col-span-4"
          title="Monthly Congestion &amp; Speed Trend"
          subtitle="Jan 2022 – Aug 2024 (2024 ends Aug 9)"
          actionTone="amber"
          actionPoint="Deploy hourly traffic counters to uncover intra-day peaks hidden by flat ~80 monthly averages."
        >
          <div className="h-[275px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={agg.monthly} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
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
                  tick={{ fontSize: 10.5, fill: '#475569' }}
                  axisLine={false}
                  tickLine={false}
                  minTickGap={22}
                />
                <YAxis yAxisId="left" domain={[40, 100]} tick={{ fontSize: 11, fill: '#475569' }} axisLine={false} tickLine={false} />
                <YAxis yAxisId="right" orientation="right" domain={[30, 50]} tick={{ fontSize: 11, fill: '#15803D' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 8, borderColor: '#DFE3E8', fontSize: 12 }} labelFormatter={formatMonthLabel} />
                <Legend wrapperStyle={{ fontSize: 11.5 }} />
                <Area yAxisId="left" type="monotone" dataKey="avgCongestion" name="Avg Congestion" stroke="#D97706" strokeWidth={2} fill="url(#govCongGrad)" />
                <Line yAxisId="right" type="monotone" dataKey="avgSpeed" name="Avg Speed (km/h)" stroke="#15803D" strokeWidth={2} dot={false} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          className="xl:col-span-4"
          title="Congestion vs Speed (16 Corridors)"
          subtitle="Bubble size = % observations capped at 100"
          actionTone="red"
          actionPoint="Investigate curbside friction & signal cycle delays on high-congestion, sub-38 km/h links."
        >
          <div className="h-[275px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 10, right: 14, bottom: 16, left: -12 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E6E9EE" />
                <XAxis
                  type="number"
                  dataKey="avgCongestion"
                  name="Avg Congestion"
                  domain={[45, 100]}
                  tick={{ fontSize: 11, fill: '#475569' }}
                  label={{ value: 'Avg Congestion Index', position: 'insideBottom', offset: -10, fontSize: 11, fill: '#475569' }}
                />
                <YAxis type="number" dataKey="avgSpeed" name="Avg Speed" unit=" km/h" domain={['auto', 'auto']} tick={{ fontSize: 11, fill: '#475569' }} />
                <ZAxis type="number" dataKey="atCapPct" range={[60, 340]} name="% At Cap" />
                <Tooltip
                  contentStyle={{ borderRadius: 8, borderColor: '#DFE3E8', fontSize: 12 }}
                  formatter={(v, name) => [name === '% At Cap' ? `${v}%` : v, name]}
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

      {/* Road-Wise Corridor Comparison Table */}
      <ChartCard
        title={`Corridor & Intersection Comparison Table (${agg.byRoad.length} Roads)`}
        subtitle="Includes % at 100 congestion cap & % at 1.5 TTI cap to expose measurement ceiling effects"
        actionTone="red"
        actionPoint="Replace capped composite indices with uncapped corridor travel-time sensors before evaluating ATCS rollouts."
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13px]">
            <thead className="bg-[#F4F5F7] text-[11px] font-bold uppercase tracking-wider text-[#334155]">
              <tr>
                <th className="px-3 py-2">#</th>
                <th className="px-3 py-2">Road / Intersection</th>
                <th className="px-3 py-2">Area</th>
                <th className="px-3 py-2 text-right">Obs.</th>
                <th className="px-3 py-2 text-right">Avg Congestion</th>
                <th className="px-3 py-2 text-right">% at 100 Cap</th>
                <th className="px-3 py-2 text-right">Avg Speed</th>
                <th className="px-3 py-2 text-right">Avg TTI</th>
                <th className="px-3 py-2 text-right">% at 1.5 TTI</th>
                <th className="px-3 py-2 text-right">Avg Volume</th>
                <th className="px-3 py-2 text-right">Incidents</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF0F3] font-mono-num">
              {agg.byRoad.map((r, idx) => (
                <tr key={`${r.area}-${r.road}`} className="hover:bg-[#F8FAFC]">
                  <td className="px-3 py-2 text-[#64748B]">{idx + 1}</td>
                  <td className="px-3 py-2 font-sans font-semibold text-[#141A23]">{r.road}</td>
                  <td className="px-3 py-2 font-sans text-[#475569]">{r.area}</td>
                  <td className="px-3 py-2 text-right text-[#64748B]">{formatIN(r.observations)}</td>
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
                  <td className="px-3 py-2 text-right text-[#334155]">{r.avgSpeed.toFixed(2)} km/h</td>
                  <td className="px-3 py-2 text-right text-[#334155]">{r.avgTTI.toFixed(2)}</td>
                  <td className="px-3 py-2 text-right text-[#475569]">{r.ttiAtCapPct.toFixed(1)}%</td>
                  <td className="px-3 py-2 text-right text-[#334155]">{formatIN(r.avgVolume)}</td>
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
