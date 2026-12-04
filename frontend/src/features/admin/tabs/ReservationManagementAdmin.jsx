import React, { useState, useMemo, useRef, useEffect } from 'react';
import DateRangePopover, {
  formatDateRangeLabel,
  matchesDateRange
} from '../../../components/common/DateRangeFilter';
import { 
  Search, 
  ChevronDown, 
  RotateCcw, 
  X, 
  CheckCircle2, 
  Calendar, 
  CalendarDays,
  UserCheck, 
  Clock, 
  Users, 
  User, 
  Phone, 
  MapPin, 
  ChevronLeft, 
  ChevronRight, 
  Printer,
  Sparkles
} from 'lucide-react';

export const ReservationManagementAdmin = () => {
  // -----------------------------------------------------------
  // FILTER & SEARCH STATES
  // -----------------------------------------------------------
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [diningAreaFilter, setDiningAreaFilter] = useState('All');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [guestsFilter, setGuestsFilter] = useState('All');
  const [activeMetricFilter, setActiveMetricFilter] = useState('All');

  // Dropdown open/close states
  const [openDropdown, setOpenDropdown] = useState(null); // 'status' | 'area' | 'date' | 'guests' | null
  const filterControlsRef = useRef(null);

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

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);

  // Modal State for View Details
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);

  // -----------------------------------------------------------
  // 8 RESERVATIONS DATA MATCHING IMAGE 1 EXACTLY
  // -----------------------------------------------------------
  const [reservationsList, setReservationsList] = useState([
    {
      id: 'RES-4192',
      customer: 'Rahul Mehta',
      contact: '+91 98765 43210',
      dateTime: 'Nov 24, 7:30 PM',
      dateOnly: 'Nov 24, 2026',
      timeOnly: '7:30 PM',
      guests: 4,
      diningArea: 'Indoor',
      status: 'Confirmed',
      table: 'T03',
      paymentMethod: 'UPI / Online',
      paymentStatus: 'Paid',
      specialRequests: 'Window side table preferred, Anniversary dinner.'
    },
    {
      id: 'RES-4193',
      customer: 'Priya Sharma',
      contact: '+91 91234 56789',
      dateTime: 'Nov 24, 8:00 PM',
      dateOnly: 'Nov 24, 2026',
      timeOnly: '8:00 PM',
      guests: 2,
      diningArea: 'Outdoor',
      status: 'Upcoming',
      table: 'T07',
      paymentMethod: 'Credit Card',
      paymentStatus: 'Paid',
      specialRequests: 'Quiet romantic table, outdoor patio garden.'
    },
    {
      id: 'RES-4194',
      customer: 'Amit Verma',
      contact: '+91 99876 54321',
      dateTime: 'Nov 24, 8:30 PM',
      dateOnly: 'Nov 24, 2026',
      timeOnly: '8:30 PM',
      guests: 6,
      diningArea: 'Indoor',
      status: 'Confirmed',
      table: 'T10',
      paymentMethod: 'UPI / Online',
      paymentStatus: 'Paid',
      specialRequests: 'Family get-together, require high chair for toddler.'
    },
    {
      id: 'RES-4195',
      customer: 'Sneha Reddy',
      contact: '+91 97654 32109',
      dateTime: 'Nov 24, 9:00 PM',
      dateOnly: 'Nov 24, 2026',
      timeOnly: '9:00 PM',
      guests: 4,
      diningArea: 'Indoor',
      status: 'Checked-In',
      table: 'T14',
      paymentMethod: 'Debit Card',
      paymentStatus: 'Paid',
      specialRequests: 'Guest party seated, beverage service initiated.'
    },
    {
      id: 'RES-4196',
      customer: 'David Kim',
      contact: '+91 93456 78901',
      dateTime: 'Nov 24, 9:15 PM',
      dateOnly: 'Nov 24, 2026',
      timeOnly: '9:15 PM',
      guests: 3,
      diningArea: 'Outdoor',
      status: 'Pending',
      table: 'T12',
      paymentMethod: 'Pay at Venue',
      paymentStatus: 'Pending',
      specialRequests: 'Awaiting host phone verification.'
    },
    {
      id: 'RES-4197',
      customer: 'Sophie Parker',
      contact: '+91 98712 34567',
      dateTime: 'Nov 25, 7:00 PM',
      dateOnly: 'Nov 25, 2026',
      timeOnly: '7:00 PM',
      guests: 5,
      diningArea: 'Outdoor',
      status: 'Upcoming',
      table: 'T05',
      paymentMethod: 'Credit Card',
      paymentStatus: 'Paid',
      specialRequests: 'Corporate client dinner, pre-arranged chef tasting menu.'
    },
    {
      id: 'RES-4198',
      customer: 'Michael Jones',
      contact: '+91 96543 21098',
      dateTime: 'Nov 25, 7:30 PM',
      dateOnly: 'Nov 25, 2026',
      timeOnly: '7:30 PM',
      guests: 4,
      diningArea: 'Indoor',
      status: 'Upcoming',
      table: 'T08',
      paymentMethod: 'Cash',
      paymentStatus: 'Pending',
      specialRequests: 'Celebration cake requested at end of meal.'
    },
    {
      id: 'RES-4199',
      customer: 'Lisa Daniel',
      contact: '+91 94321 67890',
      dateTime: 'Nov 25, 8:00 PM',
      dateOnly: 'Nov 25, 2026',
      timeOnly: '8:00 PM',
      guests: 2,
      diningArea: 'Outdoor',
      status: 'Confirmed',
      table: 'T06',
      paymentMethod: 'UPI / Online',
      paymentStatus: 'Paid',
      specialRequests: 'Outdoor gazebo seating.'
    }
  ]);

  // -----------------------------------------------------------
  // 4 TOP METRIC CARDS MATCHING IMAGE 1 EXACTLY
  // Total Reservations: 32
  // Upcoming Reservations: 18
  // Checked-in Guests: 10
  // Pending Confirmations: 4
  // -----------------------------------------------------------
  const metricCards = [
    {
      key: 'All',
      label: 'Total Reservations',
      count: '32',
      icon: CalendarDays,
      bg: 'bg-[#FDF2F4]',
      text: 'text-[#5B1123]',
      border: 'border-[#F5D8DE]'
    },
    {
      key: 'Upcoming',
      label: 'Upcoming Reservations',
      count: '18',
      icon: Calendar,
      bg: 'bg-[#DCFCE7]',
      text: 'text-[#16A34A]',
      border: 'border-[#BBF7D0]'
    },
    {
      key: 'Checked-In',
      label: 'Checked-in Guests',
      count: '10',
      icon: Users,
      bg: 'bg-[#E0F2FE]',
      text: 'text-[#0284C7]',
      border: 'border-[#BAE6FD]'
    },
    {
      key: 'Pending',
      label: 'Pending Confirmations',
      count: '4',
      icon: Clock,
      bg: 'bg-[#FEF3C7]',
      text: 'text-[#D97706]',
      border: 'border-[#FDE68A]'
    }
  ];

  // -----------------------------------------------------------
  // FILTERING LOGIC
  // -----------------------------------------------------------
  const filteredReservations = useMemo(() => {
    return reservationsList.filter(item => {
      // 1. Metric card click filter
      if (activeMetricFilter === 'Upcoming' && item.status !== 'Upcoming') return false;
      if (activeMetricFilter === 'Checked-In' && item.status !== 'Checked-In') return false;
      if (activeMetricFilter === 'Pending' && item.status !== 'Pending') return false;

      // 2. Status dropdown
      if (statusFilter !== 'All' && item.status !== statusFilter) return false;

      // 3. Dining Area dropdown
      if (diningAreaFilter !== 'All' && item.diningArea !== diningAreaFilter) return false;

      // 4. Date range dropdown (Starting Date - End Date)
      if (!matchesDateRange(item.dateOnly || item.dateTime, startDate, endDate)) return false;

      // 5. Number of Guests dropdown
      if (guestsFilter === '1-2' && item.guests > 2) return false;
      if (guestsFilter === '3-4' && (item.guests < 3 || item.guests > 4)) return false;
      if (guestsFilter === '5+' && item.guests < 5) return false;

      // 6. Search input
      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase();
        const matchId = item.id.toLowerCase().includes(query);
        const matchCustomer = item.customer.toLowerCase().includes(query);
        const matchContact = item.contact.toLowerCase().includes(query);
        const matchTable = item.table.toLowerCase().includes(query);
        if (!matchId && !matchCustomer && !matchContact && !matchTable) return false;
      }

      return true;
    });
  }, [reservationsList, activeMetricFilter, statusFilter, diningAreaFilter, startDate, endDate, guestsFilter, searchTerm]);

  // -----------------------------------------------------------
  // RESET ALL FILTERS
  // -----------------------------------------------------------
  const handleResetFilters = () => {
    setSearchTerm('');
    setStatusFilter('All');
    setDiningAreaFilter('All');
    setStartDate('');
    setEndDate('');
    setGuestsFilter('All');
    setActiveMetricFilter('All');
    setOpenDropdown(null);
  };

  const handleViewBooking = (booking) => {
    setSelectedBooking(booking);
    setDetailsModalOpen(true);
  };

  const updateBookingStatus = (bookingId, newStatus) => {
    setReservationsList(prev => prev.map(b => b.id === bookingId ? { ...b, status: newStatus } : b));
    if (selectedBooking && selectedBooking.id === bookingId) {
      setSelectedBooking(prev => ({ ...prev, status: newStatus }));
    }
  };

  const renderPaymentStatusBadge = (paymentStatus) => {
    if (paymentStatus === 'Paid') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#E6F8EF] text-[#16A34A] border border-[#BBF7D0]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A]" />
          <span>Paid</span>
        </span>
      );
    }
    if (paymentStatus === 'Pending') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#FEF3C7] text-[#D97706] border border-[#FDE68A]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#D97706]" />
          <span>Pending</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#FEE2E2] text-[#DC2626] border border-[#FECACA]">
        <span className="w-1.5 h-1.5 rounded-full bg-[#DC2626]" />
        <span>{paymentStatus || 'Unpaid'}</span>
      </span>
    );
  };

  // Status Badge Helper matching Image 1
  const renderStatusBadge = (status) => {
    switch (status) {
      case 'Confirmed':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#E6F8EF] text-[#16A34A] border border-[#BBF7D0]">
            <CheckCircle2 size={13} className="text-[#16A34A]" />
            <span>Confirmed</span>
          </span>
        );
      case 'Upcoming':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#E0F2FE] text-[#0284C7] border border-[#BAE6FD]">
            <Calendar size={13} className="text-[#0284C7]" />
            <span>Upcoming</span>
          </span>
        );
      case 'Checked-In':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#F3E8FF] text-[#9333EA] border border-[#E9D5FF]">
            <UserCheck size={13} className="text-[#9333EA]" />
            <span>Checked-In</span>
          </span>
        );
      case 'Pending':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#FEF3C7] text-[#D97706] border border-[#FDE68A]">
            <Clock size={13} className="text-[#D97706]" />
            <span>Pending</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#FDF2F4] text-[#5B1123] border border-[#EFE6DE]">
            <span>{status}</span>
          </span>
        );
    }
  };

  return (
    <div className="space-y-6 font-['Hanken_Grotesk'] font-hanken">
      
      {/* 
        ========================================================
        1. PAGE HEADER
        - "Reservation Management"
        - "Create, manage and track restaurant reservations."
        ========================================================
      */}
      <div className="pt-1">
        <h1 className="text-2xl sm:text-[28px] font-bold text-[#33151C] tracking-tight leading-snug">
          Reservation Management
        </h1>
        <p className="text-xs sm:text-sm font-medium text-[#6C5A59] mt-1">
          Create, manage and track restaurant reservations.
        </p>
      </div>

      {/* 
        ========================================================
        2. TOP 4 METRIC CARDS (MATCHING IMAGE 1 EXACTLY)
        - Total Reservations: 32
        - Upcoming Reservations: 18
        - Checked-in Guests: 10
        - Pending Confirmations: 4
        ========================================================
      */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {metricCards.map((card) => {
          const Icon = card.icon;
          const isSelected = activeMetricFilter === card.key;

          return (
            <div
              key={card.key}
              onClick={() => setActiveMetricFilter(isSelected ? 'All' : card.key)}
              className={`bg-white rounded-2xl border p-4 shadow-xs flex items-center gap-3.5 transition-all cursor-pointer select-none ${
                isSelected 
                  ? 'border-[#5B1123] ring-2 ring-[#5B1123]/20 shadow-sm -translate-y-0.5' 
                  : 'border-[#EFE6DE] hover:border-[#5B1123]/30 hover:-translate-y-0.5'
              }`}
            >
              <div className={`w-9 h-9 rounded-full ${card.bg} ${card.text} flex items-center justify-center shrink-0 shadow-2xs`}>
                <Icon className="w-4 h-4 stroke-[2.2]" />
              </div>
              <div>
                <p className="text-[11px] font-medium text-[#6C5A59] leading-none">
                  {card.label}
                </p>
                <h3 className="text-xl sm:text-2xl font-bold text-[#33151C] mt-1 leading-tight tracking-tight">
                  {card.count}
                </h3>
              </div>
            </div>
          );
        })}
      </div>

      {/* 
        ========================================================
        3. UNIFIED RESERVATION CONTAINER CARD (MATCHING IMAGE 1)
        - Full-width Search Input on top
        - Dropdown Filter Row: Reservation Status, Dining Area, Date, Guests, Reset
        - Table: Soft Pink Header (#FDF2F4) with Uppercase Burgundy Labels
        - Bottom: Pagination (Showing 1 - 8 of 32 reservations)
        ========================================================
      */}
      <div className="bg-white rounded-2xl border border-[#EFE6DE] shadow-xs overflow-visible">
        
        {/* Top: Search & Filter Controls Area */}
        <div className="p-4 sm:p-5 space-y-3.5">
          
          {/* Row 1: Full-width Search Input */}
          <div className="relative w-full">
            <Search className="w-4 h-4 text-[#A99B9A] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by Booking ID, Customer Name or Phone..."
              className="w-full pl-9 pr-8 py-2 rounded-xl border border-[#EFE6DE] bg-white text-xs text-[#33151C] placeholder-[#A99B9A] focus:outline-none focus:border-[#5B1123]/50 focus:ring-1 focus:ring-[#5B1123]/20 transition-all font-medium shadow-2xs"
            />
            {searchTerm && (
              <button 
                type="button" 
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* Row 2: Filter Dropdowns + Reset Button (Flexibly filling width with zero blank space) */}
          <div ref={filterControlsRef} className="flex flex-wrap lg:flex-nowrap items-center gap-3 justify-between w-full">
            
            <div className="flex flex-wrap lg:flex-nowrap items-center gap-2.5 sm:gap-3 flex-1 min-w-0">
              
              {/* Dropdown 1: Reservation Status */}
              <div className="relative flex-1 min-w-[140px]">
                <button
                  type="button"
                  onClick={() => setOpenDropdown(openDropdown === 'status' ? null : 'status')}
                  className={`w-full flex items-center justify-between px-4 sm:px-5 py-2.5 rounded-full border text-xs font-semibold transition-colors cursor-pointer select-none bg-white ${
                    statusFilter !== 'All' 
                      ? 'border-[#5B1123] text-[#5B1123] bg-[#FDF2F4]' 
                      : 'border-[#F2D8DE] text-[#33151C] hover:border-[#5B1123]/30'
                  }`}
                >
                  <span className="truncate">{statusFilter === 'All' ? 'Reservation Status' : statusFilter}</span>
                  <ChevronDown className="w-3.5 h-3.5 text-[#8B1E3F] shrink-0 ml-2" />
                </button>
                {openDropdown === 'status' && (
                  <div className="absolute left-0 top-full mt-1.5 w-full min-w-[170px] bg-white border border-[#EFE6DE] rounded-2xl shadow-lg z-20 py-1 text-xs text-[#33151C] animate-in fade-in duration-100">
                    {['All', 'Confirmed', 'Upcoming', 'Checked-In', 'Pending'].map(st => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => { setStatusFilter(st); setOpenDropdown(null); }}
                        className="w-full text-left px-4 py-2 hover:bg-[#FDF2F4] hover:text-[#5B1123] font-medium cursor-pointer"
                      >
                        {st === 'All' ? 'All Statuses' : st}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Dropdown 2: Dining Area */}
              <div className="relative flex-1 min-w-[120px]">
                <button
                  type="button"
                  onClick={() => setOpenDropdown(openDropdown === 'area' ? null : 'area')}
                  className={`w-full flex items-center justify-between px-4 sm:px-5 py-2.5 rounded-full border text-xs font-semibold transition-colors cursor-pointer select-none bg-white ${
                    diningAreaFilter !== 'All' 
                      ? 'border-[#5B1123] text-[#5B1123] bg-[#FDF2F4]' 
                      : 'border-[#F2D8DE] text-[#33151C] hover:border-[#5B1123]/30'
                  }`}
                >
                  <span className="truncate">{diningAreaFilter === 'All' ? 'Dining Area' : diningAreaFilter}</span>
                  <ChevronDown className="w-3.5 h-3.5 text-[#8B1E3F] shrink-0 ml-2" />
                </button>
                {openDropdown === 'area' && (
                  <div className="absolute left-0 top-full mt-1.5 w-full min-w-[160px] bg-white border border-[#EFE6DE] rounded-2xl shadow-lg z-20 py-1 text-xs text-[#33151C] animate-in fade-in duration-100">
                    {['All', 'Indoor', 'Outdoor'].map(ar => (
                      <button
                        key={ar}
                        type="button"
                        onClick={() => { setDiningAreaFilter(ar); setOpenDropdown(null); }}
                        className="w-full text-left px-4 py-2 hover:bg-[#FDF2F4] hover:text-[#5B1123] font-medium cursor-pointer"
                      >
                        {ar === 'All' ? 'All Areas' : ar}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Dropdown 3: Date Filter (Starting Date & End Date) */}
              <div className="relative flex-1 min-w-[140px]">
                <button
                  type="button"
                  onClick={() => setOpenDropdown(openDropdown === 'date' ? null : 'date')}
                  className={`w-full flex items-center justify-between px-4 sm:px-5 py-2.5 rounded-full border text-xs font-semibold transition-colors cursor-pointer select-none bg-white ${
                    startDate || endDate
                      ? 'border-[#5B1123] text-[#5B1123] bg-[#FDF2F4]' 
                      : 'border-[#F2D8DE] text-[#33151C] hover:border-[#5B1123]/30'
                  }`}
                >
                  <div className="flex items-center gap-1.5 truncate">
                    <Calendar size={13} className="text-[#8B1E3F] shrink-0" />
                    <span className="truncate">{formatDateRangeLabel({ startDate, endDate, defaultLabel: 'Date Filter' })}</span>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-[#8B1E3F] shrink-0 ml-2" />
                </button>
                {openDropdown === 'date' && (
                  <DateRangePopover
                    startDate={startDate}
                    endDate={endDate}
                    onStartDateChange={setStartDate}
                    onEndDateChange={setEndDate}
                    onClear={() => { setStartDate(''); setEndDate(''); }}
                    onApply={() => setOpenDropdown(null)}
                    onAllDates={() => { setStartDate(''); setEndDate(''); setOpenDropdown(null); }}
                    alignClass="left-0"
                  />
                )}
              </div>

              {/* Dropdown 4: Number of Guests */}
              <div className="relative flex-1 min-w-[140px]">
                <button
                  type="button"
                  onClick={() => setOpenDropdown(openDropdown === 'guests' ? null : 'guests')}
                  className={`w-full flex items-center justify-between px-4 sm:px-5 py-2.5 rounded-full border text-xs font-semibold transition-colors cursor-pointer select-none bg-white ${
                    guestsFilter !== 'All' 
                      ? 'border-[#5B1123] text-[#5B1123] bg-[#FDF2F4]' 
                      : 'border-[#F2D8DE] text-[#33151C] hover:border-[#5B1123]/30'
                  }`}
                >
                  <span className="truncate">{guestsFilter === 'All' ? 'Number of Guests' : `${guestsFilter} Guests`}</span>
                  <ChevronDown className="w-3.5 h-3.5 text-[#8B1E3F] shrink-0 ml-2" />
                </button>
                {openDropdown === 'guests' && (
                  <div className="absolute left-0 top-full mt-1.5 w-full min-w-[170px] bg-white border border-[#EFE6DE] rounded-2xl shadow-lg z-20 py-1 text-xs text-[#33151C] animate-in fade-in duration-100">
                    {[
                      { key: 'All', label: 'All Guests' },
                      { key: '1-2', label: '1 - 2 Guests' },
                      { key: '3-4', label: '3 - 4 Guests' },
                      { key: '5+', label: '5+ Guests' }
                    ].map(g => (
                      <button
                        key={g.key}
                        type="button"
                        onClick={() => { setGuestsFilter(g.key); setOpenDropdown(null); }}
                        className="w-full text-left px-4 py-2 hover:bg-[#FDF2F4] hover:text-[#5B1123] font-medium cursor-pointer"
                      >
                        {g.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

            </div>

            {/* Reset Button (Matching Image 1: [ 🔄 Reset ]) */}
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

        {/* 
          ========================================================
          TABLE AREA WITH 12 COLUMNS MATCHING IMAGE 1 FORMAT
          - Booking ID
          - Customer Name
          - Contact Number
          - Booking Date
          - Booking Time
          - No. of Guests
          - Dining Type
          - Table Number
          - Booking Status
          - Payment Method
          - Payment Status
          - Action
          ========================================================
        */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[1220px]">
            
            {/* Table Header Row: Soft Pink Background (#FDF2F4) & Burgundy Title Case Labels */}
            <thead>
              <tr className="bg-[#FDF2F4] text-[#5B1123] border-y border-[#EFE6DE] text-[11px] font-bold tracking-wide select-none">
                <th className="py-3.5 px-5 whitespace-nowrap">Booking ID</th>
                <th className="py-3.5 px-4 whitespace-nowrap">Customer Name</th>
                <th className="py-3.5 px-4 whitespace-nowrap">Contact Number</th>
                <th className="py-3.5 px-4 whitespace-nowrap">Booking Date</th>
                <th className="py-3.5 px-4 whitespace-nowrap">Booking Time</th>
                <th className="py-3.5 px-4 text-center whitespace-nowrap">No. of Guests</th>
                <th className="py-3.5 px-4 whitespace-nowrap">Dining Type</th>
                <th className="py-3.5 px-4 text-center whitespace-nowrap">Table Number</th>
                <th className="py-3.5 px-4 whitespace-nowrap">Booking Status</th>
                <th className="py-3.5 px-4 whitespace-nowrap">Payment Method</th>
                <th className="py-3.5 px-4 whitespace-nowrap">Payment Status</th>
                <th className="py-3.5 px-5 text-center whitespace-nowrap">Action</th>
              </tr>
            </thead>

            {/* Table Body Rows */}
            <tbody className="divide-y divide-[#EFE6DE]/60 text-xs">
              {filteredReservations.length > 0 ? (
                filteredReservations.map((booking) => (
                  <tr 
                    key={booking.id} 
                    className="hover:bg-[#FAF4F0]/60 transition-colors"
                  >
                    {/* Booking ID */}
                    <td className="py-3.5 px-5 font-semibold text-[#33151C] whitespace-nowrap">
                      {booking.id}
                    </td>

                    {/* Customer Name */}
                    <td className="py-3.5 px-4 font-semibold text-[#33151C] whitespace-nowrap">
                      {booking.customer}
                    </td>

                    {/* Contact Number */}
                    <td className="py-3.5 px-4 font-medium text-[#6C5A59] whitespace-nowrap">
                      {booking.contact}
                    </td>

                    {/* Booking Date */}
                    <td className="py-3.5 px-4 font-medium text-[#33151C] whitespace-nowrap">
                      {booking.dateOnly}
                    </td>

                    {/* Booking Time */}
                    <td className="py-3.5 px-4 font-medium text-[#33151C] whitespace-nowrap">
                      {booking.timeOnly}
                    </td>

                    {/* No. of Guests */}
                    <td className="py-3.5 px-4 text-center font-medium text-[#33151C] whitespace-nowrap">
                      {booking.guests}
                    </td>

                    {/* Dining Type */}
                    <td className="py-3.5 px-4 font-medium text-[#33151C] whitespace-nowrap">
                      {booking.diningArea}
                    </td>

                    {/* Table Number */}
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      <span className="inline-flex items-center justify-center px-2.5 py-0.5 rounded-lg bg-[#FDF2F4] text-[#5B1123] border border-[#F5D8DE] font-bold text-[11px]">
                        {booking.table}
                      </span>
                    </td>

                    {/* Booking Status */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {renderStatusBadge(booking.status)}
                    </td>

                    {/* Payment Method */}
                    <td className="py-3.5 px-4 font-medium text-[#33151C] whitespace-nowrap">
                      {booking.paymentMethod}
                    </td>

                    {/* Payment Status */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {renderPaymentStatusBadge(booking.paymentStatus)}
                    </td>

                    {/* Action: View Pill Button */}
                    <td className="py-3.5 px-5 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center">
                        <button
                          type="button"
                          onClick={() => handleViewBooking(booking)}
                          className="px-4 py-1 rounded-full border border-[#EFE6DE] bg-white text-xs font-semibold text-[#33151C] hover:bg-[#FDF2F4] hover:text-[#5B1123] transition-colors cursor-pointer shadow-2xs"
                        >
                          View
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={12} className="py-12 text-center text-[#6C5A59] text-xs">
                    No reservations match your current filter criteria.
                  </td>
                </tr>
              )}
            </tbody>

          </table>
        </div>

        {/* 
          ========================================================
          PAGINATION BAR (MATCHING IMAGE 1)
          - "Showing 1 - 8 of 32 reservations"
          - < 1 2 3 4 >
          ========================================================
        */}
        <div className="p-4 sm:p-5 border-t border-[#EFE6DE] flex flex-wrap items-center justify-between gap-4 text-xs select-none">
          
          <div className="text-[#6C5A59] font-medium">
            Showing 1 - 8 of 32 reservations
          </div>

          <div className="flex items-center gap-1.5">
            {/* Prev button */}
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              className="w-8 h-8 rounded-lg border border-[#EFE6DE] bg-white text-[#6C5A59] hover:bg-[#FDF2F4] hover:text-[#5B1123] disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition-colors cursor-pointer shadow-2xs"
            >
              <ChevronLeft size={14} />
            </button>

            {/* Page 1 (Active) */}
            <button
              type="button"
              onClick={() => setCurrentPage(1)}
              className={`w-8 h-8 rounded-lg font-bold text-xs flex items-center justify-center transition-colors cursor-pointer shadow-2xs ${
                currentPage === 1
                  ? 'bg-[#5B1123] text-white'
                  : 'bg-white border border-[#EFE6DE] text-[#6C5A59] hover:bg-[#FDF2F4]'
              }`}
            >
              1
            </button>

            {/* Page 2 */}
            <button
              type="button"
              onClick={() => setCurrentPage(2)}
              className={`w-8 h-8 rounded-lg font-medium text-xs flex items-center justify-center transition-colors cursor-pointer shadow-2xs ${
                currentPage === 2
                  ? 'bg-[#5B1123] text-white font-bold'
                  : 'bg-white border border-[#EFE6DE] text-[#6C5A59] hover:bg-[#FDF2F4]'
              }`}
            >
              2
            </button>

            {/* Page 3 */}
            <button
              type="button"
              onClick={() => setCurrentPage(3)}
              className={`w-8 h-8 rounded-lg font-medium text-xs flex items-center justify-center transition-colors cursor-pointer shadow-2xs ${
                currentPage === 3
                  ? 'bg-[#5B1123] text-white font-bold'
                  : 'bg-white border border-[#EFE6DE] text-[#6C5A59] hover:bg-[#FDF2F4]'
              }`}
            >
              3
            </button>

            {/* Page 4 */}
            <button
              type="button"
              onClick={() => setCurrentPage(4)}
              className={`w-8 h-8 rounded-lg font-medium text-xs flex items-center justify-center transition-colors cursor-pointer shadow-2xs ${
                currentPage === 4
                  ? 'bg-[#5B1123] text-white font-bold'
                  : 'bg-white border border-[#EFE6DE] text-[#6C5A59] hover:bg-[#FDF2F4]'
              }`}
            >
              4
            </button>

            {/* Next button */}
            <button
              type="button"
              disabled={currentPage === 4}
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, 4))}
              className="w-8 h-8 rounded-lg border border-[#EFE6DE] bg-white text-[#6C5A59] hover:bg-[#FDF2F4] hover:text-[#5B1123] disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition-colors cursor-pointer shadow-2xs"
            >
              <ChevronRight size={14} />
            </button>
          </div>

        </div>

      </div>

      {/* 
        ========================================================
        4. VIEW RESERVATION DETAILS MODAL
        ========================================================
      */}
      {detailsModalOpen && selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-2xs p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl border border-[#EFE6DE] shadow-2xl max-w-lg w-full overflow-hidden animate-in zoom-in-95 duration-150">
            
            {/* Modal Header */}
            <div className="bg-[#5B1123] text-white px-6 py-4 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-medium text-white/80">Reservation Details</span>
                <h3 className="text-xl font-bold tracking-tight">{selectedBooking.id}</h3>
              </div>
              <button
                type="button"
                onClick={() => setDetailsModalOpen(false)}
                className="p-1 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 space-y-4 text-xs text-[#33151C]">
              
              {/* Meta Row */}
              <div className="grid grid-cols-3 gap-3 p-3.5 rounded-2xl bg-[#FAF4F0] border border-[#EFE6DE]">
                <div>
                  <p className="text-[10px] uppercase font-bold text-[#6C5A59]">Status</p>
                  <div className="mt-1">{renderStatusBadge(selectedBooking.status)}</div>
                </div>
                <div>
                  <p className="text-[10px] uppercase font-bold text-[#6C5A59]">Party Size</p>
                  <p className="text-sm font-bold text-[#33151C] mt-0.5">{selectedBooking.guests} Guests</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase font-bold text-[#6C5A59]">Dining Area</p>
                  <p className="text-sm font-bold text-[#5B1123] mt-0.5">{selectedBooking.diningArea}</p>
                </div>
              </div>

              {/* Guest Profile Card */}
              <div className="p-3.5 rounded-2xl border border-[#EFE6DE] space-y-2">
                <p className="text-[11px] font-bold text-[#6C5A59] uppercase tracking-wide">Guest Details</p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <User size={15} className="text-[#5B1123]" />
                    <span className="font-bold text-sm text-[#33151C]">{selectedBooking.customer}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[#6C5A59]">
                    <Phone size={13} />
                    <span>{selectedBooking.contact}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-[#6C5A59] pt-1">
                  <Clock size={13} />
                  <span>Scheduled Time: <strong className="text-[#33151C]">{selectedBooking.dateOnly} • {selectedBooking.timeOnly}</strong></span>
                </div>
                <div className="flex items-center gap-2 text-[#6C5A59]">
                  <MapPin size={13} />
                  <span>Allocated Table: <strong className="text-[#5B1123]">{selectedBooking.table} ({selectedBooking.diningArea})</strong></span>
                </div>
                <div className="flex items-center justify-between pt-1 border-t border-[#EFE6DE]/70">
                  <span className="text-[#6C5A59]">
                    Payment: <strong className="text-[#33151C]">{selectedBooking.paymentMethod}</strong>
                  </span>
                  {renderPaymentStatusBadge(selectedBooking.paymentStatus)}
                </div>
              </div>

              {/* Special Requests */}
              <div className="p-3.5 rounded-2xl border border-[#EFE6DE] bg-[#FDF2F4]/50 space-y-1">
                <p className="text-[11px] font-bold text-[#5B1123] uppercase tracking-wide flex items-center gap-1.5">
                  <Sparkles size={13} />
                  <span>Special Requests & Guest Notes</span>
                </p>
                <p className="text-xs text-[#33151C] italic">
                  "{selectedBooking.specialRequests}"
                </p>
              </div>

              {/* Action Buttons inside Modal */}
              <div className="pt-1">
                <p className="text-[11px] font-bold text-[#6C5A59] uppercase tracking-wide mb-2">Update Reservation Status</p>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => updateBookingStatus(selectedBooking.id, 'Confirmed')}
                    className={`py-2 px-2 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                      selectedBooking.status === 'Confirmed'
                        ? 'bg-[#16A34A] text-white border-[#16A34A] shadow-xs'
                        : 'bg-white border-[#BBF7D0] text-[#16A34A] hover:bg-[#E6F8EF]'
                    }`}
                  >
                    Confirm Booking
                  </button>
                  <button
                    type="button"
                    onClick={() => updateBookingStatus(selectedBooking.id, 'Checked-In')}
                    className={`py-2 px-2 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                      selectedBooking.status === 'Checked-In'
                        ? 'bg-[#9333EA] text-white border-[#9333EA] shadow-xs'
                        : 'bg-white border-[#E9D5FF] text-[#9333EA] hover:bg-[#F3E8FF]'
                    }`}
                  >
                    Check-In Guest
                  </button>
                  <button
                    type="button"
                    onClick={() => updateBookingStatus(selectedBooking.id, 'Pending')}
                    className={`py-2 px-2 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                      selectedBooking.status === 'Pending'
                        ? 'bg-[#D97706] text-white border-[#D97706] shadow-xs'
                        : 'bg-white border-[#FDE68A] text-[#D97706] hover:bg-[#FEF3C7]'
                    }`}
                  >
                    Set Pending
                  </button>
                </div>
              </div>

            </div>

            {/* Modal Footer */}
            <div className="bg-[#FAF4F0] px-6 py-3.5 border-t border-[#EFE6DE] flex items-center justify-between">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex items-center gap-2 px-4 py-2 rounded-xl border border-[#EFE6DE] bg-white text-xs font-semibold text-[#33151C] hover:bg-[#FDF2F4] transition-colors cursor-pointer"
              >
                <Printer size={14} className="text-[#5B1123]" />
                <span>Print Slip</span>
              </button>

              <button
                type="button"
                onClick={() => setDetailsModalOpen(false)}
                className="px-5 py-2 rounded-xl bg-[#5B1123] text-white text-xs font-semibold hover:bg-[#8B1E3F] transition-colors cursor-pointer shadow-xs"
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

export default ReservationManagementAdmin;

