import React from 'react';

const MONTH_INDEX = {
  jan: '01', feb: '02', mar: '03', apr: '04', may: '05', jun: '06',
  jul: '07', aug: '08', sep: '09', oct: '10', nov: '11', dec: '12'
};

/** Parse display strings like "Nov 24, 2026, 8:45 PM" or "Nov 24, 2026" into "YYYY-MM-DD" without timezone drift. */
export const toIsoDateKey = (dateTimeStr) => {
  const match = String(dateTimeStr || '').match(/\b([A-Za-z]{3})\s+(\d{1,2}),\s*(\d{4})\b/);
  if (match) {
    const mm = MONTH_INDEX[match[1].toLowerCase()];
    if (mm) {
      return `${match[3]}-${mm}-${match[2].padStart(2, '0')}`;
    }
  }
  const parsed = new Date(dateTimeStr);
  if (Number.isNaN(parsed.getTime())) return '';
  return `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(2, '0')}-${String(parsed.getDate()).padStart(2, '0')}`;
};

export const formatShortDateLabel = (isoDate) => {
  if (!isoDate) return '';
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  return new Date(y, m - 1, d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

export const formatDateRangeLabel = ({ startDate, endDate, defaultLabel = 'Date Filter' }) => {
  if (startDate && endDate) {
    return `${formatShortDateLabel(startDate)} - ${formatShortDateLabel(endDate)}`;
  }
  if (startDate) return `From ${formatShortDateLabel(startDate)}`;
  if (endDate) return `Until ${formatShortDateLabel(endDate)}`;
  return defaultLabel;
};

export const matchesDateRange = (dateTimeStr, startDate, endDate) => {
  if (!startDate && !endDate) return true;
  const iso = toIsoDateKey(dateTimeStr);
  if (!iso) return false;
  if (startDate && iso < startDate) return false;
  if (endDate && iso > endDate) return false;
  return true;
};

/** Reusable Starting Date & End Date popover matching Admin Portal Date Filter UI. */
export const DateRangePopover = ({
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
  onClear,
  onApply,
  onAllDates,
  alignClass = 'left-0'
}) => (
  <div
    className={`absolute ${alignClass} top-full mt-1.5 w-72 max-w-[calc(100vw-2rem)] bg-white border border-[#EFE6DE] rounded-2xl shadow-xl z-30 p-3.5 text-xs text-[#33151C] space-y-3 animate-in fade-in duration-100`}
  >
    <button
      type="button"
      onClick={onAllDates}
      className={`w-full text-left px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer ${
        !startDate && !endDate
          ? 'bg-[#FDF2F4] text-[#5B1123] font-bold'
          : 'hover:bg-[#FDF2F4] hover:text-[#5B1123]'
      }`}
    >
      All Dates
    </button>

    <div className="space-y-2.5 pt-2 border-t border-[#EFE6DE]">
      <div>
        <label className="block text-[11px] font-bold text-[#6C5A59] mb-1">
          Starting Date
        </label>
        <input
          type="date"
          value={startDate}
          max={endDate || undefined}
          onChange={(e) => onStartDateChange(e.target.value)}
          className="w-full px-3 py-1.5 rounded-xl border border-[#EFE6DE] bg-[#FAF7F5] text-xs text-[#33151C] focus:outline-none focus:border-[#5B1123]/50"
        />
      </div>
      <div>
        <label className="block text-[11px] font-bold text-[#6C5A59] mb-1">
          End Date
        </label>
        <input
          type="date"
          value={endDate}
          min={startDate || undefined}
          onChange={(e) => onEndDateChange(e.target.value)}
          className="w-full px-3 py-1.5 rounded-xl border border-[#EFE6DE] bg-[#FAF7F5] text-xs text-[#33151C] focus:outline-none focus:border-[#5B1123]/50"
        />
      </div>
    </div>

    <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#EFE6DE]">
      <button
        type="button"
        onClick={onClear}
        className="px-3 py-1.5 rounded-lg border border-[#EFE6DE] text-[#6C5A59] hover:text-[#33151C] hover:bg-[#FAF4F0] font-semibold cursor-pointer"
      >
        Clear
      </button>
      <button
        type="button"
        onClick={onApply}
        className="px-4 py-1.5 rounded-lg bg-[#5B1123] text-white font-semibold hover:bg-[#43121D] transition-colors cursor-pointer"
      >
        Apply
      </button>
    </div>
  </div>
);

export default DateRangePopover;

