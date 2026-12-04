import React, { useState, useMemo, useRef, useEffect } from 'react';
import DateRangePopover, {
  formatDateRangeLabel,
  matchesDateRange
} from '../../../components/common/DateRangeFilter';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  Search,
  ChevronDown,
  RotateCcw,
  X,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  Users,
  UtensilsCrossed,
  Download,
  Calendar,
  TrendingUp,
  ShoppingBag,
  Clock,
  CheckCircle2,
  XCircle
} from 'lucide-react';

const ORDER_ANALYTICS_REPORTS = [
  {
    id: 'OR-001',
    date: '24 Nov 2026',
    dateKey: 'Nov 24, 2026',
    serviceSession: 'Dinner Peak • 07:00 PM - 10:30 PM',
    orderType: 'Dine-In',
    covers: 164,
    orders: 68,
    tablesTurned: 46,
    avgSpendPerTable: 3607,
    avgBillValue: 2440,
    guestMargin: '+6.8%',
    marginValue: 6.8,
    turnover: 165900,
    cancelledOrders: 1
  },
  {
    id: 'OR-002',
    date: '23 Nov 2026',
    dateKey: 'Nov 23, 2026',
    serviceSession: 'Dinner Peak • 07:30 PM - 11:00 PM',
    orderType: 'Dine-In',
    covers: 182,
    orders: 74,
    tablesTurned: 50,
    avgSpendPerTable: 3696,
    avgBillValue: 2497,
    guestMargin: '+7.1%',
    marginValue: 7.1,
    turnover: 184800,
    cancelledOrders: 0
  },
  {
    id: 'OR-003',
    date: '22 Nov 2026',
    dateKey: 'Nov 22, 2026',
    serviceSession: 'Lunch Rush • 01:00 PM - 03:30 PM',
    orderType: 'Dine-In',
    covers: 152,
    orders: 61,
    tablesTurned: 43,
    avgSpendPerTable: 3516,
    avgBillValue: 2479,
    guestMargin: '+6.4%',
    marginValue: 6.4,
    turnover: 151200,
    cancelledOrders: 2
  },
  {
    id: 'OR-004',
    date: '21 Nov 2026',
    dateKey: 'Nov 21, 2026',
    serviceSession: 'Evening Service • 07:00 PM - 10:00 PM',
    orderType: 'Takeaway',
    covers: 138,
    orders: 56,
    tablesTurned: 39,
    avgSpendPerTable: 3392,
    avgBillValue: 2363,
    guestMargin: '+5.9%',
    marginValue: 5.9,
    turnover: 132300,
    cancelledOrders: 1
  },
  {
    id: 'OR-005',
    date: '20 Nov 2026',
    dateKey: 'Nov 20, 2026',
    serviceSession: 'Dinner Service • 07:30 PM - 10:00 PM',
    orderType: 'Dine-In',
    covers: 129,
    orders: 52,
    tablesTurned: 37,
    avgSpendPerTable: 3349,
    avgBillValue: 2383,
    guestMargin: '+5.8%',
    marginValue: 5.8,
    turnover: 123900,
    cancelledOrders: 0
  },
  {
    id: 'OR-006',
    date: '19 Nov 2026',
    dateKey: 'Nov 19, 2026',
    serviceSession: 'Lunch Peak • 01:00 PM - 03:00 PM',
    orderType: 'Delivery',
    covers: 118,
    orders: 49,
    tablesTurned: 35,
    avgSpendPerTable: 3240,
    avgBillValue: 2314,
    guestMargin: '+5.4%',
    marginValue: 5.4,
    turnover: 113400,
    cancelledOrders: 1
  },
  {
    id: 'OR-007',
    date: '18 Nov 2026',
    dateKey: 'Nov 18, 2026',
    serviceSession: 'Dinner Service • 07:00 PM - 09:45 PM',
    orderType: 'Dine-In',
    covers: 134,
    orders: 55,
    tablesTurned: 38,
    avgSpendPerTable: 3426,
    avgBillValue: 2367,
    guestMargin: '+6.0%',
    marginValue: 6.0,
    turnover: 130200,
    cancelledOrders: 1
  },
  {
    id: 'OR-008',
    date: '17 Nov 2026',
    dateKey: 'Nov 17, 2026',
    serviceSession: 'Dinner Peak • 08:00 PM - 10:30 PM',
    orderType: 'Dine-In',
    covers: 145,
    orders: 59,
    tablesTurned: 41,
    avgSpendPerTable: 3483,
    avgBillValue: 2420,
    guestMargin: '+6.3%',
    marginValue: 6.3,
    turnover: 142800,
    cancelledOrders: 0
  },
  {
    id: 'OR-009',
    date: '16 Nov 2026',
    dateKey: 'Nov 16, 2026',
    serviceSession: 'Dinner Peak • 07:30 PM - 10:30 PM',
    orderType: 'Dine-In',
    covers: 170,
    orders: 71,
    tablesTurned: 48,
    avgSpendPerTable: 3544,
    avgBillValue: 2396,
    guestMargin: '+6.6%',
    marginValue: 6.6,
    turnover: 170100,
    cancelledOrders: 2
  },
  {
    id: 'OR-010',
    date: '15 Nov 2026',
    dateKey: 'Nov 15, 2026',
    serviceSession: 'Evening Rush • 06:30 PM - 09:30 PM',
    orderType: 'Dine-In',
    covers: 148,
    orders: 60,
    tablesTurned: 49,
    avgSpendPerTable: 3429,
    avgBillValue: 2800,
    guestMargin: '+6.2%',
    marginValue: 6.2,
    turnover: 168000,
    cancelledOrders: 1
  }
];

const formatINR = (amount) => `₹${Math.round(Number(amount || 0)).toLocaleString('en-IN')}`;
const formatAsciiINR = (amount) => `Rs. ${Math.round(Number(amount || 0)).toLocaleString('en-IN')}`;

export const OrderReportsAdmin = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });

  const [openDropdown, setOpenDropdown] = useState(null);
  const filterControlsRef = useRef(null);

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;
  const [viewingReport, setViewingReport] = useState(null);

  useEffect(() => {
    if (!openDropdown) return;
    const handleClickOutside = (event) => {
      if (filterControlsRef.current && !filterControlsRef.current.contains(event.target)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [openDropdown]);

  const filteredReports = useMemo(() => {
    const list = ORDER_ANALYTICS_REPORTS.filter((r) => {
      if (!matchesDateRange(r.dateKey, startDate, endDate)) return false;

      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase();
        const matchId = r.id.toLowerCase().includes(q);
        const matchDate = r.date.toLowerCase().includes(q);
        const matchSession = r.serviceSession.toLowerCase().includes(q);
        if (!matchId && !matchDate && !matchSession) return false;
      }
      return true;
    });

    if (!sortConfig.key) return list;

    return [...list].sort((a, b) => {
      const valA = a[sortConfig.key];
      const valB = b[sortConfig.key];
      if (typeof valA === 'number' && typeof valB === 'number') {
        return sortConfig.direction === 'asc' ? valA - valB : valB - valA;
      }
      const strA = String(valA || '').toLowerCase();
      const strB = String(valB || '').toLowerCase();
      if (strA < strB) return sortConfig.direction === 'asc' ? -1 : 1;
      if (strA > strB) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
  }, [searchTerm, startDate, endDate, sortConfig]);

  const orderStats = useMemo(() => {
    const totalOrders = filteredReports.reduce((sum, r) => sum + r.orders, 0);
    const cancelledOrders = filteredReports.reduce((sum, r) => sum + r.cancelledOrders, 0);
    const completedOrders = Math.max(0, totalOrders - cancelledOrders);
    const completionRate = totalOrders > 0 ? ((completedOrders / totalOrders) * 100).toFixed(1) : '0.0';
    const cancellationRate = totalOrders > 0 ? ((cancelledOrders / totalOrders) * 100).toFixed(1) : '0.0';

    return {
      totalOrders,
      completedOrders,
      cancelledOrders,
      completionRate,
      cancellationRate
    };
  }, [filteredReports]);

  const summaryCards = [
    {
      label: 'Total Orders',
      value: orderStats.totalOrders.toLocaleString('en-IN'),
      hint: `Across ${filteredReports.length} days`,
      hintColor: 'text-[#6C5A59]',
      icon: ShoppingBag,
      bg: 'bg-[#EFF6FF]',
      text: 'text-[#2563EB]',
      border: 'border-[#DBEAFE]'
    },
    {
      label: 'Completed Orders',
      value: orderStats.completedOrders.toLocaleString('en-IN'),
      hint: `${orderStats.completionRate}% completion rate`,
      hintColor: 'text-emerald-700',
      icon: CheckCircle2,
      bg: 'bg-[#F0FDF4]',
      text: 'text-[#16A34A]',
      border: 'border-[#BBF7D0]'
    },
    {
      label: 'Cancelled Orders',
      value: orderStats.cancelledOrders.toLocaleString('en-IN'),
      hint: `${orderStats.cancellationRate}% cancellation rate`,
      hintColor: 'text-[#DC2626]',
      icon: XCircle,
      bg: 'bg-[#FDF2F4]',
      text: 'text-[#DC2626]',
      border: 'border-[#F5D8DE]'
    }
  ];

  const handleSort = (key) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const totalPages = Math.max(1, Math.ceil(filteredReports.length / itemsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const displayedReports = filteredReports.slice(
    (safePage - 1) * itemsPerPage,
    safePage * itemsPerPage
  );

  const handleResetFilters = () => {
    setSearchTerm('');
    setStartDate('');
    setEndDate('');
    setSortConfig({ key: null, direction: 'asc' });
    setOpenDropdown(null);
    setCurrentPage(1);
  };

  const handleDownloadOrderReportPdf = (report) => {
    const doc = new jsPDF('p', 'mm', 'a4');
    doc.setFillColor(91, 17, 35);
    doc.rect(0, 0, 210, 28, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(16);
    doc.text('LUNAR Restaurant - Dining Order Analytics', 14, 13);
    doc.setFontSize(9.5);
    doc.text(
      `Report ID: ${report.id}   |   Date: ${report.date}   |   ${report.serviceSession}`,
      14,
      21
    );

    autoTable(doc, {
      startY: 36,
      head: [['Order Metric', 'Details']],
      body: [
        ['Report Date', report.date],
        ['Service Window', report.serviceSession],
        ['Primary Order Type', report.orderType],
        ['Total Covers Served', `${report.covers} Guests`],
        ['Total Orders Completed', `${report.orders} Orders`],
        ['Tables Turned', `${report.tablesTurned} Tables`],
        ['Average Spend Per Table', formatAsciiINR(report.avgSpendPerTable)],
        ['Average Bill Value', formatAsciiINR(report.avgBillValue)],
        ['Guest Margin', report.guestMargin],
        ['Cancelled Orders', String(report.cancelledOrders)],
        ['Turnover', formatAsciiINR(report.turnover)]
      ],
      theme: 'grid',
      headStyles: { fillColor: [91, 17, 35], fontSize: 9.5 },
      styles: { fontSize: 9.5, cellPadding: 3 },
      columnStyles: {
        0: { fontStyle: 'bold', cellWidth: 75 },
        1: { halign: 'right' }
      }
    });

    const slugDate = report.date.toLowerCase().replace(/\s+/g, '-');
    doc.save(`lunar-order-report-${slugDate}.pdf`);
  };

  return (
    <div className="space-y-6 font-['Hanken_Grotesk'] font-hanken animate-in fade-in duration-200">
      {/* Header matching Sales Reports Reference Format */}
      <div className="pt-1">
        <h1 className="text-2xl sm:text-[28px] font-bold text-[#33151C] tracking-tight leading-snug">
          Dining Order Analytics
        </h1>
        <p className="text-xs sm:text-sm font-medium text-[#7A6E71] mt-1">
          Executive summary of restaurant turnover, covers, average bill value, and margins.
        </p>
      </div>

      {/* Summary Cards preserving exact metrics in Reference Card Format */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="bg-white rounded-2xl border border-[#EFE6DE] p-4 shadow-2xs flex items-center gap-3.5"
            >
              <div
                className={`w-10 h-10 rounded-full ${card.bg} ${card.text} border ${card.border} flex items-center justify-center shrink-0`}
              >
                <Icon className="w-5 h-5 stroke-[2]" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-[#7A6E71] leading-none truncate">
                  {card.label}
                </p>
                <h3 className="text-xl font-bold text-[#2D151E] mt-1.5 leading-tight tracking-tight truncate">
                  {card.value}
                </h3>
                <p className={`text-[10px] font-semibold mt-0.5 truncate ${card.hintColor}`}>
                  {card.hint}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Unified Filters + Order Reports Table matching Reference Format */}
      <div className="bg-white rounded-2xl border border-[#EFE6DE] shadow-2xs overflow-visible">
        <div className="p-5 pb-4 space-y-3.5">
          {/* Search Input */}
          <div className="relative">
            <Search className="w-4 h-4 text-[#A99B9A] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
              placeholder="Search by report ID, date (e.g. 24 Nov 2026), or session..."
              className="w-full pl-11 pr-8 py-2.5 rounded-full border border-[#F2D8DE] bg-white text-xs text-[#33151C] placeholder-[#8E7C81] focus:outline-none focus:border-[#5B1123]/40 transition-all font-normal"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => { setSearchTerm(''); setCurrentPage(1); }}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* Wide Pill Filter Dropdown + Reset Button */}
          <div ref={filterControlsRef} className="flex flex-wrap lg:flex-nowrap items-center gap-3 justify-between w-full">
            <div className="flex flex-wrap lg:flex-nowrap items-center gap-2.5 sm:gap-3 flex-1 min-w-0">
              {/* Filter 1: Date Range */}
              <div className="relative flex-1 min-w-[145px]">
                <button
                  type="button"
                  onClick={() => setOpenDropdown(openDropdown === 'dateRange' ? null : 'dateRange')}
                  className={`w-full flex items-center justify-between px-4 sm:px-5 py-2.5 rounded-full border text-xs font-semibold transition-colors cursor-pointer select-none bg-white ${
                    startDate || endDate
                      ? 'border-[#5B1123] text-[#5B1123] bg-[#FDF2F4]'
                      : 'border-[#F2D8DE] text-[#33151C] hover:border-[#5B1123]/30'
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5 truncate">
                    <Calendar size={13} className="text-[#8B1E3F] shrink-0" />
                    <span className="truncate">
                      {formatDateRangeLabel({ startDate, endDate, defaultLabel: 'Date Range' })}
                    </span>
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-[#8B1E3F] shrink-0 ml-2" />
                </button>
                {openDropdown === 'dateRange' && (
                  <DateRangePopover
                    startDate={startDate}
                    endDate={endDate}
                    onStartDateChange={(v) => { setStartDate(v); setCurrentPage(1); }}
                    onEndDateChange={(v) => { setEndDate(v); setCurrentPage(1); }}
                    onClear={() => { setStartDate(''); setEndDate(''); setCurrentPage(1); }}
                    onApply={() => setOpenDropdown(null)}
                    onAllDates={() => { setStartDate(''); setEndDate(''); setCurrentPage(1); setOpenDropdown(null); }}
                  />
                )}
              </div>
            </div>

            {/* Reset Pill */}
            <button
              type="button"
              onClick={handleResetFilters}
              className="shrink-0 flex items-center gap-1.5 px-5 py-2.5 rounded-full border border-[#F2D8DE] bg-white text-xs font-semibold text-[#5B1123] hover:bg-[#FDF2F4] transition-colors cursor-pointer shadow-2xs"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#8B1E3F]" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Data Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[720px]">
            <thead>
              <tr className="bg-[#FAF1F3] border-y border-[#F2E4E7] text-[11px] font-bold text-[#7A5B63] uppercase tracking-wider select-none">
                <th onClick={() => handleSort('id')} className="py-3.5 px-6 whitespace-nowrap cursor-pointer">
                  <div className="flex items-center gap-1.5">
                    <span>REPORT ID</span>
                    <ArrowUpDown size={12} className="text-[#8B1E3F] shrink-0" strokeWidth={2} />
                  </div>
                </th>
                <th onClick={() => handleSort('date')} className="py-3.5 px-4 whitespace-nowrap cursor-pointer">
                  <div className="flex items-center gap-1.5">
                    <span>DATE &amp; SESSION</span>
                    <ArrowUpDown size={12} className="text-[#8B1E3F] shrink-0" strokeWidth={2} />
                  </div>
                </th>
                <th onClick={() => handleSort('covers')} className="py-3.5 px-4 whitespace-nowrap cursor-pointer">
                  <div className="flex items-center gap-1.5">
                    <span>COVERS SERVED</span>
                    <ArrowUpDown size={12} className="text-[#8B1E3F] shrink-0" strokeWidth={2} />
                  </div>
                </th>
                <th onClick={() => handleSort('orders')} className="py-3.5 px-4 whitespace-nowrap cursor-pointer">
                  <div className="flex items-center gap-1.5">
                    <span>ORDERS</span>
                    <ArrowUpDown size={12} className="text-[#8B1E3F] shrink-0" strokeWidth={2} />
                  </div>
                </th>
                <th onClick={() => handleSort('turnover')} className="py-3.5 px-4 whitespace-nowrap cursor-pointer">
                  <div className="flex items-center gap-1.5">
                    <span>TURNOVER</span>
                    <ArrowUpDown size={12} className="text-[#8B1E3F] shrink-0" strokeWidth={2} />
                  </div>
                </th>
                <th className="py-3.5 px-5 whitespace-nowrap text-center">
                  <span>ACTION</span>
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#EFE6DE]/60 text-xs">
              {displayedReports.length > 0 ? (
                displayedReports.map((r) => (
                  <tr key={r.id} className="hover:bg-[#FAF4F0]/60 transition-colors">
                    <td className="py-3.5 px-6 font-bold text-[#2D151E] whitespace-nowrap">
                      {r.id}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <p className="font-semibold text-[#2D151E]">{r.date}</p>
                      <p className="text-[11px] text-[#7A6E71]">{r.serviceSession}</p>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#FDF0F3] text-[#8B1E3F] border border-[#F5D8DE]">
                        <Users size={12} />
                        <span>{r.covers} Guests</span>
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-[#2D151E] whitespace-nowrap">
                      {r.orders} Orders
                    </td>
                    <td className="py-3.5 px-4 font-bold text-[#2D151E] whitespace-nowrap">
                      {formatINR(r.turnover)}
                    </td>
                    <td className="py-3.5 px-5 whitespace-nowrap text-center">
                      <div className="inline-flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => setViewingReport(r)}
                          className="inline-flex items-center px-4 py-1 rounded-full border border-[#F2D8DE] bg-white text-xs font-semibold text-[#5B1123] hover:bg-[#FDF2F4] hover:border-[#5B1123]/40 transition-colors cursor-pointer shadow-2xs"
                        >
                          View
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDownloadOrderReportPdf(r)}
                          title={`Download order report PDF for ${r.date}`}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full border border-[#EFE6DE] bg-white text-xs font-semibold text-[#33151C] hover:bg-[#FDF2F4] hover:text-[#5B1123] transition-colors cursor-pointer shadow-2xs"
                        >
                          <Download size={12} className="text-[#8B1E3F]" />
                          <span>PDF</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-xs text-[#7A6E71]">
                    No dining order reports found matching your selected filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="px-6 py-4 border-t border-[#EFE6DE]/60 flex items-center justify-between">
          <p className="text-xs text-[#7A6E71] font-medium">
            Showing {filteredReports.length > 0 ? (safePage - 1) * itemsPerPage + 1 : 0} - {Math.min(safePage * itemsPerPage, filteredReports.length)} of {filteredReports.length} order reports
          </p>

          <div className="flex items-center gap-1.5 select-none">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="w-7 h-7 flex items-center justify-center rounded-lg border border-[#EFE6DE] text-gray-500 hover:bg-[#FAF4F0] disabled:opacity-40 transition-colors cursor-pointer"
            >
              <ChevronLeft size={14} />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                type="button"
                onClick={() => setCurrentPage(page)}
                className={`w-7 h-7 flex items-center justify-center rounded-lg text-xs transition-colors cursor-pointer ${
                  safePage === page
                    ? 'bg-[#5B1123] text-white font-bold shadow-2xs'
                    : 'border border-[#EFE6DE] text-gray-700 hover:bg-[#FAF4F0] font-medium'
                }`}
              >
                {page}
              </button>
            ))}
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="w-7 h-7 flex items-center justify-center rounded-lg border border-[#EFE6DE] text-gray-500 hover:bg-[#FAF4F0] disabled:opacity-40 transition-colors cursor-pointer"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* View Order Report Details Modal */}
      {viewingReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl border border-[#EFE6DE] p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#EFE6DE]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#5B1123] text-white font-bold flex items-center justify-center text-xs">
                  {viewingReport.id}
                </div>
                <div>
                  <h3 className="font-bold text-base text-[#33151C]">{viewingReport.date}</h3>
                  <p className="text-[11px] text-[#7A6E71]">{viewingReport.serviceSession}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setViewingReport(null)}
                className="w-8 h-8 rounded-full bg-[#FAF4F0] text-gray-500 hover:text-black flex items-center justify-center cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-2 text-xs max-h-[60vh] overflow-y-auto pr-1">
              <div className="flex justify-between p-3 rounded-xl bg-[#FAF4F0] border border-[#EFE6DE]">
                <span className="text-[#7A6E71] inline-flex items-center gap-1.5">
                  <Clock size={13} /> Service Session
                </span>
                <span className="font-semibold text-[#33151C]">{viewingReport.serviceSession}</span>
              </div>
              <div className="flex justify-between p-3 rounded-xl bg-[#FAF4F0] border border-[#EFE6DE]">
                <span className="text-[#7A6E71] inline-flex items-center gap-1.5">
                  <UtensilsCrossed size={13} /> Primary Order Type
                </span>
                <span className="font-semibold text-[#33151C]">{viewingReport.orderType}</span>
              </div>
              <div className="flex justify-between p-3 rounded-xl bg-[#FAF4F0] border border-[#EFE6DE]">
                <span className="text-[#7A6E71] inline-flex items-center gap-1.5">
                  <Users size={13} /> Covers Served
                </span>
                <span className="font-semibold text-[#33151C]">{viewingReport.covers} Guests</span>
              </div>
              <div className="flex justify-between p-3 rounded-xl bg-[#FAF4F0] border border-[#EFE6DE]">
                <span className="text-[#7A6E71] inline-flex items-center gap-1.5">
                  <ShoppingBag size={13} /> Orders &amp; Tables
                </span>
                <span className="font-semibold text-[#33151C]">
                  {viewingReport.orders} Orders • {viewingReport.tablesTurned} Tables
                </span>
              </div>
              <div className="flex justify-between p-3 rounded-xl bg-[#FAF4F0] border border-[#EFE6DE]">
                <span className="text-[#7A6E71]">Average Spend Per Table</span>
                <span className="font-semibold text-[#33151C]">{formatINR(viewingReport.avgSpendPerTable)}</span>
              </div>
              <div className="flex justify-between p-3 rounded-xl bg-[#FAF4F0] border border-[#EFE6DE]">
                <span className="text-[#7A6E71]">Average Bill Value</span>
                <span className="font-semibold text-[#33151C]">{formatINR(viewingReport.avgBillValue)}</span>
              </div>
              <div className="flex justify-between p-3 rounded-xl bg-[#F0FDF4] border border-[#BBF7D0]">
                <span className="font-bold text-[#15803D] inline-flex items-center gap-1.5">
                  <TrendingUp size={13} /> Guest Margin
                </span>
                <span className="font-bold text-[#16A34A]">{viewingReport.guestMargin}</span>
              </div>
              <div className="flex justify-between p-3 rounded-xl bg-[#FDF2F4] border border-[#F5D8DE]">
                <span className="font-bold text-[#5B1123]">Daily Turnover</span>
                <span className="font-bold text-[#5B1123]">{formatINR(viewingReport.turnover)}</span>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => handleDownloadOrderReportPdf(viewingReport)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#F2D8DE] bg-[#FDF2F4] text-[#5B1123] font-semibold text-xs hover:bg-[#5B1123] hover:text-white transition-colors cursor-pointer"
              >
                <Download size={13} />
                <span>Download PDF</span>
              </button>
              <button
                type="button"
                onClick={() => setViewingReport(null)}
                className="px-5 py-2 rounded-xl bg-[#5B1123] text-white font-semibold text-xs hover:bg-[#73162C] cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderReportsAdmin;

