import React from 'react';
import { Info } from 'lucide-react';

const TOP_BORDER = {
  slate: 'border-t-[#1E293B]',
  red: 'border-t-[#B91C1C]',
  green: 'border-t-[#15803D]',
  amber: 'border-t-[#D97706]',
  steel: 'border-t-[#2B5B84]',
};

export default function KpiCard({
  title,
  subtitle,
  value,
  accent = 'slate',
  deltaText,
  deltaPositiveIsGood = false,
  deltaPositive = null,
  note,
  actionHint,
}) {
  const topClass = TOP_BORDER[accent] || TOP_BORDER.slate;

  let badgeClass = 'bg-[#F1F5F9] text-[#475569]';
  if (deltaPositive !== null) {
    const isGood = deltaPositiveIsGood ? deltaPositive : !deltaPositive;
    badgeClass = isGood
      ? 'bg-emerald-50 text-[#15803D] border border-emerald-200'
      : 'bg-red-50 text-[#B91C1C] border border-red-200';
  }

  return (
    <div
      className={`flex flex-col justify-between rounded-lg border border-[#DFE3E8] border-t-[3px] ${topClass} bg-white px-4 py-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]`}
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#52606D]">{title}</p>
          {note && (
            <span title={note} className="cursor-help text-[#9AA5B1] hover:text-[#3E4C59]">
              <Info className="h-3.5 w-3.5" />
            </span>
          )}
        </div>
        {subtitle && <p className="mt-0.5 text-[11px] text-[#7B8794]">{subtitle}</p>}
        <div className="mt-2 flex flex-wrap items-baseline gap-2">
          <span className="font-mono-num text-2xl font-semibold tracking-tight text-[#141A23]">
            {value}
          </span>
          {deltaText && (
            <span className={`inline-flex items-center rounded px-1.5 py-0.5 text-[11px] font-semibold ${badgeClass}`}>
              {deltaText}
            </span>
          )}
        </div>
      </div>

      {actionHint && (
        <p className="mt-2.5 border-t border-[#F0F2F5] pt-2 text-[11px] leading-snug text-[#3E4C59]">
          <span className="font-bold text-[#141A23]">Control:</span> {actionHint}
        </p>
      )}
    </div>
  );
}
