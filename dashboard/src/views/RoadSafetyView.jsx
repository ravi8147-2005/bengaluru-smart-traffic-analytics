import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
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
  ReferenceLine,
} from 'recharts';
import { Search, RotateCcw } from 'lucide-react';
import data from '../data/trafficData.json';
import BengaluruMap from '../components/BengaluruMap';
import ChartCard from '../components/ChartCard';
import CaveatBanner from '../components/CaveatBanner';
import { getCrashSummary, getZoneBreakdown } from '../utils/analytics';
import { formatIN } from '../utils/formatters';

export default function RoadSafetyView({ year, zone, initialStation = null }) {
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('total');
  const [recurringTab, setRecurringTab] = useState('total');
  const [selectedStation, setSelectedStation] = useState(initialStation);

  React.useEffect(() => {
    if (initialStation) setSelectedStation(initialStation);
  }, [initialStation]);

  const summary = useMemo(() => getCrashSummary(year, zone), [year, zone]);
  const zoneData = useMemo(() => getZoneBreakdown(year), [year]);

  const filteredStations = useMemo(() => {
    return summary.rows
      .map((r) => ({
        ...r,
        fatalSharePct: r.total > 0 ? Number(((100 * r.fatal) / r.total).toFixed(2)) : 0,
      }))
      .filter((r) => r.station.toLowerCase().includes(search.toLowerCase()))
      .sort((a, b) => {
        if (sortBy === 'fatal') return b.fatal - a.fatal || a.station.localeCompare(b.station);
        if (sortBy === 'fatalShare') return b.fatalSharePct - a.fatalSharePct || b.fatal - a.fatal;
        return b.total - a.total || a.station.localeCompare(b.station);
      });
  }, [summary.rows, search, sortBy]);

  const scatterData = useMemo(() => {
    return summary.rows.map((r) => ({
      station: r.station,
      zone: r.zone,
      total: r.total,
      fatal: r.fatal,
      fatalSharePct: r.total > 0 ? Number(((100 * r.fatal) / r.total).toFixed(2)) : 0,
    }));
  }, [summary.rows]);

  const avgFatalShare = summary.fatalSharePct;
  const recurringList = recurringTab === 'fatal' ? data.recurringFatal : data.recurringTotal;

  return (
    <div className="space-y-5">
      <CaveatBanner title="Road Safety Limitations &amp; Coverage Note" tone="info">
        Reporting station coverage expanded over time (<strong>44</strong> stations in 2018–2022, <strong>48</strong> in 2023, <strong>50</strong> in 2024, <strong>53</strong> in 2025; <code>Chickpet</code> in 2023–24 vs <code>Sheshadripuram/Chickpet</code> in 2025 are not automatically equated).{' '}
        <strong>Fatal crashes</strong> count fatal incidents, distinct from <strong>people killed</strong> (unreported in 2024–2025 station files).{' '}
        <strong>Raw crash counts are not accident risk rates</strong> because vehicle-km / traffic exposure denominators are absent.
      </CaveatBanner>

      {/* Top Row: Map + Zone Breakdown */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <ChartCard
          className="lg:col-span-6"
          title={`Station Crash Reference Map (${year})`}
          subtitle="Approximate police-station coordinates — click a station to highlight below"
          actionTone="red"
          actionPoint="Geocode exact collision blackspots within top-count outer-corridor station jurisdictions."
        >
          <BengaluruMap
            stations={summary.rows}
            metric={sortBy === 'fatal' || sortBy === 'fatalShare' ? 'fatal' : 'total'}
            selectedItem={selectedStation ? { kind: 'station', name: selectedStation } : null}
            onSelectStation={setSelectedStation}
            onResetSelection={() => setSelectedStation(null)}
            heightClass="h-[295px]"
          />
        </ChartCard>

        <ChartCard
          className="lg:col-span-6"
          title={`Zone-Level Fatal vs Non-Fatal Split (${year})`}
          subtitle="Comparing station totals across North, East, West & South Zones"
          actionTone="amber"
          actionPoint="Account for station count per zone (e.g., 15 stations vs 12) when comparing zonal totals."
        >
          <div className="h-[210px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={zoneData} margin={{ top: 8, right: 16, left: -8, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E6E9EE" />
                <XAxis dataKey="zone" tick={{ fontSize: 12, fontWeight: 600, fill: '#1E293B' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#475569' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 8, borderColor: '#DFE3E8', fontSize: 12 }} formatter={(v, n) => [formatIN(v), n]} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="nonFatal" name="Non-Fatal Crashes" stackId="a" fill="#2B5B84" barSize={38} />
                <Bar dataKey="fatal" name="Fatal Crashes" stackId="a" fill="#B91C1C" radius={[4, 4, 0, 0]} barSize={38} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {zoneData.map((z) => (
              <div
                key={z.zone}
                className={`rounded-lg border p-2.5 ${
                  zone === z.zone ? 'border-[#2B5B84] bg-[#F0F5FA]' : 'border-[#E6E9EE] bg-[#F8F9FB]'
                }`}
              >
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-bold text-[#141A23]">{z.zone}</span>
                  <span className="text-[#64748B]">{z.stations} stn</span>
                </div>
                <p className="mt-0.5 font-mono-num text-sm font-bold text-[#141A23]">{formatIN(z.total)}</p>
                <p className="font-mono-num text-[11px] font-semibold text-[#B91C1C]">
                  {formatIN(z.fatal)} fatal ({z.fatalSharePct}%)
                </p>
              </div>
            ))}
          </div>
        </ChartCard>
      </div>

      {/* Middle Row: Quadrant + Recurring Top-10 */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <ChartCard
          className="lg:col-span-6"
          title={`Total Crashes vs Fatal Share Quadrant (${year})`}
          subtitle={`Red line: ${avgFatalShare.toFixed(1)}% city fatal share • Blue line: 130 crashes • Bubble size = fatal count`}
          actionTone="red"
          actionPoint="Separate interventions: speed/lighting audits for high-fatal stations; junction/signal controls for high-volume hubs."
        >
          <div className="h-[290px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 14, right: 18, bottom: 18, left: -6 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E6E9EE" />
                <XAxis
                  type="number"
                  dataKey="total"
                  name="Total Crashes"
                  tick={{ fontSize: 11.5, fill: '#475569' }}
                  label={{ value: 'Total Crashes (Raw Count)', position: 'insideBottom', offset: -10, fontSize: 11.5, fill: '#475569' }}
                />
                <YAxis
                  type="number"
                  dataKey="fatalSharePct"
                  name="Fatal Share %"
                  unit="%"
                  tick={{ fontSize: 11.5, fill: '#475569' }}
                />
                <ZAxis type="number" dataKey="fatal" range={[45, 340]} name="Fatal Crashes" />
                <ReferenceLine y={avgFatalShare} stroke="#B91C1C" strokeDasharray="4 4" />
                <ReferenceLine x={130} stroke="#2B5B84" strokeDasharray="4 4" />
                <Tooltip
                  cursor={{ strokeDasharray: '3 3' }}
                  contentStyle={{ borderRadius: 8, borderColor: '#DFE3E8', fontSize: 12 }}
                  formatter={(val, name) => [name === 'Fatal Share %' ? `${val}%` : formatIN(val), name]}
                  labelFormatter={(_, payload) => {
                    const p = payload?.[0]?.payload;
                    return p ? `${p.station} (${p.zone} Zone)` : '';
                  }}
                />
                <Scatter data={scatterData}>
                  {scatterData.map((entry, idx) => (
                    <Cell
                      key={idx}
                      fill={
                        entry.total >= 130 && entry.fatalSharePct >= avgFatalShare
                          ? '#B91C1C'
                          : entry.fatalSharePct >= avgFatalShare
                          ? '#D97706'
                          : entry.total >= 130
                          ? '#2B5B84'
                          : '#64748B'
                      }
                      fillOpacity={0.85}
                    />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          className="lg:col-span-6"
          title="Recurring High-Crash Stations (2023–2025)"
          subtitle="Stations appearing in Top-10 rankings ≥2 years (verified 3-yr totals: K R Puram 762, Yalahanka 735, Kengeri 656)"
          rightSlot={
            <div className="flex rounded-lg border border-[#DFE3E8] bg-[#F6F7F9] p-0.5 text-[11px] font-semibold">
              <button
                type="button"
                onClick={() => setRecurringTab('total')}
                className={`rounded-md px-2.5 py-0.5 transition ${
                  recurringTab === 'total' ? 'bg-[#141A23] text-white' : 'text-[#475569]'
                }`}
              >
                Total Crashes
              </button>
              <button
                type="button"
                onClick={() => setRecurringTab('fatal')}
                className={`rounded-md px-2.5 py-0.5 transition ${
                  recurringTab === 'fatal' ? 'bg-[#B91C1C] text-white' : 'text-[#475569]'
                }`}
              >
                Fatal Crashes
              </button>
            </div>
          }
          actionTone="amber"
          actionPoint="Prioritize multi-year structural road-safety budgets for 3/3-year repeaters rather than reactive one-year fixes."
        >
          <div className="max-h-[290px] overflow-y-auto pr-1 space-y-2">
            {recurringList.map((item) => {
              const full3Yr =
                recurringTab === 'fatal'
                  ? item.full3YrFatal ?? item.sumFatal
                  : item.full3YrTotal ?? item.sumCrashes;
              return (
                <div
                  key={item.station}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E6E9EE] bg-[#F8F9FB] px-3 py-2"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-bold text-[#141A23]">{item.station}</span>
                      <span className="rounded bg-[#E6E9EE] px-1.5 py-0.5 text-[10px] font-semibold text-[#334155]">
                        {item.zone}
                      </span>
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                          item.appearances === 3
                            ? 'bg-red-50 text-[#B91C1C]'
                            : 'bg-amber-50 text-[#B45309]'
                        }`}
                      >
                        {item.appearances}/3 yrs Top-10
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap gap-1.5 font-mono-num text-[10.5px] text-[#475569]">
                      {item.details.map((d) => (
                        <span key={d.year} className="rounded border border-[#DFE3E8] bg-white px-1.5 py-0.5">
                          {d.year}: #{d.rank} ({formatIN(d.value)})
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="text-right font-mono-num">
                    <p className="text-[10px] uppercase text-[#64748B]">2023–25 Total</p>
                    <p className="text-sm font-bold text-[#141A23]">{formatIN(full3Yr)}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </ChartCard>
      </div>

      {/* Station Table */}
      <ChartCard
        title={`Police Station Crash Registry (${year})`}
        subtitle={`Showing ${filteredStations.length} of ${summary.rows.length} stations`}
        rightSlot={
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-[#64748B]" />
              <input
                type="text"
                aria-label="Filter police stations"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter station..."
                className="rounded-lg border border-[#CBD2D9] bg-[#F8F9FB] py-1 pl-8 pr-2.5 text-xs text-[#141A23] focus:border-[#2B5B84] focus:bg-white focus:outline-none"
              />
            </div>
            <select
              aria-label="Sort station crash table"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded-lg border border-[#CBD2D9] bg-[#F8F9FB] px-2.5 py-1 text-xs font-semibold text-[#334155] focus:outline-none"
            >
              <option value="total">Sort: Total Crashes</option>
              <option value="fatal">Sort: Fatal Crashes</option>
              <option value="fatalShare">Sort: Fatal Share %</option>
            </select>
            {(search || selectedStation) && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setSelectedStation(null);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-[#CBD2D9] bg-[#F8F9FB] px-2.5 py-1 text-xs font-semibold text-[#334155] hover:bg-[#EEF0F3]"
              >
                <RotateCcw className="h-3 w-3" /> Clear
              </button>
            )}
          </div>
        }
        actionTone="steel"
        actionPoint="Audit stations exceeding 20% fatal share and restore people-killed / people-injured tracking in future station reports."
      >
        {filteredStations.length === 0 ? (
          <div className="py-10 text-center text-xs text-[#64748B]">
            No police stations match “{search}” in {year} ({zone === 'All' ? 'All Zones' : zone}).
          </div>
        ) : (
          <div className="max-h-[340px] overflow-auto">
            <table className="w-full text-left text-[13px]">
              <thead className="sticky top-0 bg-[#F4F5F7] text-[11px] font-bold uppercase tracking-wider text-[#334155]">
                <tr>
                  <th className="px-3 py-2">#</th>
                  <th className="px-3 py-2">Police Station</th>
                  <th className="px-3 py-2">Zone</th>
                  <th className="px-3 py-2 text-right">Total Crashes</th>
                  <th className="px-3 py-2 text-right">Fatal Crashes</th>
                  <th className="px-3 py-2 text-right">Non-Fatal</th>
                  <th className="px-3 py-2 text-right">Fatal Share %</th>
                  <th className="px-3 py-2 text-right">People Killed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF0F3] font-mono-num">
                {filteredStations.map((r, i) => (
                  <tr
                    key={`${r.year}-${r.station}`}
                    onClick={() => setSelectedStation(r.station)}
                    className={`cursor-pointer hover:bg-[#F8FAFC] ${
                      selectedStation === r.station ? 'bg-[#EFF6FF]' : ''
                    }`}
                  >
                    <td className="px-3 py-2 text-[#64748B]">{i + 1}</td>
                    <td className="px-3 py-2 font-sans font-semibold text-[#141A23]">{r.station}</td>
                    <td className="px-3 py-2 font-sans text-[#475569]">{r.zone}</td>
                    <td className="px-3 py-2 text-right font-semibold text-[#141A23]">{formatIN(r.total)}</td>
                    <td className="px-3 py-2 text-right font-semibold text-[#B91C1C]">{formatIN(r.fatal)}</td>
                    <td className="px-3 py-2 text-right text-[#475569]">{formatIN(r.nonFatal)}</td>
                    <td className="px-3 py-2 text-right">
                      <span
                        className={`rounded px-1.5 py-0.5 text-[11px] font-semibold ${
                          r.fatalSharePct >= 22
                            ? 'bg-red-50 text-[#B91C1C]'
                            : r.fatalSharePct >= 16.5
                            ? 'bg-amber-50 text-[#B45309]'
                            : 'bg-emerald-50 text-[#15803D]'
                        }`}
                      >
                        {r.fatalSharePct.toFixed(2)}%
                      </span>
                    </td>
                    <td className="px-3 py-2 text-right text-[#64748B]">
                      {r.killed !== null ? formatIN(r.killed) : 'Missing (NULL)'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </ChartCard>
    </div>
  );
}
