import React from 'react';
import { AlertTriangle, Info } from 'lucide-react';

export default function CaveatBanner({ title, children, tone = 'info' }) {
  const isWarn = tone === 'warn';
  return (
    <div
      className={`flex items-start gap-2.5 rounded-lg border px-4 py-3 text-[13px] ${
        isWarn
          ? 'border-[#F3D9A4] bg-[#FFFBEB] text-[#78350F]'
          : 'border-[#CBD5E1] bg-[#F8FAFC] text-[#1E293B]'
      }`}
    >
      {isWarn ? (
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]" />
      ) : (
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#2B5B84]" />
      )}
      <div className="leading-relaxed">
        {title && <span className="font-bold mr-1.5">{title}:</span>}
        <span>{children}</span>
      </div>
    </div>
  );
}
