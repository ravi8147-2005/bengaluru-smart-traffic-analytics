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
import { Search } from 'lucide-react';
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
  const [searchTerm, setSearchTerm] = useState('');

  const groups = useMemo(
    () => ['All', ...Array.from(new Set(data.offences.map((o) => o.group)))],
    []
  );

  const yearTotalRow = useMemo(
    () =>
      data.offenceTotals.find((t) => t.year === year) ||
      data.offenceTotals[data.offenceTotals.length - 1],
    [year]
  );

  const yearRowsAll = useMemo(() => {
    return data.offences
      .filter((o) => o.year === year && (groupFilter === 'All' || o.group === groupFilter))
      .sort((a, b) => {
        if (a.cases === null && b.cases === null) return a.offence.localeCompare(b.offence);
        if (a.cases === null) return 1;
        if (b.cases === null) return -1;
        return b.cases - a.cases;
      });
  }, [year, groupFilter]);

  const top10 = useMemo(() => {
    return yearRowsAll.filter((o) => o.cases !== null).slice(0, 10);
  }, [yearRowsAll]);

  const tableRows = useMemo(() => {
    return yearRowsAll.filter((o) =>
      o.offence.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [yearRowsAll, searchTerm]);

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
          ? Number(((100 * cases) / yearTotalRow.recordedCases).toFixed(2))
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
    const r =
      data.offences.find((o) => o.year === year && o.offence === 'Rider- without Helmet')?.cases || 0;
    const p =
      data.offences.find((o) => o.year === year && o.offence === 'Pillion Rider- without Helmet')
        ?.cases || 0;
    return r + p;
  }, [year]);

  const helmetPct = yearTotalRow.recordedCases
    ? ((100 * helmetCombo) / yearTotalRow.recordedCases).toFixed(2)
    : '0.00';

  return (
    <div className="space-y-5">
      <CaveatBanner title="Enforcement Activity vs True Driving Behavior" tone="warn">
        Recorded violation counts measure <strong>police and camera detection/enforcement activity</strong>, not necessarily the true underlying frequency of unsafe driving. Missing category cells are preserved as <strong>Missing (NULL)</strong> and are never replaced with zero. Note: annual offence category totals (<code>69,88,400</code> in 2025 = M.V. Act + Automation) and the Enforcement ledger (<code>69,89,380</code> in 2025) differ by <code>980</code> K.P. Act cases recorded only in the Enforcement source.
      </CaveatBanner>

      {/* KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          title="Recorded Offence Cases"
          subtitle={`${year} • Verified annual total`}
          value={formatIN(yearTotalRow.recordedCases)}
          accent="steel"
          deltaText={`${formatCompactIN(yearTotalRow.recordedCases)}`}
          actionHint="Interpret changes alongside camera uptime & staffing shifts."
        />
        <KpiCard
          title="Helmet Violations (Combined)"
          subtitle={`${year} • Rider + Pillion without helmet`}
          value={formatIN(helmetCombo)}
          accent="slate"
          deltaText={`${helmetPct}% of recorded`}
          actionHint="Pair automated AI helmet detections with roadside safety audits."
        />
        <KpiCard
          title="Top Single Offence"
          subtitle={`${year} • Highest recorded category`}
          value={top10[0] ? formatCompactIN(top10[0].cases) : '—'}
          accent="amber"
          deltaText={top10[0]?.offence || 'None'}
          actionHint="Focus targeted compliance campaigns on leading categories."
        />
        <KpiCard
          title="Category Sum Reconciliation"
          subtitle={`${year} • Sum of non-null vs official total`}
          value={yearTotalRow.difference === 0 ? 'Exact Match' : formatIN(yearTotalRow.difference)}
          accent="green"
          deltaText={`${yearTotalRow.missingCategories} NULL categories`}
          actionHint="Keep NULL categories un-imputed to avoid artificial zero trends."
        />
      </div>

      {/* Top 10 + Group Share */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <ChartCard
          className="lg:col-span-7"
          title={`Top Recorded Traffic Offences (${year})`}
          subtitle="Ranked by recorded cases; filter by behavioural group"
          rightSlot={
            <select
              aria-label="Filter offence group"
              value={groupFilter}
              onChange={(e) => setGroupFilter(e.target.value)}
              className="rounded-lg border border-[#CBD2D9] bg-[#F8F9FB] px-2.5 py-1 text-xs font-semibold text-[#141A23] focus:outline-none"
            >
              {groups.map((g) => (
                <option key={g} value={g}>
                  {g === 'All' ? 'All Offence Groups' : g}
                </option>
              ))}
            </select>
          }
          actionTone="steel"
          actionPoint="Prioritize tow-away zones for Wrong Parking and automated ANPR at high-frequency signal-jump junctions."
        >
          {top10.length === 0 ? (
            <div className="py-16 text-center text-xs text-[#64748B]">
              No non-null offence records found for the selected filter in {year}.
            </div>
          ) : (
            <div className="h-[305px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={top10} layout="vertical" margin={{ top: 0, right: 20, left: 6, bottom: 0 }}>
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
                    width={185}
                    tick={{ fontSize: 12, fill: '#1E293B', fontWeight: 500 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => (v.length > 27 ? `${v.slice(0, 25)}…` : v)}
                  />
                  <Tooltip
                    contentStyle={{ borderRadius: 8, borderColor: '#DFE3E8', fontSize: 13, padding: '8px 12px' }}
                    formatter={(v, _, p) => [
                      `${formatIN(v)} (${((100 * v) / yearTotalRow.recordedCases).toFixed(2)}% of total)`,
                      p.payload.group,
                    ]}
                  />
                  <Bar dataKey="cases" radius={[0, 4, 4, 0]} barSize={19}>
                    {top10.map((entry, i) => (
                      <Cell key={i} fill={GROUP_COLORS[entry.group] || '#64748B'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </ChartCard>

        <ChartCard
          className="lg:col-span-5"
          title={`Share by Behavioural Group (${year})`}
          subtitle={`Percentage of ${formatIN(yearTotalRow.recordedCases)} recorded cases`}
          actionTone="amber"
          actionPoint="Balance automated helmet/signal detection with physical patrol enforcement for obstruction and DUI."
        >
          <div className="space-y-4 py-2">
            {groupShareData.map((g) => (
              <div key={g.group}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#141A23]">{g.group}</span>
                  <span className="font-mono-num font-bold text-[#141A23]">
                    {formatIN(g.cases)} <span className="text-[#475569]">({g.sharePct}%)</span>
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded bg-[#EEF0F3]">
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
          title="Offence Group Historical Trajectory (2018–2025)"
          subtitle="Sum of non-null recorded cases across the 5 behavioural groups"
          actionTone="steel"
          actionPoint="Verify whether the 2022–2025 decline reflects genuine compliance gains or camera/reporting coverage shifts."
        >
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={groupTrends} margin={{ top: 8, right: 14, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E6E9EE" vertical={false} />
                <XAxis dataKey="year" tick={{ fontSize: 12, fill: '#475569' }} axisLine={false} tickLine={false} />
                <YAxis
                  tick={{ fontSize: 11.5, fill: '#475569' }}
                  tickFormatter={(v) => formatCompactIN(v)}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip contentStyle={{ borderRadius: 8, borderColor: '#DFE3E8', fontSize: 12 }} formatter={(v) => formatIN(v)} />
                <Legend wrapperStyle={{ fontSize: 11.5 }} />
                {Object.keys(GROUP_COLORS).map((grp) => (
                  <Line
                    key={grp}
                    type="monotone"
                    dataKey={grp}
                    stroke={GROUP_COLORS[grp]}
                    strokeWidth={2.2}
                    dot={{ r: 3 }}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          className="lg:col-span-5"
          title="Drink &amp; Drive Monthly Seasonality (2016–2018)"
          subtitle="Dec 2017 peak of 10,517 cases (2018 source covers Jan–Feb only; Mar–Dec NULL)"
          actionTone="red"
          actionPoint="Stage seasonal night sobriety checkpoints in Nov–Dec and publish updated monthly DUI counts."
        >
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.drinkDrive} margin={{ top: 8, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E6E9EE" vertical={false} />
                <XAxis dataKey="shortMonth" tick={{ fontSize: 11.5, fill: '#475569' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11.5, fill: '#475569' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ borderRadius: 8, borderColor: '#DFE3E8', fontSize: 12 }}
                  formatter={(v) => (v === null ? 'Missing (NULL)' : formatIN(v))}
                />
                <Legend wrapperStyle={{ fontSize: 11.5 }} />
                <Bar dataKey="y2016" name="2016" fill="#94A3B8" radius={[2, 2, 0, 0]} />
                <Bar dataKey="y2017" name="2017" fill="#1E293B" radius={[2, 2, 0, 0]} />
                <Bar dataKey="y2018" name="2018 (Jan-Feb)" fill="#B91C1C" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>

      {/* Complete 40-Category Offences Table with Explicit NULL Handling */}
      <ChartCard
        title={`Complete Offence Category Ledger (${year})`}
        subtitle={`Showing ${tableRows.length} categories • Missing values preserved as Missing (NULL)`}
        rightSlot={
          <div className="relative">
            <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-[#64748B]" />
            <input
              type="text"
              aria-label="Search offence category"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search offence..."
              className="rounded-lg border border-[#CBD2D9] bg-[#F8F9FB] py-1 pl-8 pr-2.5 text-xs text-[#141A23] focus:border-[#2B5B84] focus:bg-white focus:outline-none"
            />
          </div>
        }
        actionTone="steel"
        actionPoint="Audit NULL categories in annual police datasets to distinguish unrecorded categories from zero-case offences."
      >
        <div className="max-h-[300px] overflow-auto">
          <table className="w-full text-left text-[13px]">
            <thead className="sticky top-0 bg-[#F4F5F7] text-[11px] font-bold uppercase tracking-wider text-[#334155]">
              <tr>
                <th className="px-3 py-2">#</th>
                <th className="px-3 py-2">Offence Category</th>
                <th className="px-3 py-2">Behavioural Group</th>
                <th className="px-3 py-2 text-right">Recorded Cases</th>
                <th className="px-3 py-2 text-right">Share of {year} Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF0F3] font-mono-num">
              {tableRows.map((o, idx) => {
                const pct =
                  o.cases !== null && yearTotalRow.recordedCases
                    ? `${((100 * o.cases) / yearTotalRow.recordedCases).toFixed(2)}%`
                    : '—';
                return (
                  <tr key={o.offence} className="hover:bg-[#F8FAFC]">
                    <td className="px-3 py-2 text-[#64748B]">{idx + 1}</td>
                    <td className="px-3 py-2 font-sans font-semibold text-[#141A23]">{o.offence}</td>
                    <td className="px-3 py-2 font-sans text-[#475569]">{o.group}</td>
                    <td className="px-3 py-2 text-right font-semibold">
                      {o.cases === null ? (
                        <span className="rounded bg-amber-50 px-1.5 py-0.5 text-[10.5px] font-semibold text-[#B45309]">
                          Missing (NULL)
                        </span>
                      ) : (
                        formatIN(o.cases)
                      )}
                    </td>
                    <td className="px-3 py-2 text-right text-[#475569]">{pct}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </ChartCard>
    </div>
  );
}
