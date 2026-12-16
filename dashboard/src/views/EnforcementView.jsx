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
  const latest =
    data.enforcement.find((e) => e.year === year) ||
    data.enforcement[data.enforcement.length - 1];
  const first = data.enforcement[0];

  const totalCases15Y = data.enforcement.reduce((s, r) => s + r.totalCases, 0);
  const totalFine15Y = data.enforcement.reduce((s, r) => s + r.fineCollected, 0);
  const fineInLakhs = (latest.fineCollected / 1e5).toFixed(2);

  return (
    <div className="space-y-5">
      <CaveatBanner title="Analytical Interpretation Note (2011–2025)" tone="info">
        Higher fine collections or higher automated case counts reflect enforcement policy, statutory penalty revisions, and camera uptime —{' '}
        <strong>they do not automatically prove that roads became safer</strong>. Compare enforcement outputs alongside crash severity trends rather than treating challans or revenue as safety KPIs.
      </CaveatBanner>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          title={`Cases Booked (${latest.year})`}
          subtitle={`15-yr cumulative: ${formatCompactIN(totalCases15Y)}`}
          value={formatIN(latest.totalCases)}
          accent="steel"
          deltaText={`${formatCompactIN(latest.totalCases)}`}
          actionHint="Track camera-vs-manual share alongside violation mix."
        />
        <KpiCard
          title={`Automation Share (${latest.year})`}
          subtitle={`Up from ${first.automationSharePct.toFixed(1)}% in 2011`}
          value={`${latest.automationSharePct.toFixed(1)}%`}
          accent="green"
          deltaText={`${formatCompactIN(latest.automationCases)} automated`}
          deltaPositive={true}
          deltaPositiveIsGood={true}
          actionHint="Audit camera uptime (dipped from 97.2% in 2023 to 87.8% in 2025)."
        />
        <KpiCard
          title={`Fine Collected (${latest.year})`}
          subtitle={`15-yr total: ${formatRupeesCr(totalFine15Y)}`}
          value={formatRupeesCr(latest.fineCollected)}
          accent="slate"
          deltaText={`₹${formatIN(Number(fineInLakhs))} L`}
          note={`Exact ₹: ₹${formatIN(latest.fineCollected)} (${fineInLakhs} Lakh)`}
          actionHint="Do not treat fine revenue growth as a road-safety success metric."
        />
        <KpiCard
          title={`Avg Fine / Case (${latest.year})`}
          subtitle="Total fine / total cases booked"
          value={`₹${latest.avgFinePerCase.toFixed(2)}`}
          accent="amber"
          deltaText={latest.year === 2025 ? '3.6x vs 2024 (₹102.42)' : null}
          actionHint="Check penalty mix & pending-challan collection drives."
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <ChartCard
          className="lg:col-span-7"
          title="Automated vs Manual Enforcement Cases (2011–2025)"
          subtitle="Stacked booking volume overlaid with Automation Share (%)"
          actionTone="green"
          actionPoint="Leverage high automation coverage so field officers can concentrate on physical obstruction & night DUI safety."
        >
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={data.enforcement} margin={{ top: 10, right: 14, left: -2, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E6E9EE" vertical={false} />
                <XAxis dataKey="year" tick={{ fontSize: 11.5, fill: '#475569' }} axisLine={false} tickLine={false} />
                <YAxis
                  yAxisId="left"
                  tickFormatter={(v) => formatCompactIN(v)}
                  tick={{ fontSize: 11.5, fill: '#475569' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  domain={[0, 100]}
                  unit="%"
                  tick={{ fontSize: 11.5, fill: '#15803D' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{ borderRadius: 8, borderColor: '#DFE3E8', fontSize: 12 }}
                  formatter={(v, name) => [name.includes('%') ? `${v}%` : formatIN(v), name]}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar yAxisId="left" dataKey="automationCases" name="Automated Cases" stackId="a" fill="#1E293B" />
                <Bar yAxisId="left" dataKey="manualCases" name="Manual Cases" stackId="a" fill="#CBD2D9" radius={[3, 3, 0, 0]} />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="automationSharePct"
                  name="Automation %"
                  stroke="#15803D"
                  strokeWidth={2.4}
                  dot={{ r: 3 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          className="lg:col-span-5"
          title="Annual Fine Collection (₹ Crore, 2011–2025)"
          subtitle="1 Crore = 1,00,00,000 ₹ • 2025 spike reflects ₹258.17 Cr across 69.89 L cases"
          actionTone="amber"
          actionPoint="Ring-fence collected fines toward verifiable blackspot engineering rather than evaluating success by fine yield."
        >
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.enforcement} margin={{ top: 10, right: 14, left: -8, bottom: 0 }}>
                <defs>
                  <linearGradient id="govFineGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2B5B84" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#2B5B84" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E6E9EE" vertical={false} />
                <XAxis dataKey="year" tick={{ fontSize: 11.5, fill: '#475569' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11.5, fill: '#475569' }} unit=" Cr" axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ borderRadius: 8, borderColor: '#DFE3E8', fontSize: 12 }}
                  formatter={(v, _, p) => [
                    `₹${v} Cr (${(p.payload.fineCollected / 1e5).toFixed(2)} Lakh • ₹${p.payload.avgFinePerCase.toFixed(2)}/case)`,
                    'Fine Collected',
                  ]}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Area
                  type="monotone"
                  dataKey="fineCrores"
                  name="Fine Collected (₹ Cr)"
                  stroke="#2B5B84"
                  strokeWidth={2.4}
                  fill="url(#govFineGrad)"
                  dot={{ r: 3, fill: '#2B5B84' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>

      <ChartCard
        title="Annual Enforcement Ledger (2011–2025)"
        subtitle="Verified ₹, Lakh (L), and Crore (Cr) conversions from enforcement.csv"
        actionTone="steel"
        actionPoint="Report pending-vs-collected fine realization dates to distinguish new violations from backlog recovery drives."
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13px]">
            <thead className="bg-[#F4F5F7] text-[11px] font-bold uppercase tracking-wider text-[#334155]">
              <tr>
                <th className="px-3 py-2">Year</th>
                <th className="px-3 py-2 text-right">Total Cases</th>
                <th className="px-3 py-2 text-right">Automated</th>
                <th className="px-3 py-2 text-right">Manual</th>
                <th className="px-3 py-2 text-right">Automation %</th>
                <th className="px-3 py-2 text-right">Fine (₹ Cr)</th>
                <th className="px-3 py-2 text-right">Fine (₹ Lakh)</th>
                <th className="px-3 py-2 text-right">Avg Fine / Case</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF0F3] font-mono-num">
              {data.enforcement.map((e) => (
                <tr key={e.year} className={e.year === year ? 'bg-[#EFF6FF] font-semibold' : 'hover:bg-[#F8FAFC]'}>
                  <td className="px-3 py-2 font-sans font-bold text-[#141A23]">{e.year}</td>
                  <td className="px-3 py-2 text-right">{formatIN(e.totalCases)}</td>
                  <td className="px-3 py-2 text-right text-[#2B5B84]">{formatIN(e.automationCases)}</td>
                  <td className="px-3 py-2 text-right text-[#64748B]">{formatIN(e.manualCases)}</td>
                  <td className="px-3 py-2 text-right">
                    <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[11px] font-semibold text-[#15803D]">
                      {e.automationSharePct.toFixed(1)}%
                    </span>
                  </td>
                  <td className="px-3 py-2 text-right">₹{e.fineCrores.toFixed(2)} Cr</td>
                  <td className="px-3 py-2 text-right text-[#475569]">
                    ₹{formatIN(Math.round(e.fineCollected / 1e5))} L
                  </td>
                  <td className="px-3 py-2 text-right">₹{e.avgFinePerCase.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ChartCard>
    </div>
  );
}
