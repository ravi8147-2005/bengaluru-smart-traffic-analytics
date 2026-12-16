import React from 'react';
import { Info } from 'lucide-react';

const TOP_BORDER = {
  slate: 'border-t-[#1E293B]',
  red: 'border-t-[#B91C1C]',
  green: 'border-t-[#15803D]',
  amber: 'border-t-[#D97706]',
  steel: 'border-t-[#2B5B84]',
};

function KpiCard({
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

  let badgeClass = 'bg-[#F1F5F9] text-[#334155] border border-[#E2E8F0]';
  if (deltaPositive !== null) {
    const isGood = deltaPositiveIsGood ? deltaPositive : !deltaPositive;
    badgeClass = isGood
      ? 'bg-emerald-50 text-[#15803D] border border-emerald-200'
      : 'bg-red-50 text-[#B91C1C] border border-red-200';
  }

  return (
    <div
      className={`flex h-full flex-col justify-between rounded-xl border border-[#DFE3E8] border-t-[3px] ${topClass} bg-white px-4 py-4 shadow-[0_1px_3px_rgba(15,23,42,0.05)] transition-shadow hover:shadow-[0_3px_8px_rgba(15,23,42,0.07)]`}
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-bold uppercase tracking-wider text-[#334155]">{title}</p>
          {note && (
            <button
              type="button"
              title={note}
              aria-label={note}
              className="rounded text-[#475569] hover:text-[#141A23] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B5B84]"
            >
              <Info className="h-4 w-4" />
            </button>
          )}
        </div>
        {subtitle && <p className="mt-0.5 text-xs text-[#475569]">{subtitle}</p>}
        <div className="mt-2.5 flex flex-wrap items-baseline gap-2">
          <span className="font-mono-num text-2xl font-bold tracking-tight text-[#141A23] sm:text-[26px]">
            {value}
          </span>
          {deltaText && (
            <span className={`inline-flex items-center rounded px-2 py-0.5 text-xs font-semibold ${badgeClass}`}>
              {deltaText}
            </span>
          )}
        </div>
      </div>

      {actionHint && (
        <p className="mt-3 border-t border-[#EEF0F3] pt-2 text-xs leading-snug text-[#334155]">
          <span className="font-bold text-[#141A23]">Focus:</span> {actionHint}
        </p>
      )}
    </div>
  );
}

export default React.memo(KpiCard);
