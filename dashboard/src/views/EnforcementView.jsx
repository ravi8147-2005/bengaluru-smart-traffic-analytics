import React from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import data from '../data/trafficData.json';
import KpiCard from '../components/KpiCard';
import ChartCard from '../components/ChartCard';
import CaveatBanner from '../components/CaveatBanner';
import { formatCompactIN, formatIN, formatRupeesCr } from '../utils/formatters';

export default function EnforcementView({ year }) {
  const latest = data.enforcement.find((e) => e.year === year) || data.enforcement[data.enforcement.length - 1];
  const first = data.enforcement[0];

  const totalCases15Y = data.enforcement.reduce((s, r) => s + r.totalCases, 0);
  const totalFine15Y = data.enforcement.reduce((s, r) => s + r.fineCollected, 0);

  return (
    <div className="space-y-4">
      <CaveatBanner title="15-Year Enforcement Shift (2011–2025)" tone="info">
        Tracks Bengaluru Traffic Police enforcement volume, fine collection, and the transition from manual policing (95.3% manual in 2011) to camera automation (peaking at 97.2% in 2023 and 87.8% in 2025).
      </CaveatBanner>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          title={`Cases Booked (${latest.year})`}
          subtitle={`15-yr total: ${formatCompactIN(totalCases15Y)}`}
          value={formatCompactIN(latest.totalCases)}
          accent="steel"
          deltaText={`${formatIN(latest.totalCases)} cases`}
          actionHint="Focus camera enforcement on fatal-corridor violations."
        />
        <KpiCard
          title={`Automation Share (${latest.year})`}
          subtitle={`Up from ${first.automationSharePct.toFixed(1)}% in 2011`}
          value={`${latest.automationSharePct.toFixed(1)}%`}
          accent="green"
          deltaText={`${formatCompactIN(latest.automationCases)} automated`}
          deltaPositive={true}
          deltaPositiveIsGood={true}
          actionHint="Reassign officers from static checking to live gridlock."
        />
        <KpiCard
          title={`Fine Collected (${latest.year})`}
          subtitle={`15-yr total: ${formatRupeesCr(totalFine15Y)}`}
          value={formatRupeesCr(latest.fineCollected)}
          accent="slate"
          actionHint="Ring-fence fine revenue for blackspot road geometry fixes."
        />
        <KpiCard
          title={`Avg Fine / Case (${latest.year})`}
          subtitle="Mean fine yield per case"
          value={`₹${formatIN(latest.avgFinePerCase)}`}
          accent="amber"
          deltaText={latest.year === 2025 ? '3.6x vs 2024 (₹102)' : null}
          actionHint="Pair higher penalties with rapid e-challan dispute resolution."
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <ChartCard
          className="lg:col-span-7"
          title="Automated vs Manual Enforcement Cases (2011–2025)"
          subtitle="Stacked volume overlaid with Automation Share (%)"
          actionTone="green"
          actionPoint="Close camera uptime gaps (automation dipped from 97.2% in 2023 to 87.8% in 2025) and add speed-ANPR on highways."
        >
          <div className="h-[290px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={data.enforcement} margin={{ top: 10, right: 12, left: -6, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E6E9EE" vertical={false} />
                <XAxis dataKey="year" tick={{ fontSize: 11, fill: '#616E7C' }} axisLine={false} tickLine={false} />
                <YAxis yAxisId="left" tickFormatter={(v) => formatCompactIN(v)} tick={{ fontSize: 11, fill: '#616E7C' }} axisLine={false} tickLine={false} />
                <YAxis yAxisId="right" orientation="right" domain={[0, 100]} unit="%" tick={{ fontSize: 11, fill: '#15803D' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ borderRadius: 6, borderColor: '#DFE3E8', fontSize: 12 }}
                  formatter={(v, name) => [name.includes('%') ? `${v}%` : formatIN(v), name]}
                />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar yAxisId="left" dataKey="automationCases" name="Automated Cases" stackId="a" fill="#1E293B" />
                <Bar yAxisId="left" dataKey="manualCases" name="Manual Cases" stackId="a" fill="#CBD2D9" radius={[2, 2, 0, 0]} />
                <Line yAxisId="right" type="monotone" dataKey="automationSharePct" name="Automation %" stroke="#15803D" strokeWidth={2.2} dot={{ r: 2.5 }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          className="lg:col-span-5"
          title="Annual Fine Collection Trend (₹ Crore)"
          subtitle="2025 reached ₹258.17 Cr despite fewer booked cases"
          actionTone="amber"
          actionPoint="Earmark a fixed % of collected fines directly into pedestrian islands, lighting, and school-zone safety retrofits."
        >
          <div className="h-[290px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.enforcement} margin={{ top: 10, right: 12, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="govFineGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2B5B84" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#2B5B84" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E6E9EE" vertical={false} />
                <XAxis dataKey="year" tick={{ fontSize: 11, fill: '#616E7C' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#616E7C' }} unit=" Cr" axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ borderRadius: 6, borderColor: '#DFE3E8', fontSize: 12 }}
                  formatter={(v, _, p) => [`₹${v} Cr (₹${formatIN(p.payload.avgFinePerCase)}/case)`, 'Fine Collected']}
                />
                <Area type="monotone" dataKey="fineCrores" name="Fine (₹ Cr)" stroke="#2B5B84" strokeWidth={2.2} fill="url(#govFineGrad)" dot={{ r: 2.5, fill: '#2B5B84' }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>

      <ChartCard
        title="Annual Enforcement Ledger (2011–2025)"
        subtitle="Complete official series from Bengaluru Traffic Police records"
        actionTone="steel"
        actionPoint="Audit collection-to-booking recovery lag in years with lower yield (e.g., 2024 vs 2025) to stabilize deterrence."
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F4F5F7] text-[10.5px] font-bold uppercase tracking-wider text-[#52606D]">
              <tr>
                <th className="px-3 py-2">Year</th>
                <th className="px-3 py-2 text-right">Total Cases Booked</th>
                <th className="px-3 py-2 text-right">Automation Cases</th>
                <th className="px-3 py-2 text-right">Manual Cases</th>
                <th className="px-3 py-2 text-right">Automation Share</th>
                <th className="px-3 py-2 text-right">Fine Collected (₹ Cr)</th>
                <th className="px-3 py-2 text-right">Avg Fine / Case</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF0F3] font-mono-num">
              {data.enforcement.map((e) => (
                <tr key={e.year} className={e.year === year ? 'bg-[#EFF6FF] font-semibold' : 'hover:bg-[#F8FAFC]'}>
                  <td className="px-3 py-2 font-sans font-bold text-[#141A23]">{e.year}</td>
                  <td className="px-3 py-2 text-right">{formatIN(e.totalCases)}</td>
                  <td className="px-3 py-2 text-right text-[#2B5B84]">{formatIN(e.automationCases)}</td>
                  <td className="px-3 py-2 text-right text-[#616E7C]">{formatIN(e.manualCases)}</td>
                  <td className="px-3 py-2 text-right">
                    <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[11px] font-semibold text-[#15803D]">
                      {e.automationSharePct.toFixed(1)}%
                    </span>
                  </td>
                  <td className="px-3 py-2 text-right">₹{e.fineCrores.toFixed(2)} Cr</td>
                  <td className="px-3 py-2 text-right">₹{formatIN(e.avgFinePerCase)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ChartCard>
    </div>
  );
}
