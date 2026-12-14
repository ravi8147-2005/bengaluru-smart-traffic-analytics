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
  Cell,
  ReferenceLine,
} from 'recharts';
import { Search } from 'lucide-react';
import data from '../data/trafficData.json';
import BengaluruMap from '../components/BengaluruMap';
import ChartCard from '../components/ChartCard';
import CaveatBanner from '../components/CaveatBanner';
import { getCrashSummary, getZoneBreakdown } from '../utils/analytics';
import { formatIN } from '../utils/formatters';

export default function RoadSafetyView({ year, zone }) {
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('total');
  const [recurringTab, setRecurringTab] = useState('total');
  const [selectedStation, setSelectedStation] = useState(null);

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
    <div className="space-y-4">
      <CaveatBanner title="Audit Note" tone="info">
        Station counts changed over time (44 in 2018–22, 48 in 2023, 50 in 2024, 53 in 2025). <strong>Fatal crashes</strong> count fatal incidents, distinct from <strong>people killed</strong> (unreported in 2024–2025 station files).
      </CaveatBanner>

      {/* Top Row: Map + Zone Breakdown */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <ChartCard
          className="lg:col-span-6"
          title={`Station Crash Hotspot Map (${year})`}
          subtitle="Click any node to isolate a police station below"
          actionTone="red"
          actionPoint="Deploy permanent speed calming, raised crosswalks & street lighting at red perimeter blackspots."
        >
          <BengaluruMap
            stations={summary.rows}
            metric={sortBy === 'fatal' || sortBy === 'fatalShare' ? 'fatal' : 'total'}
            selectedItem={selectedStation ? { kind: 'station', name: selectedStation } : null}
            onSelectStation={setSelectedStation}
            heightClass="h-[275px]"
          />
        </ChartCard>

        <ChartCard
          className="lg:col-span-6"
          title={`Zone-Level Crash & Fatality Split (${year})`}
          subtitle="Non-fatal (steel) vs Fatal crashes (crimson) across 4 zones"
          actionTone="amber"
          actionPoint="Allocate additional trauma-response ambulances & highway enforcement patrols to North and East Zones."
        >
          <div className="h-[205px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={zoneData} margin={{ top: 8, right: 16, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E6E9EE" />
                <XAxis dataKey="zone" tick={{ fontSize: 12, fontWeight: 600, fill: '#323F4B' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#616E7C' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 6, borderColor: '#DFE3E8', fontSize: 12 }} formatter={(v, n) => [formatIN(v), n]} />
                <Bar dataKey="nonFatal" name="Non-Fatal" stackId="a" fill="#2B5B84" barSize={36} />
                <Bar dataKey="fatal" name="Fatal" stackId="a" fill="#B91C1C" radius={[3, 3, 0, 0]} barSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {zoneData.map((z) => (
              <div
                key={z.zone}
                className={`rounded border p-2 ${
                  zone === z.zone ? 'border-[#2B5B84] bg-[#F0F5FA]' : 'border-[#E6E9EE] bg-[#F8F9FB]'
                }`}
              >
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-bold text-[#141A23]">{z.zone}</span>
                  <span className="text-[#7B8794]">{z.stations} stn</span>
                </div>
                <p className="mt-0.5 font-mono-num text-sm font-bold text-[#141A23]">{formatIN(z.total)}</p>
                <p className="font-mono-num text-[10.5px] font-semibold text-[#B91C1C]">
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
          title={`Volume vs Fatal Severity Quadrant (${year})`}
          subtitle={`Dashed red line = city fatal share (${avgFatalShare.toFixed(1)}%); top-right = critical intervention zone`}
          actionTone="red"
          actionPoint="Apply speed/geometry engineering to top-right stations; focus junction signal control on bottom-right high-volume stations."
        >
          <div className="h-[275px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 12, right: 16, bottom: 10, left: -12 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E6E9EE" />
                <XAxis
                  type="number"
                  dataKey="total"
                  name="Total Crashes"
                  tick={{ fontSize: 11, fill: '#616E7C' }}
                />
                <YAxis
                  type="number"
                  dataKey="fatalSharePct"
                  name="Fatal Share %"
                  unit="%"
                  tick={{ fontSize: 11, fill: '#616E7C' }}
                />
                <ZAxis type="number" dataKey="fatal" range={[40, 320]} name="Fatal Crashes" />
                <ReferenceLine y={avgFatalShare} stroke="#B91C1C" strokeDasharray="4 4" />
                <ReferenceLine x={130} stroke="#2B5B84" strokeDasharray="4 4" />
                <Tooltip
                  cursor={{ strokeDasharray: '3 3' }}
                  contentStyle={{ borderRadius: 6, borderColor: '#DFE3E8', fontSize: 12 }}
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
          title="Recurring Top-10 Hotspots (2023–2025)"
          subtitle="Stations appearing repeatedly in annual Top-10 rankings"
          rightSlot={
            <div className="flex rounded border border-[#DFE3E8] bg-[#F6F7F9] p-0.5 text-[11px] font-semibold">
              <button
                type="button"
                onClick={() => setRecurringTab('total')}
                className={`rounded px-2.5 py-0.5 transition ${
                  recurringTab === 'total' ? 'bg-[#141A23] text-white' : 'text-[#52606D]'
                }`}
              >
                Total Crashes
              </button>
              <button
                type="button"
                onClick={() => setRecurringTab('fatal')}
                className={`rounded px-2.5 py-0.5 transition ${
                  recurringTab === 'fatal' ? 'bg-[#B91C1C] text-white' : 'text-[#52606D]'
                }`}
              >
                Fatal Crashes
              </button>
            </div>
          }
          actionTone="amber"
          actionPoint="Lock 3-year Top-10 repeaters (Yalahanka, K R Puram, Electronic City, Kengeri, Int. Airport) into multi-year capital safety budgets."
        >
          <div className="max-h-[275px] overflow-y-auto pr-1 space-y-2">
            {recurringList.map((item) => (
              <div
                key={item.station}
                className="flex flex-wrap items-center justify-between gap-2 rounded border border-[#E6E9EE] bg-[#F8F9FB] px-3 py-2"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[#141A23]">{item.station}</span>
                    <span className="rounded bg-[#E6E9EE] px-1.5 py-0.5 text-[10px] font-semibold text-[#3E4C59]">
                      {item.zone}
                    </span>
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                        item.appearances === 3 ? 'bg-red-50 text-[#B91C1C]' : 'bg-amber-50 text-[#B45309]'
                      }`}
                    >
                      {item.appearances}/3 yrs Top-10
                    </span>
                  </div>
                  <div className="mt-1 flex flex-wrap gap-1.5 font-mono-num text-[10.5px] text-[#52606D]">
                    {item.details.map((d) => (
                      <span key={d.year} className="rounded border border-[#DFE3E8] bg-white px-1.5 py-0.5">
                        {d.year}: #{d.rank} ({formatIN(d.value)})
                      </span>
                    ))}
                  </div>
                </div>
                <div className="text-right font-mono-num">
                  <p className="text-[10px] uppercase text-[#7B8794]">3-Yr Sum</p>
                  <p className="text-sm font-bold text-[#141A23]">
                    {formatIN(recurringTab === 'fatal' ? item.sumFatal : item.sumCrashes)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </ChartCard>
      </div>

      {/* Station Table */}
      <ChartCard
        title={`Police Station Crash Registry (${year})`}
        subtitle={`Showing ${filteredStations.length} stations`}
        rightSlot={
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-[#7B8794]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter station..."
                className="rounded border border-[#CBD2D9] bg-[#F8F9FB] py-1 pl-8 pr-2.5 text-xs text-[#141A23] focus:border-[#2B5B84] focus:bg-white focus:outline-none"
              />
            </div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded border border-[#CBD2D9] bg-[#F8F9FB] px-2.5 py-1 text-xs font-semibold text-[#323F4B] focus:outline-none"
            >
              <option value="total">Sort: Total Crashes</option>
              <option value="fatal">Sort: Fatal Crashes</option>
              <option value="fatalShare">Sort: Fatal Share %</option>
            </select>
          </div>
        }
        actionTone="steel"
        actionPoint="Require station-level fatal-share audits wherever Fatal Share exceeds 20% and restore people-killed reporting in 2024+ extracts."
      >
        <div className="max-h-[320px] overflow-auto">
          <table className="w-full text-left text-xs">
            <thead className="sticky top-0 bg-[#F4F5F7] text-[10.5px] font-bold uppercase tracking-wider text-[#52606D]">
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
                  <td className="px-3 py-2 text-[#7B8794]">{i + 1}</td>
                  <td className="px-3 py-2 font-sans font-semibold text-[#141A23]">{r.station}</td>
                  <td className="px-3 py-2 font-sans text-[#52606D]">{r.zone}</td>
                  <td className="px-3 py-2 text-right font-semibold text-[#141A23]">{formatIN(r.total)}</td>
                  <td className="px-3 py-2 text-right font-semibold text-[#B91C1C]">{formatIN(r.fatal)}</td>
                  <td className="px-3 py-2 text-right text-[#52606D]">{formatIN(r.nonFatal)}</td>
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
                  <td className="px-3 py-2 text-right text-[#7B8794]">
                    {r.killed !== null ? formatIN(r.killed) : 'Unreported'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ChartCard>
    </div>
  );
}
