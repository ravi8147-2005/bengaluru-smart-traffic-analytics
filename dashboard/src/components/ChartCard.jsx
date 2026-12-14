import React from 'react';
import { ArrowRight } from 'lucide-react';

export default function ChartCard({
  title,
  subtitle,
  rightSlot,
  actionPoint,
  actionTone = 'amber',
  children,
  className = '',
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
      className={`flex flex-col justify-between rounded-lg border border-[#DFE3E8] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] ${className}`}
    >
      <div className="p-4 pb-3">
        <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
          <div>
            <h3 className="text-[13.5px] font-bold tracking-tight text-[#141A23]">{title}</h3>
            {subtitle && <p className="mt-0.5 text-[11px] text-[#616E7C]">{subtitle}</p>}
          </div>
          {rightSlot && <div className="shrink-0">{rightSlot}</div>}
        </div>
        <div>{children}</div>
      </div>

      {actionPoint && (
        <div className="flex items-start gap-2 border-t border-[#E6E9EE] bg-[#F8F9FB] px-4 py-2.5 rounded-b-lg">
          <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${dotColor}`} />
          <p className="text-[11.5px] leading-snug text-[#323F4B]">
            <span className="font-bold uppercase tracking-wide text-[10px] text-[#141A23] mr-1.5">
              Govt Action
            </span>
            <ArrowRight className="inline h-3 w-3 text-[#7B8794] mr-1 -mt-0.5" />
            {actionPoint}
          </p>
        </div>
      )}
    </section>
  );
}
