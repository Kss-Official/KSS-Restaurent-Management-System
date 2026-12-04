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
  TrendingUp,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  IndianRupee,
  ShoppingBag,
  Receipt,
  Wallet,
  Users,
  Download,
  Calendar,
  Clock,
  CreditCard,
  UtensilsCrossed
} from 'lucide-react';

const DAILY_SALES_REPORTS = [
  {
    id: 'SR-001',
    date: '24 Nov 2026',
    dateKey: 'Nov 24, 2026',
    peakTime: '07:00 PM - 10:30 PM',
    customers: 164,
    orders: 68,
    netRevenue: 158000,
    discount: 4200,
    topChannel: 'Dine-In',
    topPayment: 'UPI',
    orderTypeSplit: { dineIn: 112000, takeaway: 28000, delivery: 18000 },
    paymentSplit: { upi: 78000, card: 52000, cash: 28000 }
  },
  {
    id: 'SR-002',
    date: '23 Nov 2026',
    dateKey: 'Nov 23, 2026',
    peakTime: '07:30 PM - 11:00 PM',
    customers: 182,
    orders: 74,
    netRevenue: 176000,
    discount: 5100,
    topChannel: 'Dine-In',
    topPayment: 'Card',
    orderTypeSplit: { dineIn: 128000, takeaway: 26000, delivery: 22000 },
    paymentSplit: { upi: 66000, card: 82000, cash: 28000 }
  },
  {
    id: 'SR-003',
    date: '22 Nov 2026',
    dateKey: 'Nov 22, 2026',
    peakTime: '01:00 PM - 03:30 PM',
    customers: 152,
    orders: 61,
    netRevenue: 144000,
    discount: 3600,
    topChannel: 'Dine-In',
    topPayment: 'UPI',
    orderTypeSplit: { dineIn: 98000, takeaway: 27000, delivery: 19000 },
    paymentSplit: { upi: 72000, card: 48000, cash: 24000 }
  },
  {
    id: 'SR-004',
    date: '21 Nov 2026',
    dateKey: 'Nov 21, 2026',
    peakTime: '07:00 PM - 10:00 PM',
    customers: 138,
    orders: 56,
    netRevenue: 126000,
    discount: 2800,
    topChannel: 'Takeaway',
    topPayment: 'UPI',
    orderTypeSplit: { dineIn: 74000, takeaway: 34000, delivery: 18000 },
    paymentSplit: { upi: 64000, card: 38000, cash: 24000 }
  },
  {
    id: 'SR-005',
    date: '20 Nov 2026',
    dateKey: 'Nov 20, 2026',
    peakTime: '07:30 PM - 10:00 PM',
    customers: 129,
    orders: 52,
    netRevenue: 118000,
    discount: 2400,
    topChannel: 'Dine-In',
    topPayment: 'Card',
    orderTypeSplit: { dineIn: 78000, takeaway: 22000, delivery: 18000 },
    paymentSplit: { upi: 44000, card: 52000, cash: 22000 }
  },
  {
    id: 'SR-006',
    date: '19 Nov 2026',
    dateKey: 'Nov 19, 2026',
    peakTime: '01:00 PM - 03:00 PM',
    customers: 118,
    orders: 49,
    netRevenue: 108000,
    discount: 1900,
    topChannel: 'Delivery',
    topPayment: 'UPI',
    orderTypeSplit: { dineIn: 56000, takeaway: 22000, delivery: 30000 },
    paymentSplit: { upi: 58000, card: 32000, cash: 18000 }
  },
  {
    id: 'SR-007',
    date: '18 Nov 2026',
    dateKey: 'Nov 18, 2026',
    peakTime: '07:00 PM - 09:45 PM',
    customers: 134,
    orders: 55,
    netRevenue: 124000,
    discount: 2600,
    topChannel: 'Dine-In',
    topPayment: 'Cash',
    orderTypeSplit: { dineIn: 82000, takeaway: 24000, delivery: 18000 },
    paymentSplit: { upi: 40000, card: 36000, cash: 48000 }
  },
  {
    id: 'SR-008',
    date: '17 Nov 2026',
    dateKey: 'Nov 17, 2026',
    peakTime: '08:00 PM - 10:30 PM',
    customers: 145,
    orders: 59,
    netRevenue: 136000,
    discount: 3100,
    topChannel: 'Dine-In',
    topPayment: 'Card',
    orderTypeSplit: { dineIn: 94000, takeaway: 24000, delivery: 18000 },
    paymentSplit: { upi: 52000, card: 60000, cash: 24000 }
  },
  {
    id: 'SR-009',
    date: '16 Nov 2026',
    dateKey: 'Nov 16, 2026',
    peakTime: '07:30 PM - 10:30 PM',
    customers: 170,
    orders: 71,
    netRevenue: 162000,
    discount: 4500,
    topChannel: 'Dine-In',
    topPayment: 'UPI',
    orderTypeSplit: { dineIn: 114000, takeaway: 26000, delivery: 22000 },
    paymentSplit: { upi: 84000, card: 50000, cash: 28000 }
  },
  {
    id: 'SR-010',
    date: '15 Nov 2026',
    dateKey: 'Nov 15, 2026',
    peakTime: '06:30 PM - 09:30 PM',
    customers: 148,
    orders: 60,
    netRevenue: 160000,
    discount: 3800,
    topChannel: 'Dine-In',
    topPayment: 'Card',
    orderTypeSplit: { dineIn: 108000, takeaway: 30000, delivery: 22000 },
    paymentSplit: { upi: 62000, card: 70000, cash: 28000 }
  }
].map((row) => {
  const tax = Math.round(row.netRevenue * 0.05);
  const totalSales = row.netRevenue + tax;
  const avgOrderValue = Math.round(totalSales / row.orders);
  return {
    ...row,
    tax,
    totalSales,
    avgOrderValue
  };
});

const formatINR = (amount) => `₹${Math.round(Number(amount || 0)).toLocaleString('en-IN')}`;
const formatAsciiINR = (amount) => `Rs. ${Math.round(Number(amount || 0)).toLocaleString('en-IN')}`;

export const SalesReportsAdmin = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [paymentFilter, setPaymentFilter] = useState('All');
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

  const paymentOptions = ['All', 'UPI', 'Card', 'Cash'];

  const filteredReports = useMemo(() => {
    const list = DAILY_SALES_REPORTS.filter((r) => {
      if (paymentFilter !== 'All' && r.topPayment !== paymentFilter) return false;
      if (!matchesDateRange(r.dateKey, startDate, endDate)) return false;

      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase();
        const matchId = r.id.toLowerCase().includes(q);
        const matchDate = r.date.toLowerCase().includes(q);
        const matchTime = r.peakTime.toLowerCase().includes(q);
        if (!matchId && !matchDate && !matchTime) return false;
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
  }, [searchTerm, paymentFilter, startDate, endDate, sortConfig]);

  // A. Summary Cards (Computed dynamically from filtered date reports)
  const summaryStats = useMemo(() => {
    const totalSales = filteredReports.reduce((sum, r) => sum + r.totalSales, 0);
    const totalOrders = filteredReports.reduce((sum, r) => sum + r.orders, 0);
    const totalCustomers = filteredReports.reduce((sum, r) => sum + r.customers, 0);
    const avgOrderValue = totalOrders > 0 ? Math.round(totalSales / totalOrders) : 0;
    const totalTax = filteredReports.reduce((sum, r) => sum + r.tax, 0);
    const netRevenue = filteredReports.reduce((sum, r) => sum + r.netRevenue, 0);

    return {
      totalSales,
      totalOrders,
      totalCustomers,
      avgOrderValue,
      totalTax,
      netRevenue
    };
  }, [filteredReports]);

  const summaryCards = [
    {
      label: 'Total Sales',
      value: formatINR(summaryStats.totalSales),
      hint: `${summaryStats.totalCustomers} Customers Served`,
      icon: IndianRupee,
      bg: 'bg-[#FDF2F4]',
      text: 'text-[#5B1123]',
      border: 'border-[#F5D8DE]'
    },
    {
      label: 'Total Orders',
      value: String(summaryStats.totalOrders),
      hint: `Across ${filteredReports.length} days`,
      icon: ShoppingBag,
      bg: 'bg-[#EFF6FF]',
      text: 'text-[#2563EB]',
      border: 'border-[#BFDBFE]'
    },
    {
      label: 'Average Order Value',
      value: formatINR(summaryStats.avgOrderValue),
      hint: 'Avg spend per order',
      icon: TrendingUp,
      bg: 'bg-[#FEF3C7]',
      text: 'text-[#D97706]',
      border: 'border-[#FDE68A]'
    },
    {
      label: 'Total Tax',
      value: formatINR(summaryStats.totalTax),
      hint: '5% GST Collected',
      icon: Receipt,
      bg: 'bg-[#F3E8FF]',
      text: 'text-[#9333EA]',
      border: 'border-[#E9D5FF]'
    },
    {
      label: 'Net Revenue',
      value: formatINR(summaryStats.netRevenue),
      hint: 'Sales after tax',
      icon: Wallet,
      bg: 'bg-[#DCFCE7]',
      text: 'text-[#16A34A]',
      border: 'border-[#BBF7D0]'
    }
  ];

  const totalPages = Math.max(1, Math.ceil(filteredReports.length / itemsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const displayedReports = filteredReports.slice(
    (safePage - 1) * itemsPerPage,
    safePage * itemsPerPage
  );

  const handleSort = (key) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    setPaymentFilter('All');
    setStartDate('');
    setEndDate('');
    setSortConfig({ key: null, direction: 'asc' });
    setOpenDropdown(null);
    setCurrentPage(1);
  };

  // Download PDF for ONE particular date row
  const handleDownloadSingleDatePdf = (report) => {
    const doc = new jsPDF('p', 'mm', 'a4');
    doc.setFillColor(91, 17, 35);
    doc.rect(0, 0, 210, 28, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(16);
    doc.text(`LUNAR Restaurant - Daily Sales Report (${report.date})`, 14, 14);
    doc.setFontSize(9);
    doc.text(`Report ID: ${report.id}   |   Peak Hours: ${report.peakTime}`, 14, 22);

    autoTable(doc, {
      startY: 36,
      head: [['Daily Summary Metric', 'Value']],
      body: [
        ['Report Date', report.date],
        ['Peak Business Hours', report.peakTime],
        ['Total Customers Visited', `${report.customers} Customers`],
        ['Total Orders Completed', `${report.orders} Orders`],
        ['Average Order Value', formatAsciiINR(report.avgOrderValue)],
        ['Discounts Applied', formatAsciiINR(report.discount)],
        ['Total Tax (GST 5%)', formatAsciiINR(report.tax)],
        ['Net Revenue (Excl. Tax)', formatAsciiINR(report.netRevenue)],
        ['Total Sales (Gross)', formatAsciiINR(report.totalSales)]
      ],
      theme: 'grid',
      headStyles: { fillColor: [91, 17, 35], fontSize: 9 },
      styles: { fontSize: 9, cellPadding: 3 }
    });

    autoTable(doc, {
      startY: doc.lastAutoTable.finalY + 8,
      head: [['Order Type Breakdown', 'Net Revenue']],
      body: [
        ['Dine-In', formatAsciiINR(report.orderTypeSplit.dineIn)],
        ['Takeaway', formatAsciiINR(report.orderTypeSplit.takeaway)],
        ['Delivery', formatAsciiINR(report.orderTypeSplit.delivery)]
      ],
      theme: 'striped',
      headStyles: { fillColor: [91, 17, 35], fontSize: 9 },
      styles: { fontSize: 9 }
    });

    autoTable(doc, {
      startY: doc.lastAutoTable.finalY + 8,
      head: [['Payment Method Breakdown', 'Net Revenue']],
      body: [
        ['UPI / Online', formatAsciiINR(report.paymentSplit.upi)],
        ['Credit / Debit Card', formatAsciiINR(report.paymentSplit.card)],
        ['Cash', formatAsciiINR(report.paymentSplit.cash)]
      ],
      theme: 'striped',
      headStyles: { fillColor: [91, 17, 35], fontSize: 9 },
      styles: { fontSize: 9 }
    });

    const slugDate = report.date.toLowerCase().replace(/\s+/g, '-');
    doc.save(`sales-report-${slugDate}.pdf`);
  };

  return (
    <div className="space-y-6 font-['Hanken_Grotesk'] font-hanken animate-in fade-in duration-200">
      {/* Header matching Reference Image */}
      <div className="pt-1">
        <h1 className="text-2xl sm:text-[28px] font-bold text-[#33151C] tracking-tight leading-snug">
          Sales Reports
        </h1>
        <p className="text-xs sm:text-sm font-medium text-[#7A6E71] mt-1">
          Daily customer footfall, order totals, GST tax, net revenue, and date-wise PDF reports.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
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
                <p className="text-[10px] font-semibold text-[#6C5A59] mt-0.5 truncate">
                  {card.hint}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Unified Filters + Sales Report Table matching Reference Image */}
      <div className="bg-white rounded-2xl border border-[#EFE6DE] shadow-2xs overflow-visible">
        {/* Search & Filters */}
        <div className="p-5 pb-4 space-y-3.5">
          {/* Search Input */}
          <div className="relative">
            <Search className="w-4 h-4 text-[#A99B9A] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
              placeholder="Search by report ID, date (e.g. 24 Nov 2026), or peak hours..."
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

          {/* Wide Pill Filter Dropdowns + Reset Button */}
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

              {/* Filter 2: Top Payment Mode */}
              <div className="relative flex-1 min-w-[130px]">
                <button
                  type="button"
                  onClick={() => setOpenDropdown(openDropdown === 'payment' ? null : 'payment')}
                  className={`w-full flex items-center justify-between px-4 sm:px-5 py-2.5 rounded-full border text-xs font-semibold transition-colors cursor-pointer select-none bg-white ${
                    paymentFilter !== 'All'
                      ? 'border-[#5B1123] text-[#5B1123] bg-[#FDF2F4]'
                      : 'border-[#F2D8DE] text-[#33151C] hover:border-[#5B1123]/30'
                  }`}
                >
                  <span className="truncate">{paymentFilter === 'All' ? 'Payment Mode' : paymentFilter}</span>
                  <ChevronDown className="w-3.5 h-3.5 text-[#8B1E3F] shrink-0 ml-2" />
                </button>
                {openDropdown === 'payment' && (
                  <div className="absolute left-0 top-full mt-1.5 w-full min-w-[160px] bg-white border border-[#EFE6DE] rounded-2xl shadow-lg z-30 py-1 text-xs text-[#33151C]">
                    {paymentOptions.map((pm) => (
                      <button
                        key={pm}
                        type="button"
                        onClick={() => { setPaymentFilter(pm); setCurrentPage(1); setOpenDropdown(null); }}
                        className="w-full text-left px-4 py-2 hover:bg-[#FDF2F4] hover:text-[#5B1123] font-medium cursor-pointer"
                      >
                        {pm === 'All' ? 'All Modes' : pm}
                      </button>
                    ))}
                  </div>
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

        {/* Date-wise Sales Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[920px]">
            <thead>
              <tr className="bg-[#FDF2F4] text-[#5B1123] border-y border-[#F5D8DE] text-[11px] font-bold uppercase tracking-wider select-none">
                <th onClick={() => handleSort('id')} className="py-3.5 px-6 whitespace-nowrap cursor-pointer">
                  <div className="flex items-center gap-1.5">
                    <span>REPORT ID</span>
                    <ArrowUpDown size={12} className="text-[#8B1E3F] shrink-0" strokeWidth={2} />
                  </div>
                </th>
                <th onClick={() => handleSort('date')} className="py-3.5 px-4 whitespace-nowrap cursor-pointer">
                  <div className="flex items-center gap-1.5">
                    <span>DATE &amp; PEAK TIME</span>
                    <ArrowUpDown size={12} className="text-[#8B1E3F] shrink-0" strokeWidth={2} />
                  </div>
                </th>
                <th onClick={() => handleSort('customers')} className="py-3.5 px-4 whitespace-nowrap cursor-pointer">
                  <div className="flex items-center gap-1.5">
                    <span>CUSTOMERS</span>
                    <ArrowUpDown size={12} className="text-[#8B1E3F] shrink-0" strokeWidth={2} />
                  </div>
                </th>
                <th onClick={() => handleSort('orders')} className="py-3.5 px-4 whitespace-nowrap cursor-pointer">
                  <div className="flex items-center gap-1.5">
                    <span>TOTAL ORDERS</span>
                    <ArrowUpDown size={12} className="text-[#8B1E3F] shrink-0" strokeWidth={2} />
                  </div>
                </th>
                <th onClick={() => handleSort('avgOrderValue')} className="py-3.5 px-4 whitespace-nowrap cursor-pointer">
                  <div className="flex items-center gap-1.5">
                    <span>AVG ORDER</span>
                    <ArrowUpDown size={12} className="text-[#8B1E3F] shrink-0" strokeWidth={2} />
                  </div>
                </th>
                <th onClick={() => handleSort('tax')} className="py-3.5 px-4 whitespace-nowrap cursor-pointer">
                  <div className="flex items-center gap-1.5">
                    <span>TAX (GST)</span>
                    <ArrowUpDown size={12} className="text-[#8B1E3F] shrink-0" strokeWidth={2} />
                  </div>
                </th>
                <th onClick={() => handleSort('netRevenue')} className="py-3.5 px-4 whitespace-nowrap cursor-pointer">
                  <div className="flex items-center gap-1.5">
                    <span>NET REVENUE</span>
                    <ArrowUpDown size={12} className="text-[#8B1E3F] shrink-0" strokeWidth={2} />
                  </div>
                </th>
                <th onClick={() => handleSort('totalSales')} className="py-3.5 px-4 whitespace-nowrap cursor-pointer">
                  <div className="flex items-center gap-1.5">
                    <span>TOTAL SALES</span>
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
                      <p className="text-[11px] text-[#7A6E71]">{r.peakTime}</p>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#FDF0F3] text-[#8B1E3F] border border-[#F5D8DE]">
                        <Users size={12} />
                        <span>{r.customers}</span>
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-[#2D151E] whitespace-nowrap">
                      {r.orders} Orders
                    </td>
                    <td className="py-3.5 px-4 font-medium text-[#2D151E] whitespace-nowrap">
                      {formatINR(r.avgOrderValue)}
                    </td>
                    <td className="py-3.5 px-4 font-medium text-[#7A6E71] whitespace-nowrap">
                      {formatINR(r.tax)}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-[#16A34A] whitespace-nowrap">
                      {formatINR(r.netRevenue)}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-[#2D151E] whitespace-nowrap">
                      {formatINR(r.totalSales)}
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
                          onClick={() => handleDownloadSingleDatePdf(r)}
                          title={`Download PDF report for ${r.date}`}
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
                  <td colSpan={9} className="py-12 text-center text-xs text-[#7A6E71]">
                    No daily sales reports found matching your selected filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar matching Reference Image */}
        <div className="px-6 py-4 border-t border-[#EFE6DE]/60 flex items-center justify-between">
          <p className="text-xs text-[#7A6E71] font-medium">
            Showing {filteredReports.length > 0 ? (safePage - 1) * itemsPerPage + 1 : 0} - {Math.min(safePage * itemsPerPage, filteredReports.length)} of {filteredReports.length} days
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

      {/* View Daily Sales Report Modal */}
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
                  <p className="text-[11px] text-[#7A6E71]">Daily Sales Report • {viewingReport.peakTime}</p>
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
                  <Clock size={13} /> Peak Hours
                </span>
                <span className="font-semibold text-[#33151C]">{viewingReport.peakTime}</span>
              </div>
              <div className="flex justify-between p-3 rounded-xl bg-[#FAF4F0] border border-[#EFE6DE]">
                <span className="text-[#7A6E71] inline-flex items-center gap-1.5">
                  <Users size={13} /> Total Customers
                </span>
                <span className="font-semibold text-[#33151C]">{viewingReport.customers} Customers</span>
              </div>
              <div className="flex justify-between p-3 rounded-xl bg-[#FAF4F0] border border-[#EFE6DE]">
                <span className="text-[#7A6E71] inline-flex items-center gap-1.5">
                  <ShoppingBag size={13} /> Total Orders
                </span>
                <span className="font-semibold text-[#33151C]">{viewingReport.orders} Orders</span>
              </div>
              <div className="flex justify-between p-3 rounded-xl bg-[#FAF4F0] border border-[#EFE6DE]">
                <span className="text-[#7A6E71]">Average Order Value</span>
                <span className="font-semibold text-[#33151C]">{formatINR(viewingReport.avgOrderValue)}</span>
              </div>
              <div className="flex justify-between p-3 rounded-xl bg-[#FAF4F0] border border-[#EFE6DE]">
                <span className="text-[#7A6E71] inline-flex items-center gap-1.5">
                  <UtensilsCrossed size={13} /> Order Type Split
                </span>
                <span className="font-semibold text-[#33151C]">
                  Dine-In {formatINR(viewingReport.orderTypeSplit.dineIn)} • Takeaway {formatINR(viewingReport.orderTypeSplit.takeaway)} • Delivery {formatINR(viewingReport.orderTypeSplit.delivery)}
                </span>
              </div>
              <div className="flex justify-between p-3 rounded-xl bg-[#FAF4F0] border border-[#EFE6DE]">
                <span className="text-[#7A6E71] inline-flex items-center gap-1.5">
                  <CreditCard size={13} /> Payment Split
                </span>
                <span className="font-semibold text-[#33151C]">
                  UPI {formatINR(viewingReport.paymentSplit.upi)} • Card {formatINR(viewingReport.paymentSplit.card)} • Cash {formatINR(viewingReport.paymentSplit.cash)}
                </span>
              </div>
              <div className="flex justify-between p-3 rounded-xl bg-[#FAF4F0] border border-[#EFE6DE]">
                <span className="text-[#7A6E71]">Discounts Given</span>
                <span className="font-semibold text-[#DC2626]">{formatINR(viewingReport.discount)}</span>
              </div>
              <div className="flex justify-between p-3 rounded-xl bg-[#FAF4F0] border border-[#EFE6DE]">
                <span className="text-[#7A6E71]">Total Tax (GST 5%)</span>
                <span className="font-semibold text-[#33151C]">{formatINR(viewingReport.tax)}</span>
              </div>
              <div className="flex justify-between p-3 rounded-xl bg-[#F0FDF4] border border-[#BBF7D0]">
                <span className="font-bold text-[#15803D]">Net Revenue</span>
                <span className="font-bold text-[#16A34A]">{formatINR(viewingReport.netRevenue)}</span>
              </div>
              <div className="flex justify-between p-3 rounded-xl bg-[#FDF2F4] border border-[#F5D8DE]">
                <span className="font-bold text-[#5B1123]">Total Sales</span>
                <span className="font-bold text-[#5B1123]">{formatINR(viewingReport.totalSales)}</span>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => handleDownloadSingleDatePdf(viewingReport)}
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

export default SalesReportsAdmin;
