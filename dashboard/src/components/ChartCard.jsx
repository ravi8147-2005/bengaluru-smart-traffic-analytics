import React from 'react';
import { ArrowRight } from 'lucide-react';

function ChartCard({
  title,
  subtitle,
  rightSlot,
  actionPoint,
  actionTone = 'amber',
  children,
  className = '',
  bodyClassName = '',
}) {
  const dotColor =
    actionTone === 'red'
      ? 'bg-[#B91C1C]'
      : actionTone === 'green'
      ? 'bg-[#15803D]'
      : actionTone === 'steel'
      ? 'bg-[#2B5B84]'
      : 'bg-[#D97706]';

  return (
    <section
      className={`flex flex-col justify-between rounded-xl border border-[#DFE3E8] bg-white shadow-[0_1px_3px_rgba(15,23,42,0.05)] ${className}`}
    >
      <div className={`p-4 sm:p-5 pb-4 ${bodyClassName}`}>
        <div className="mb-3.5 flex flex-wrap items-start justify-between gap-2.5">
          <div>
            <h3 className="text-[15px] font-bold tracking-tight text-[#141A23]">{title}</h3>
            {subtitle && <p className="mt-0.5 text-xs leading-snug text-[#475569]">{subtitle}</p>}
          </div>
          {rightSlot && <div className="shrink-0">{rightSlot}</div>}
        </div>
        <div>{children}</div>
      </div>

      {actionPoint && (
        <div className="flex items-start gap-2.5 rounded-b-xl border-t border-[#E6E9EE] bg-[#F8F9FB] px-4 py-2.5 sm:px-5">
          <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${dotColor}`} />
          <p className="text-xs leading-relaxed text-[#334155]">
            <span className="mr-1.5 text-[11px] font-bold uppercase tracking-wide text-[#141A23]">
              Decision Takeaway
            </span>
            <ArrowRight className="mr-1 -mt-0.5 inline h-3 w-3 text-[#475569]" />
            {actionPoint}
          </p>
        </div>
      )}
    </section>
  );
}

export default React.memo(ChartCard);
