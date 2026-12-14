import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Cell,
} from 'recharts';
import data from '../data/trafficData.json';
import KpiCard from '../components/KpiCard';
import ChartCard from '../components/ChartCard';
import CaveatBanner from '../components/CaveatBanner';
import { formatCompactIN, formatIN } from '../utils/formatters';

const GROUP_COLORS = {
  'Helmet & Safety Gear': '#1E293B',
  'Parking & Obstruction': '#D97706',
  'Signals, Lane & Entry': '#2B5B84',
  'Speed, Reckless & DUI': '#B91C1C',
  'Vehicle, Docs & Compliance': '#64748B',
};

export default function ViolationsView({ year }) {
  const [groupFilter, setGroupFilter] = useState('All');

  const groups = useMemo(
    () => ['All', ...Array.from(new Set(data.offences.map((o) => o.group)))],
    []
  );

  const yearTotalRow = useMemo(
    () => data.offenceTotals.find((t) => t.year === year) || data.offenceTotals[data.offenceTotals.length - 1],
    [year]
  );

  const top10 = useMemo(() => {
    return data.offences
      .filter((o) => o.year === year && (groupFilter === 'All' || o.group === groupFilter))
      .filter((o) => o.cases !== null)
      .sort((a, b) => b.cases - a.cases)
      .slice(0, 10);
  }, [year, groupFilter]);

  const groupShareData = useMemo(() => {
    const map = new Map();
    data.offences
      .filter((o) => o.year === year && o.cases !== null)
      .forEach((o) => map.set(o.group, (map.get(o.group) || 0) + o.cases));
    return Array.from(map.entries())
      .map(([group, cases]) => ({
        group,
        cases,
        sharePct: yearTotalRow.recordedCases
          ? Number(((100 * cases) / yearTotalRow.recordedCases).toFixed(1))
          : 0,
      }))
      .sort((a, b) => b.cases - a.cases);
  }, [year, yearTotalRow]);

  const groupTrends = useMemo(() => {
    const years = [2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025];
    return years.map((y) => {
      const row = { year: y };
      data.offences
        .filter((o) => o.year === y && o.cases !== null)
        .forEach((o) => {
          row[o.group] = (row[o.group] || 0) + o.cases;
        });
      return row;
    });
  }, []);

  const helmetCombo = useMemo(() => {
    const r = data.offences.find((o) => o.year === year && o.offence === 'Rider- without Helmet')?.cases || 0;
    const p = data.offences.find((o) => o.year === year && o.offence === 'Pillion Rider- without Helmet')?.cases || 0;
    return r + p;
  }, [year]);

  const helmetPct = yearTotalRow.recordedCases
    ? ((100 * helmetCombo) / yearTotalRow.recordedCases).toFixed(1)
    : '0.0';

  return (
    <div className="space-y-4">
      <CaveatBanner title="Enforcement vs True Behavior" tone="warn">
        Violation counts measure <strong>recorded police/camera cases</strong>, not unbiased real-world violation prevalence. Missing category cells remain NULL rather than zero.
      </CaveatBanner>

      {/* KPIs */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          title="Recorded Offence Cases"
          subtitle={`${year} • Official annual total`}
          value={formatCompactIN(yearTotalRow.recordedCases)}
          accent="steel"
          note={`Exact: ${formatIN(yearTotalRow.recordedCases)}`}
          actionHint="Pair camera counts with roadside compliance sampling."
        />
        <KpiCard
          title="Helmet Cases (Rider + Pillion)"
          subtitle={`${year} • Dominant safety violation`}
          value={formatCompactIN(helmetCombo)}
          accent="slate"
          deltaText={`${helmetPct}% of total`}
          actionHint="Keep automated AI camera enforcement on 2-wheeler riders."
        />
        <KpiCard
          title="Top Single Offence"
          subtitle={`${year} • Highest volume`}
          value={top10[0] ? formatCompactIN(top10[0].cases) : '—'}
          accent="amber"
          deltaText={top10[0]?.offence || ''}
          actionHint="Focus awareness + instant e-challan SMS nudges."
        />
        <KpiCard
          title="Category Audit Match"
          subtitle={`${year} • Summed vs reported total`}
          value={yearTotalRow.difference === 0 ? 'Exact Match' : formatIN(yearTotalRow.difference)}
          accent="green"
          deltaText={`${yearTotalRow.missingCategories} NULL categories`}
          actionHint="Standardize digital category logging for zero missing rows."
        />
      </div>

      {/* Top 10 + Group Share */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <ChartCard
          className="lg:col-span-7"
          title={`Top Recorded Traffic Offences (${year})`}
          subtitle="Filter by behavioural group to isolate targeted compliance levers"
          rightSlot={
            <select
              value={groupFilter}
              onChange={(e) => setGroupFilter(e.target.value)}
              className="rounded border border-[#CBD2D9] bg-[#F8F9FB] px-2.5 py-1 text-xs font-semibold text-[#323F4B] focus:outline-none"
            >
              {groups.map((g) => (
                <option key={g} value={g}>
                  {g === 'All' ? 'All Offence Groups' : g}
                </option>
              ))}
            </select>
          }
          actionTone="steel"
          actionPoint="Prioritize dedicated tow-away enforcement on Wrong Parking arterials and signal-jump ANPR at major intersections."
        >
          <div className="h-[295px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={top10} layout="vertical" margin={{ top: 0, right: 20, left: 6, bottom: 0 }}>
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
                  width={162}
                  tick={{ fontSize: 11, fill: '#323F4B', fontWeight: 500 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => (v.length > 24 ? `${v.slice(0, 22)}…` : v)}
                />
                <Tooltip
                  contentStyle={{ borderRadius: 6, borderColor: '#DFE3E8', fontSize: 12 }}
                  formatter={(v, _, p) => [
                    `${formatIN(v)} (${((100 * v) / yearTotalRow.recordedCases).toFixed(2)}%)`,
                    p.payload.group,
                  ]}
                />
                <Bar dataKey="cases" radius={[0, 3, 3, 0]} barSize={18}>
                  {top10.map((entry, i) => (
                    <Cell key={i} fill={GROUP_COLORS[entry.group] || '#64748B'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          className="lg:col-span-5"
          title={`Share by Behavioural Group (${year})`}
          subtitle={`Breakdown of ${formatIN(yearTotalRow.recordedCases)} recorded cases`}
          actionTone="amber"
          actionPoint="Shift field teams from helmet-checking to parking & signal discipline where camera coverage is lower."
        >
          <div className="space-y-3.5 py-2">
            {groupShareData.map((g) => (
              <div key={g.group}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#141A23]">{g.group}</span>
                  <span className="font-mono-num font-bold text-[#141A23]">
                    {formatCompactIN(g.cases)} <span className="text-[#7B8794]">({g.sharePct}%)</span>
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-sm bg-[#EEF0F3]">
                  <div
                    className="h-full transition-all duration-300"
                    style={{
                      width: `${Math.min(100, g.sharePct)}%`,
                      backgroundColor: GROUP_COLORS[g.group] || '#64748B',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </ChartCard>
      </div>

      {/* Multi-Year Trends + Drink & Drive */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <ChartCard
          className="lg:col-span-7"
          title="Offence Group Trajectory (2018–2025)"
          subtitle="Multi-year shifts across the 5 behavioural violation categories"
          actionTone="steel"
          actionPoint="Investigate the post-2022 drop in recorded cases: verify whether compliance improved or camera uptime changed."
        >
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={groupTrends} margin={{ top: 8, right: 14, left: -4, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E6E9EE" vertical={false} />
                <XAxis dataKey="year" tick={{ fontSize: 11, fill: '#616E7C' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#616E7C' }} tickFormatter={(v) => formatCompactIN(v)} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 6, borderColor: '#DFE3E8', fontSize: 12 }} formatter={(v) => formatIN(v)} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                {Object.keys(GROUP_COLORS).map((grp) => (
                  <Line
                    key={grp}
                    type="monotone"
                    dataKey={grp}
                    stroke={GROUP_COLORS[grp]}
                    strokeWidth={2}
                    dot={{ r: 2.5 }}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          className="lg:col-span-5"
          title="Drink &amp; Drive Monthly Seasonality (2016–2018)"
          subtitle="Dec 2017 peak of 10,517 cases (2018 file covers Jan–Feb only)"
          actionTone="red"
          actionPoint="Pre-deploy breathalyzer checkpoints during Nov–Dec festive weekends and publish updated 2019–25 DUI monthly logs."
        >
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.drinkDrive} margin={{ top: 8, right: 10, left: -14, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E6E9EE" vertical={false} />
                <XAxis dataKey="shortMonth" tick={{ fontSize: 11, fill: '#616E7C' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#616E7C' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 6, borderColor: '#DFE3E8', fontSize: 12 }} formatter={(v) => formatIN(v)} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="y2016" name="2016" fill="#94A3B8" radius={[2, 2, 0, 0]} />
                <Bar dataKey="y2017" name="2017" fill="#1E293B" radius={[2, 2, 0, 0]} />
                <Bar dataKey="y2018" name="2018 (Jan-Feb)" fill="#B91C1C" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>
    </div>
  );
}
