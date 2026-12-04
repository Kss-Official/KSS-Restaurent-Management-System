import React, { useState } from 'react';
import { useAppStore } from '../../../store/store';
import { 
  Receipt,
  Calendar,
  DollarSign, 
  Armchair, 
  Plus,
  ChevronDown, 
  ChevronRight, 
  BookOpen,
  CalendarDays,
  UtensilsCrossed,
  X,
  CheckCircle2,
  Table as TableIcon
} from 'lucide-react';

export const AdminDashboard = ({ onNavigateTab }) => {
  const { orders = [], tables = [], bookings = [] } = useAppStore();

  const [revenueRange, setRevenueRange] = useState('7days');
  const [revenueDropdownOpen, setRevenueDropdownOpen] = useState(false);

  // Quick Action Modal States
  const [createOrderModalOpen, setCreateOrderModalOpen] = useState(false);
  const [addReservationModalOpen, setAddReservationModalOpen] = useState(false);
  const [addFoodItemModalOpen, setAddFoodItemModalOpen] = useState(false);
  const [addTableModalOpen, setAddTableModalOpen] = useState(false);

  // Helper to generate unique order ID matching exact POS format (e.g. ORD-T02-0443)
  const generateOrderId = (table = 'T01', timeStr = '') => {
    let cleanTime = '1200';
    if (timeStr) {
      const match = timeStr.match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
      if (match) {
        let h = parseInt(match[1], 10);
        const m = match[2];
        const ampm = match[3] ? match[3].toUpperCase() : '';
        if (ampm === 'PM' && h < 12) h += 12;
        if (ampm === 'AM' && h === 12) h = 0;
        cleanTime = `${String(h).padStart(2, '0')}${m}`;
      } else {
        cleanTime = timeStr.replace(/\D/g, '').slice(0, 4) || '1200';
      }
    } else {
      const now = new Date();
      cleanTime = `${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}`;
    }
    const cleanTable = table ? table.toUpperCase().replace(/^TABLE\s*/i, '') : 'T01';
    return `ORD-${cleanTable}-${cleanTime}`;
  };

  // Form States for Quick Actions
  const [quickOrderForm, setQuickOrderForm] = useState({
    orderId: 'ORD-T01-0443',
    table: 'T01',
    orderType: 'Waiter Added',
    customerName: '',
    items: '',
    orderTime: '04:43 PM',
    status: 'Preparing',
    priority: 'Normal',
    station: 'Main Kitchen',
    amount: ''
  });
  // Helper to generate next Reservation ID matching reference (e.g. RES-014)
  const generateReservationId = (existingList = []) => {
    const currentMax = existingList.reduce((max, item) => {
      const match = (item.id || '').match(/RES-(\d+)/i);
      if (match) {
        const num = parseInt(match[1], 10);
        return (num < 1000 && num > max) ? num : max;
      }
      return max;
    }, 13);
    const nextNum = currentMax + 1;
    return `RES-${String(nextNum).padStart(3, '0')}`;
  };

  const [quickReservationForm, setQuickReservationForm] = useState({
    id: 'RES-014',
    customerName: '',
    contactNumber: '',
    date: '16 Nov 2026',
    time: '07:30 PM',
    guests: '2',
    diningType: 'Indoor',
    tableNo: 'T01',
    status: 'Confirmed',
    paymentMethod: 'Online',
    paymentStatus: 'Paid',
    amount: '₹500',
    specialRequest: ''
  });
  const [quickFoodForm, setQuickFoodForm] = useState({
    name: '',
    category: 'Main Course',
    foodType: 'Veg',
    price: '',
    prepTime: '15 min',
    station: 'Main Kitchen',
    availability: 'Available'
  });
  const [quickTableForm, setQuickTableForm] = useState({ tableNo: 'T17', capacity: '4', section: 'Main Hall' });

  // Recent Orders Data matching Image 1 exactly
  const [recentOrdersList, setRecentOrdersList] = useState([
    { id: 'ORD- 8264', table: 'T12', items: 'Paneer Tikka, Veg Biryani', amount: '820', status: 'Preparing' },
    { id: 'ORD- 8263', table: 'T08', items: 'Grilled Chicken, Caesar Salad', amount: '1,240', status: 'In Progress' },
    { id: 'ORD- 8262', table: 'T05', items: 'Margherita Pizza, Garlic Bread', amount: '760', status: 'Ready' },
    { id: 'ORD- 8261', table: 'T16', items: 'Pasta Alfredo, Fresh Lime', amount: '690', status: 'Completed' }
  ]);

  // Handler to create new quick order from Admin Dashboard
  const handleCreateQuickOrder = (e) => {
    e.preventDefault();
    if (!quickOrderForm.customerName.trim() || !quickOrderForm.items.trim()) {
      alert('Please fill in Customer Name and Ordered Items.');
      return;
    }

    const orderId = quickOrderForm.orderId || generateOrderId(quickOrderForm.table, quickOrderForm.orderTime);

    const newOrder = {
      id: orderId,
      table: quickOrderForm.table,
      customerName: quickOrderForm.customerName.trim(),
      items: quickOrderForm.items.trim(),
      amount: quickOrderForm.amount ? Number(quickOrderForm.amount).toLocaleString('en-IN') : '850',
      status: quickOrderForm.status || 'Preparing',
      orderType: quickOrderForm.orderType,
      priority: quickOrderForm.priority,
      station: quickOrderForm.station
    };

    setRecentOrdersList(prev => [newOrder, ...prev]);
    setCreateOrderModalOpen(false);

    const now = new Date();
    const formattedTime = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const nextTable = 'T01';
    setQuickOrderForm({
      orderId: generateOrderId(nextTable, formattedTime),
      table: nextTable,
      orderType: 'Waiter Added',
      customerName: '',
      items: '',
      orderTime: formattedTime,
      status: 'Preparing',
      priority: 'Normal',
      station: 'Main Kitchen',
      amount: ''
    });

    alert(`Order ${orderId} created successfully for Table ${newOrder.table}!`);
  };

  // Upcoming Reservations Data matching Image 1 exactly
  const [upcomingReservationsList, setUpcomingReservationsList] = useState([
    { id: 'RES-4192', customer: 'Rahul Mehta', dateTime: 'Today, 7:30 PM', table: 'T03', guests: 4 },
    { id: 'RES-4193', customer: 'Priya Sharma', dateTime: 'Today, 8:00 PM', table: 'T07', guests: 2 },
    { id: 'RES-4194', customer: 'Amit Verma', dateTime: 'Today, 8:30 PM', table: 'T10', guests: 6 },
    { id: 'RES-4193', customer: 'Priya Sharma', dateTime: 'Today, 8:00 PM', table: 'T07', guests: 2 },
    { id: 'RES-4195', customer: 'Sneha Reddy', dateTime: 'Today, 9:00 PM', table: 'T14', guests: 4 },
    { id: 'RES-4194', customer: 'Amit Verma', dateTime: 'Today, 8:30 PM', table: 'T10', guests: 6 }
  ]);

  // Handler to create new quick reservation from Admin Dashboard
  const handleCreateQuickReservation = (e) => {
    e.preventDefault();
    if (!quickReservationForm.customerName.trim() || !quickReservationForm.contactNumber.trim()) {
      alert('Please fill in Customer Name and Contact Number.');
      return;
    }

    const bookingId = quickReservationForm.id || generateReservationId(upcomingReservationsList);
    const newReservation = {
      id: bookingId,
      customer: quickReservationForm.customerName.trim(),
      contactNumber: quickReservationForm.contactNumber.trim(),
      dateTime: `${quickReservationForm.date}, ${quickReservationForm.time}`,
      table: quickReservationForm.tableNo,
      guests: Number(quickReservationForm.guests) || 2,
      diningType: quickReservationForm.diningType,
      status: quickReservationForm.status,
      paymentMethod: quickReservationForm.paymentMethod,
      paymentStatus: quickReservationForm.paymentStatus,
      amount: quickReservationForm.amount || '₹500',
      specialRequest: quickReservationForm.specialRequest
    };

    setUpcomingReservationsList(prev => [newReservation, ...prev]);
    setAddReservationModalOpen(false);

    const nextId = generateReservationId([newReservation, ...upcomingReservationsList]);
    setQuickReservationForm({
      id: nextId,
      customerName: '',
      contactNumber: '',
      date: '16 Nov 2026',
      time: '07:30 PM',
      guests: '2',
      diningType: 'Indoor',
      tableNo: 'T01',
      status: 'Confirmed',
      paymentMethod: 'Online',
      paymentStatus: 'Paid',
      amount: '₹500',
      specialRequest: ''
    });

    alert(`Reservation ${bookingId} for ${newReservation.customer} booked successfully!`);
  };

  // Helper for Status Badge styling in Recent Orders
  const getStatusBadge = (status) => {
    switch (status) {
      case 'Preparing':
        return 'bg-[#FEF3C7] text-[#D97706] border border-[#FDE68A]';
      case 'In Progress':
        return 'bg-[#E0F2FE] text-[#0284C7] border border-[#BAE6FD]';
      case 'Ready':
        return 'bg-[#DCFCE7] text-[#16A34A] border border-[#BBF7D0]';
      case 'Completed':
        return 'bg-[#D1FAE5] text-[#059669] border border-[#A7F3D0]';
      default:
        return 'bg-[#FDF2F4] text-[#5B1123] border border-[#EFE6DE]';
    }
  };

  return (
    <div className="space-y-6 font-hanken">
      {/* 
        ========================================================
        1. WELCOME HEADER (MATCHING IMAGE 1)
        - "Good Morning, Mahesh! 👋"
        - "Here's what's happening at Lunar today."
        ========================================================
      */}
      <div className="pt-1">
        <h1 className="text-2xl sm:text-3xl lg:text-[32px] font-bold text-[#33151C] tracking-tight leading-snug">
          Good Morning, Mahesh! <span className="inline-block animate-wave">👋</span>
        </h1>
        <p className="text-xs sm:text-sm font-medium text-[#6C5A59] mt-1">
          Here's what's happening at Lunar today.
        </p>
      </div>

      {/* 
        ========================================================
        2. TOP METRIC CARDS (4 STAT CARDS IN A ROW - MATCHING IMAGE 1)
        - Card 1: Total Orders (148)
        - Card 2: Total Reservations (32)
        - Card 3: Total Revenue (₹1,24,500)
        - Card 4: Active Tables (28 / 40)
        ========================================================
      */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        
        {/* Card 1: Total Orders */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-[#EFE6DE] shadow-xs flex items-center gap-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm">
          <div className="w-12 h-12 rounded-xl bg-[#FDF2F4] border border-[#F5D8DE] flex items-center justify-center text-[#5B1123] shadow-2xs shrink-0">
            {/* Open book / Menu icon matching Image 1 */}
            <BookOpen className="w-5 h-5 stroke-[2]" />
          </div>
          <div>
            <p className="text-xs font-medium text-[#6C5A59]">Total Orders</p>
            <h3 className="text-2xl font-bold text-[#33151C] mt-0.5 tracking-tight">148</h3>
          </div>
        </div>

        {/* Card 2: Total Reservations */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-[#EFE6DE] shadow-xs flex items-center gap-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm">
          <div className="w-12 h-12 rounded-xl bg-[#FEF9ED] border border-[#FDE68A]/60 flex items-center justify-center text-[#E6A224] shadow-2xs shrink-0">
            <Calendar className="w-5 h-5 stroke-[2]" />
          </div>
          <div>
            <p className="text-xs font-medium text-[#6C5A59]">Total Reservations</p>
            <h3 className="text-2xl font-bold text-[#33151C] mt-0.5 tracking-tight">32</h3>
          </div>
        </div>

        {/* Card 3: Total Revenue */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-[#EFE6DE] shadow-xs flex items-center gap-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm">
          <div className="w-12 h-12 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0]/60 flex items-center justify-center text-[#10B981] shadow-2xs shrink-0">
            {/* Banknote/Receipt cash icon matching Image 1 */}
            <svg className="w-5 h-5 stroke-[2]" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <rect x="2" y="5" width="20" height="14" rx="2" />
              <line x1="2" y1="10" x2="22" y2="10" />
              <circle cx="12" cy="15" r="2" />
            </svg>
          </div>
          <div>
            <p className="text-xs font-medium text-[#6C5A59]">Total Revenue</p>
            <h3 className="text-2xl font-bold text-[#33151C] mt-0.5 tracking-tight">₹1,24,500</h3>
          </div>
        </div>

        {/* Card 4: Active Tables */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-[#EFE6DE] shadow-xs flex items-center gap-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm">
          <div className="w-12 h-12 rounded-xl bg-[#EFF6FF] border border-[#BAE6FD]/60 flex items-center justify-center text-[#0D89C9] shadow-2xs shrink-0">
            {/* Dining table & chair icon matching Image 1 */}
            <Armchair className="w-5 h-5 stroke-[2]" />
          </div>
          <div>
            <p className="text-xs font-medium text-[#6C5A59]">Active Tables</p>
            <h3 className="text-2xl font-bold text-[#33151C] mt-0.5 tracking-tight">28 / 40</h3>
          </div>
        </div>

      </div>

      {/* 
        ========================================================
        3. MIDDLE SECTION (3 CARDS IN A ROW - MATCHING IMAGE 1)
        - Col 1 (5 cols): Revenue Overview (Spline Area Chart + Tooltip)
        - Col 2 (4 cols): Table Status (Donut Chart + Legend)
        - Col 3 (3 cols): Quick Actions (4 Action Buttons)
        ========================================================
      */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">

        {/* ----------------------------------------------------
            CARD A: REVENUE OVERVIEW (SPLINE AREA CHART)
        ---------------------------------------------------- */}
        <div className="lg:col-span-5 bg-white rounded-2xl p-4 sm:p-5 border border-[#EFE6DE] shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between pb-2">
            <h3 className="font-bold text-base text-[#33151C]">Revenue Overview</h3>
            
            {/* Time Filter Pill */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setRevenueDropdownOpen(!revenueDropdownOpen)}
                className="flex items-center gap-1.5 px-3 py-1 rounded-xl border border-[#EFE6DE] bg-white text-xs font-medium text-[#6C5A59] hover:border-[#5B1123]/30 transition-all cursor-pointer shadow-2xs"
              >
                <span>{revenueRange === '7days' ? 'Last 7 Days' : revenueRange === '30days' ? 'Last 30 Days' : 'This Month'}</span>
                <ChevronDown className="w-3.5 h-3.5 text-[#6C5A59]" />
              </button>
              {revenueDropdownOpen && (
                <div className="absolute right-0 top-full mt-1.5 w-36 bg-white border border-[#EFE6DE] rounded-xl shadow-lg z-20 py-1 text-xs text-[#33151C]">
                  <button 
                    type="button"
                    onClick={() => { setRevenueRange('7days'); setRevenueDropdownOpen(false); }}
                    className="w-full text-left px-3 py-1.5 hover:bg-[#FDF2F4] hover:text-[#5B1123] font-medium"
                  >
                    Last 7 Days
                  </button>
                  <button 
                    type="button"
                    onClick={() => { setRevenueRange('30days'); setRevenueDropdownOpen(false); }}
                    className="w-full text-left px-3 py-1.5 hover:bg-[#FDF2F4] hover:text-[#5B1123] font-medium"
                  >
                    Last 30 Days
                  </button>
                  <button 
                    type="button"
                    onClick={() => { setRevenueRange('month'); setRevenueDropdownOpen(false); }}
                    className="w-full text-left px-3 py-1.5 hover:bg-[#FDF2F4] hover:text-[#5B1123] font-medium"
                  >
                    This Month
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* SVG Smooth Curve Area Chart */}
          <div className="w-full pt-1">
            <div className="relative w-full h-[180px]">
              <svg viewBox="0 0 500 190" className="w-full h-full overflow-visible" preserveAspectRatio="none">
                <defs>
                  {/* Subtle Maroon to Transparent Area Fill Gradient */}
                  <linearGradient id="lunarRevenueGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#5B1123" stopOpacity="0.20" />
                    <stop offset="60%" stopColor="#5B1123" stopOpacity="0.06" />
                    <stop offset="100%" stopColor="#5B1123" stopOpacity="0.00" />
                  </linearGradient>
                </defs>

                {/* Y-Axis Dashed Grid Lines & Labels */}
                {/* 1.50L */}
                <line x1="50" y1="28" x2="480" y2="28" stroke="#EFE6DE" strokeDasharray="3 3" />
                <text x="44" y="31" textAnchor="end" fontSize="10" fill="#A99B9A" fontFamily="inherit">1.50L</text>

                {/* 1.25L */}
                <line x1="50" y1="62" x2="480" y2="62" stroke="#EFE6DE" strokeDasharray="3 3" />
                <text x="44" y="65" textAnchor="end" fontSize="10" fill="#A99B9A" fontFamily="inherit">1.25L</text>

                {/* 1.00L */}
                <line x1="50" y1="96" x2="480" y2="96" stroke="#EFE6DE" strokeDasharray="3 3" />
                <text x="44" y="99" textAnchor="end" fontSize="10" fill="#A99B9A" fontFamily="inherit">1.00L</text>

                {/* 75K */}
                <line x1="50" y1="130" x2="480" y2="130" stroke="#EFE6DE" strokeDasharray="3 3" />
                <text x="44" y="133" textAnchor="end" fontSize="10" fill="#A99B9A" fontFamily="inherit">75K</text>

                {/* ₹0 Base */}
                <line x1="50" y1="160" x2="480" y2="160" stroke="#EFE6DE" strokeDasharray="3 3" />
                <text x="44" y="163" textAnchor="end" fontSize="10" fill="#A99B9A" fontFamily="inherit">₹0</text>

                {/* Smooth Cubic Bezier Area Path */}
                <path
                  d="M 75 130
                     C 105 125, 115 120, 135 120
                     C 160 120, 175 135, 195 135
                     C 220 135, 235 116, 255 114
                     C 280 112, 295 106, 315 104
                     C 345 102, 355 108, 375 106
                     C 400 104, 420 70, 435 52
                     L 435 160
                     L 75 160
                     Z"
                  fill="url(#lunarRevenueGradient)"
                />

                {/* Smooth Stroke Line */}
                <path
                  d="M 75 130
                     C 105 125, 115 120, 135 120
                     C 160 120, 175 135, 195 135
                     C 220 135, 235 116, 255 114
                     C 280 112, 295 106, 315 104
                     C 345 102, 355 108, 375 106
                     C 400 104, 420 70, 435 52"
                  fill="none"
                  stroke="#5B1123"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />

                {/* Data Points */}
                <circle cx="75" cy="130" r="3" fill="#5B1123" stroke="#FFFFFF" strokeWidth="1.5" />
                <circle cx="135" cy="120" r="3" fill="#5B1123" stroke="#FFFFFF" strokeWidth="1.5" />
                <circle cx="195" cy="135" r="3" fill="#5B1123" stroke="#FFFFFF" strokeWidth="1.5" />
                <circle cx="255" cy="114" r="3" fill="#5B1123" stroke="#FFFFFF" strokeWidth="1.5" />
                <circle cx="315" cy="104" r="3" fill="#5B1123" stroke="#FFFFFF" strokeWidth="1.5" />
                <circle cx="375" cy="106" r="3" fill="#5B1123" stroke="#FFFFFF" strokeWidth="1.5" />
                
                {/* Dotted drop line on 23 Nov */}
                <line x1="435" y1="52" x2="435" y2="160" stroke="#5B1123" strokeWidth="1.2" strokeDasharray="2 2" opacity="0.6" />

                {/* 23 Nov Highlighted Peak Point */}
                <circle cx="435" cy="52" r="4" fill="#5B1123" stroke="#FFFFFF" strokeWidth="2" />

                {/* Active Tooltip Badge matching Image 1: "₹1,24,500" */}
                <g transform="translate(405, 22)">
                  <rect x="0" y="0" width="60" height="20" rx="5" ry="5" fill="#5B1123" />
                  <polygon points="26,20 34,20 30,24" fill="#5B1123" />
                  <text x="30" y="13.5" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontWeight="bold" fontFamily="inherit">
                    ₹1,24,500
                  </text>
                </g>

                {/* X-Axis Date Labels */}
                <text x="75" y="177" textAnchor="middle" fontSize="9.5" fill="#A99B9A" fontFamily="inherit">17 Nov</text>
                <text x="135" y="177" textAnchor="middle" fontSize="9.5" fill="#A99B9A" fontFamily="inherit">18 Nov</text>
                <text x="195" y="177" textAnchor="middle" fontSize="9.5" fill="#A99B9A" fontFamily="inherit">19 Nov</text>
                <text x="255" y="177" textAnchor="middle" fontSize="9.5" fill="#A99B9A" fontFamily="inherit">20 Nov</text>
                <text x="315" y="177" textAnchor="middle" fontSize="9.5" fill="#A99B9A" fontFamily="inherit">21 Nov</text>
                <text x="375" y="177" textAnchor="middle" fontSize="9.5" fill="#A99B9A" fontFamily="inherit">22 Nov</text>
                <text x="435" y="177" textAnchor="middle" fontSize="9.5" fill="#A99B9A" fontFamily="inherit">23 Nov</text>
              </svg>
            </div>
          </div>
        </div>

        {/* ----------------------------------------------------
            CARD B: TABLE STATUS (DONUT CHART & BREAKDOWN - MATCHING IMAGE 1)
        ---------------------------------------------------- */}
        <div className="lg:col-span-4 bg-white rounded-2xl p-4 sm:p-5 border border-[#EFE6DE] shadow-xs flex flex-col justify-between">
          <div className="pb-1">
            <h3 className="font-bold text-base text-[#33151C]">Table Status</h3>
          </div>

          <div className="flex items-center justify-center gap-5 sm:gap-6 my-auto py-2">
            {/* Donut Chart SVG (Matching Image 1 orientation) */}
            <div className="relative w-32 h-32 shrink-0 flex items-center justify-center">
              <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                {/* Base Circle */}
                <circle cx="50" cy="50" r="38" fill="none" stroke="#FAF4F0" strokeWidth="13" />

                {/* Slice 1: Available 20% (#10B981) on right side (from 12:00 to 2:24) */}
                <circle
                  cx="50"
                  cy="50"
                  r="38"
                  fill="none"
                  stroke="#10B981"
                  strokeWidth="13"
                  strokeDasharray="47.75 238.76"
                  strokeDashoffset="0"
                />

                {/* Slice 2: Occupied 70% (#5B1123) bottom and left side (from 2:24 to 10:48) */}
                <circle
                  cx="50"
                  cy="50"
                  r="38"
                  fill="none"
                  stroke="#5B1123"
                  strokeWidth="13"
                  strokeDasharray="167.13 238.76"
                  strokeDashoffset="-47.75"
                />

                {/* Slice 3: Reserved 10% (#D2C4BC / Grey) top side (from 10:48 to 12:00) */}
                <circle
                  cx="50"
                  cy="50"
                  r="38"
                  fill="none"
                  stroke="#D2C4BC"
                  strokeWidth="13"
                  strokeDasharray="23.88 238.76"
                  strokeDashoffset="-214.88"
                />
              </svg>

              {/* Center Donut Label */}
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
                <span className="text-xl sm:text-2xl font-bold text-[#33151C] leading-none">40</span>
                <span className="text-[10px] font-medium text-[#6C5A59] mt-0.5">Tables</span>
              </div>
            </div>

            {/* Legend Breakdown matching Image 1 */}
            <div className="space-y-3 text-xs shrink-0">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#5B1123] shrink-0"></span>
                <span className="font-semibold text-[#33151C]">Occupied</span>
                <span className="font-medium text-[#6C5A59] ml-2">28 (70%)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#10B981] shrink-0"></span>
                <span className="font-semibold text-[#33151C]">Available</span>
                <span className="font-medium text-[#6C5A59] ml-2">8 (20%)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#D2C4BC] shrink-0"></span>
                <span className="font-semibold text-[#33151C]">Reserved</span>
                <span className="font-medium text-[#6C5A59] ml-2">4 (10%)</span>
              </div>
            </div>
          </div>

          <div className="pt-1"></div>
        </div>

        {/* ----------------------------------------------------
            CARD C: QUICK ACTIONS (4 ACTION BUTTONS - MATCHING IMAGE 1)
        ---------------------------------------------------- */}
        <div className="lg:col-span-3 bg-white rounded-2xl p-4 sm:p-5 border border-[#EFE6DE] shadow-xs flex flex-col justify-between">
          <div className="pb-2">
            <h3 className="font-bold text-base text-[#33151C]">Quick Actions</h3>
          </div>

          <div className="space-y-2.5 my-auto">
            {/* 1. Create Order */}
            <button
              type="button"
              onClick={() => {
                const now = new Date();
                const formattedTime = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                const currentTable = quickOrderForm.table || 'T01';
                const initialId = generateOrderId(currentTable, formattedTime);
                setQuickOrderForm(prev => ({
                  ...prev,
                  orderId: initialId,
                  orderTime: formattedTime
                }));
                setCreateOrderModalOpen(true);
              }}
              className="w-full py-2.5 px-3.5 rounded-xl bg-[#FDF2F4] hover:bg-[#FBE5E9] border border-[#F5D8DE] text-[#33151C] transition-all flex items-center gap-3 font-semibold text-xs cursor-pointer shadow-2xs"
            >
              <Plus className="w-4 h-4 text-[#5B1123] stroke-[2.5]" />
              <span>Create Order</span>
            </button>

            {/* 2. Add Reservation */}
            <button
              type="button"
              onClick={() => {
                const nextId = generateReservationId(upcomingReservationsList);
                setQuickReservationForm(prev => ({
                  ...prev,
                  id: nextId
                }));
                setAddReservationModalOpen(true);
              }}
              className="w-full py-2.5 px-3.5 rounded-xl bg-[#FDF2F4] hover:bg-[#FBE5E9] border border-[#F5D8DE] text-[#33151C] transition-all flex items-center gap-3 font-semibold text-xs cursor-pointer shadow-2xs"
            >
              <CalendarDays className="w-4 h-4 text-[#5B1123] stroke-[2]" />
              <span>Add Reservation</span>
            </button>

            {/* 3. Add Food Item */}
            <button
              type="button"
              onClick={() => setAddFoodItemModalOpen(true)}
              className="w-full py-2.5 px-3.5 rounded-xl bg-[#FDF2F4] hover:bg-[#FBE5E9] border border-[#F5D8DE] text-[#33151C] transition-all flex items-center gap-3 font-semibold text-xs cursor-pointer shadow-2xs"
            >
              <BookOpen className="w-4 h-4 text-[#5B1123] stroke-[2]" />
              <span>Add Food Item</span>
            </button>

            {/* 4. Add Table */}
            <button
              type="button"
              onClick={() => setAddTableModalOpen(true)}
              className="w-full py-2.5 px-3.5 rounded-xl bg-[#FDF2F4] hover:bg-[#FBE5E9] border border-[#F5D8DE] text-[#33151C] transition-all flex items-center gap-3 font-semibold text-xs cursor-pointer shadow-2xs"
            >
              <svg className="w-4 h-4 text-[#5B1123] stroke-[2]" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <line x1="4" y1="7" x2="20" y2="7"/>
                <line x1="4" y1="12" x2="20" y2="12"/>
                <line x1="4" y1="17" x2="20" y2="17"/>
              </svg>
              <span>Add Table</span>
            </button>
          </div>

          <div className="pt-1"></div>
        </div>

      </div>

      {/* 
        ========================================================
        4. BOTTOM SECTION: 2 TABLES (MATCHING IMAGE 1 - EQUAL HEIGHT)
        - Table 1 (Left 50%): Recent Orders
        - Table 2 (Right 50%): Upcoming Reservations
        ========================================================
      */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">

        {/* ----------------------------------------------------
            TABLE 1: RECENT ORDERS (MATCHING IMAGE 1)
        ---------------------------------------------------- */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-[#EFE6DE] shadow-xs flex flex-col justify-between h-full">
          <div>
            <div className="flex items-center justify-between pb-3">
              <h3 className="font-bold text-base text-[#33151C]">Recent Orders</h3>
              <button
                type="button"
                onClick={() => onNavigateTab && onNavigateTab('orders')}
                className="text-xs font-bold text-[#5B1123] hover:text-[#8B1E3F] transition-colors cursor-pointer flex items-center gap-0.5"
              >
                <span>View All</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[450px]">
                <thead>
                  <tr className="bg-[#FDF2F4] text-[#6C5A59] font-bold text-[11px] rounded-xl">
                    <th className="py-2.5 px-3 rounded-l-xl whitespace-nowrap">Order ID</th>
                    <th className="py-2.5 px-2.5 whitespace-nowrap">Table</th>
                    <th className="py-2.5 px-3 whitespace-nowrap">Items</th>
                    <th className="py-2.5 px-3 whitespace-nowrap">Amount</th>
                    <th className="py-2.5 px-3 text-center rounded-r-xl whitespace-nowrap">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFE6DE]/40 text-xs">
                  {recentOrdersList.map((ord, idx) => (
                    <tr key={idx} className="hover:bg-[#FAF4F0]/60 transition-colors">
                      <td className="py-3.5 px-3 font-bold text-[#33151C] whitespace-nowrap">
                        {ord.id}
                      </td>
                      <td className="py-3.5 px-2.5 font-medium text-[#6C5A59] whitespace-nowrap">
                        {ord.table}
                      </td>
                      <td className="py-3.5 px-3 font-medium text-[#6C5A59] max-w-[180px] truncate">
                        {ord.items}
                      </td>
                      <td className="py-3.5 px-3 font-bold text-[#33151C] whitespace-nowrap">
                        ₹{ord.amount}
                      </td>
                      <td className="py-3.5 px-3 text-center whitespace-nowrap">
                        <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${getStatusBadge(ord.status)}`}>
                          {ord.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* ----------------------------------------------------
            TABLE 2: UPCOMING RESERVATIONS (MATCHING IMAGE 1)
        ---------------------------------------------------- */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-[#EFE6DE] shadow-xs flex flex-col justify-between h-full">
          <div>
            <div className="flex items-center justify-between pb-3">
              <h3 className="font-bold text-base text-[#33151C]">Upcoming Reservations</h3>
              <button
                type="button"
                onClick={() => onNavigateTab && onNavigateTab('reservations')}
                className="text-xs font-bold text-[#5B1123] hover:text-[#8B1E3F] transition-colors cursor-pointer flex items-center gap-0.5"
              >
                <span>View All</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[460px]">
                <thead>
                  <tr className="bg-[#FDF2F4] text-[#6C5A59] font-bold text-[11px] rounded-xl">
                    <th className="py-2 px-3 rounded-l-xl whitespace-nowrap">Booking ID</th>
                    <th className="py-2 px-3 whitespace-nowrap">Customer</th>
                    <th className="py-2 px-3 whitespace-nowrap">Date & Time</th>
                    <th className="py-2 px-2.5 whitespace-nowrap">Table</th>
                    <th className="py-2 px-2.5 text-center rounded-r-xl whitespace-nowrap">Guests</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFE6DE]/40 text-xs">
                  {upcomingReservationsList.map((res, idx) => (
                    <tr key={idx} className="hover:bg-[#FAF4F0]/60 transition-colors">
                      <td className="py-2.5 px-3 font-bold text-[#33151C] whitespace-nowrap">
                        {res.id}
                      </td>
                      <td className="py-2.5 px-3 font-medium text-[#33151C] whitespace-nowrap">
                        {res.customer}
                      </td>
                      <td className="py-2.5 px-3 font-medium text-[#6C5A59] whitespace-nowrap">
                        {res.dateTime}
                      </td>
                      <td className="py-2.5 px-2.5 font-medium text-[#6C5A59] whitespace-nowrap">
                        {res.table}
                      </td>
                      <td className="py-2.5 px-2.5 text-center font-bold text-[#33151C] whitespace-nowrap">
                        {res.guests}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

      </div>

      {/* 
        ========================================================
        MODALS FOR QUICK ACTIONS
        ========================================================
      */}
      {/* 1. Create Order Modal (Matching Exact Reference Layout - "Create New Order") */}
      {createOrderModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-5 sm:p-6 border border-[#EFE5DE] shadow-2xl space-y-3.5 max-h-[92vh] overflow-y-auto no-scrollbar [scrollbar-width:none] [&::-webkit-scrollbar]:hidden animate-fade-in">
            <div className="flex justify-between items-center border-b border-[#F4EDE8] pb-3">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#7A6E71]">Floor POS Ticket</span>
                <h3 className="font-serif text-2xl font-bold text-[#541525]">Create New Order</h3>
              </div>
              <button
                type="button"
                onClick={() => setCreateOrderModalOpen(false)}
                className="p-1.5 rounded-xl bg-[#FAF7F5] text-[#7A6E71] hover:bg-[#EFE5DE] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateQuickOrder} className="space-y-3">
              {/* Row 1: Order ID & Table No. */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-bold uppercase text-[#7A6E71]">Order ID</label>
                    <span className="text-[10px] font-semibold text-[#8B1E3F] bg-[#FDF2F4] px-2 py-0.5 rounded-full border border-[#F2D8DE]">
                      Auto-generated
                    </span>
                  </div>
                  <input
                    type="text"
                    readOnly
                    placeholder="e.g. ORD-T02-0443"
                    value={quickOrderForm.orderId || ''}
                    className="w-full py-2 px-3 rounded-xl border border-[#EFE5DE] text-xs font-mono font-bold text-[#541525] bg-[#FAF7F5] cursor-default focus:outline-none select-all"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold uppercase text-[#7A6E71] block mb-1">Table No.</label>
                  <select
                    value={quickOrderForm.table}
                    onChange={(e) => {
                      const newTable = e.target.value;
                      const newOrderId = generateOrderId(newTable, quickOrderForm.orderTime);
                      setQuickOrderForm(prev => ({
                        ...prev,
                        table: newTable,
                        orderId: newOrderId
                      }));
                    }}
                    className="w-full py-2 px-3 rounded-xl border border-[#EFE5DE] text-xs font-bold text-[#2D2528] focus:ring-2 focus:ring-[#541525]"
                  >
                    {['T01', 'T02', 'T03', 'T04', 'T05', 'T06', 'T07', 'T08', 'T09', 'T10', 'T12', 'T16'].map(tbl => (
                      <option key={tbl} value={tbl}>Table {tbl}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Row 2: Order Type & Customer Name */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <label className="text-xs font-bold uppercase text-[#7A6E71] block mb-1">Order Type</label>
                  <select
                    value={quickOrderForm.orderType}
                    onChange={(e) => setQuickOrderForm({ ...quickOrderForm, orderType: e.target.value })}
                    className="w-full py-2 px-3 rounded-xl border border-[#EFE5DE] text-xs font-semibold focus:ring-2 focus:ring-[#541525]"
                  >
                    <option value="Waiter Added">Waiter Added</option>
                    <option value="Customer Online">Customer Online</option>
                    <option value="Admin POS">Admin POS</option>
                    <option value="Dine-In">Dine-In</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold uppercase text-[#7A6E71] block mb-1">Customer Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Sophia Montgomery"
                    value={quickOrderForm.customerName}
                    onChange={(e) => setQuickOrderForm({ ...quickOrderForm, customerName: e.target.value })}
                    className="w-full py-2 px-3 rounded-xl border border-[#EFE5DE] text-xs focus:ring-2 focus:ring-[#541525]"
                  />
                </div>
              </div>

              {/* Row 3: Ordered Items */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold uppercase text-[#7A6E71]">Ordered Items (Comma-separated)</label>
                  {quickOrderForm.items.trim() && (
                    <span className="text-[10px] font-semibold text-[#8B1E3F] bg-[#FAF5F0] px-2 py-0.5 rounded-full border border-[#EFE5DE]">
                      {quickOrderForm.items.split(',').filter(s => s.trim().length > 0).length} {quickOrderForm.items.split(',').filter(s => s.trim().length > 0).length === 1 ? 'Item' : 'Items'}
                    </span>
                  )}
                </div>
                <input
                  type="text"
                  required
                  placeholder="e.g. Pizza, Burger, Cold Drink"
                  value={quickOrderForm.items}
                  onChange={(e) => setQuickOrderForm({ ...quickOrderForm, items: e.target.value })}
                  className="w-full py-2 px-3 rounded-xl border border-[#EFE5DE] text-xs focus:ring-2 focus:ring-[#541525]"
                />
                <span className="text-[11px] text-[#7A6E71] mt-0.5 block">Enter items as they will be displayed in the orders table.</span>
              </div>

              {/* Row 4: Order Time & Order Status */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <label className="text-xs font-bold uppercase text-[#7A6E71] block mb-1">Order Time</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 04:43 PM"
                    value={quickOrderForm.orderTime}
                    onChange={(e) => {
                      const newTime = e.target.value;
                      const newOrderId = generateOrderId(quickOrderForm.table, newTime);
                      setQuickOrderForm(prev => ({
                        ...prev,
                        orderTime: newTime,
                        orderId: newOrderId
                      }));
                    }}
                    className="w-full py-2 px-3 rounded-xl border border-[#EFE5DE] text-xs font-semibold focus:ring-2 focus:ring-[#541525]"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold uppercase text-[#7A6E71] block mb-1">Order Status</label>
                  <select
                    value={quickOrderForm.status}
                    onChange={(e) => setQuickOrderForm({ ...quickOrderForm, status: e.target.value })}
                    className="w-full py-2 px-3 rounded-xl border border-[#EFE5DE] text-xs font-semibold focus:ring-2 focus:ring-[#541525]"
                  >
                    <option value="Preparing">Preparing</option>
                    <option value="Ready">Ready</option>
                    <option value="Pending">Pending</option>
                    <option value="Served">Served</option>
                  </select>
                </div>
              </div>

              {/* Row 5: Priority & Kitchen Station */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <label className="text-xs font-bold uppercase text-[#7A6E71] block mb-1">Priority</label>
                  <select
                    value={quickOrderForm.priority || 'Normal'}
                    onChange={(e) => setQuickOrderForm({ ...quickOrderForm, priority: e.target.value })}
                    className="w-full py-2 px-3 rounded-xl border border-[#EFE5DE] text-xs font-semibold focus:ring-2 focus:ring-[#541525]"
                  >
                    <option value="Normal">Normal</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Urgent">Urgent</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold uppercase text-[#7A6E71] block mb-1">Station</label>
                  <select
                    value={quickOrderForm.station || 'Main Kitchen'}
                    onChange={(e) => setQuickOrderForm({ ...quickOrderForm, station: e.target.value })}
                    className="w-full py-2 px-3 rounded-xl border border-[#EFE5DE] text-xs font-semibold focus:ring-2 focus:ring-[#541525]"
                  >
                    <option value="Main Kitchen">Main Kitchen</option>
                    <option value="Grill Station">Grill Station</option>
                    <option value="Pizza Station">Pizza Station</option>
                    <option value="Dessert Station">Dessert Station</option>
                    <option value="Beverage Station">Beverage Station</option>
                    <option value="Starter Station">Starter Station</option>
                  </select>
                </div>
              </div>

              {/* Row 6: Total Amount */}
              <div>
                <label className="text-xs font-bold uppercase text-[#7A6E71] block mb-1">Total Amount (₹)</label>
                <input
                  type="number"
                  required
                  placeholder="e.g. 850"
                  value={quickOrderForm.amount}
                  onChange={(e) => setQuickOrderForm({ ...quickOrderForm, amount: e.target.value })}
                  className="w-full py-2 px-3 rounded-xl border border-[#EFE5DE] text-xs font-bold text-[#2D2528] focus:ring-2 focus:ring-[#541525]"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2.5 border-t border-[#F4EDE8]">
                <button
                  type="button"
                  onClick={() => setCreateOrderModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[#EFE5DE] text-xs font-semibold text-[#7A6E71] hover:bg-[#FAF6F2] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-[#541525] hover:bg-[#3D0F1B] text-white rounded-xl text-xs font-bold shadow-md flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Plus className="w-4 h-4 stroke-[2.5]" />
                  <span>Create & Add Order</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. Add Reservation Modal */}
      {addReservationModalOpen && (
        <div 
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
          onClick={() => setAddReservationModalOpen(false)}
        >
          <div 
            className="bg-white rounded-2xl max-w-lg w-full p-5 sm:p-6 border border-[#FAE0E1] shadow-2xl space-y-3.5 max-h-[92vh] overflow-y-auto no-scrollbar [scrollbar-width:none] [&::-webkit-scrollbar]:hidden animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex justify-between items-center border-b border-[#FAE0E1] pb-3">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#7A6E71]">Reception Desk Booking</span>
                <h3 className="font-serif text-2xl font-bold text-[#8F1533]">Add Reservation</h3>
              </div>
              <button
                type="button"
                onClick={() => setAddReservationModalOpen(false)}
                className="p-1.5 rounded-xl bg-[#FAF6F2] text-[#7A6E71] hover:bg-[#FAE0E1] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateQuickReservation} className="space-y-3">
              {/* Row 1: Booking ID & Table Number */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-bold uppercase text-[#7A6E71]">Booking ID</label>
                    <span className="text-[10px] font-semibold text-[#8F1533] bg-[#FDE8EC] px-2 py-0.5 rounded-full border border-[#FCD2D9]">
                      Auto-generated
                    </span>
                  </div>
                  <input
                    type="text"
                    readOnly
                    placeholder="e.g. RES-014"
                    value={quickReservationForm.id || ''}
                    className="w-full py-2 px-3 rounded-xl border border-[#FAE0E1] text-xs font-mono font-bold text-[#8F1533] bg-[#FAF6F2] cursor-default focus:outline-none select-all"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold uppercase text-[#7A6E71] block mb-1">Table Number</label>
                  <select
                    value={quickReservationForm.tableNo}
                    onChange={(e) => setQuickReservationForm({ ...quickReservationForm, tableNo: e.target.value })}
                    className="w-full py-2 px-3 rounded-xl border border-[#FAE0E1] text-xs font-bold text-[#2D2528] focus:ring-2 focus:ring-[#8F1533] bg-white cursor-pointer"
                  >
                    {['T01', 'T02', 'T03', 'T04', 'T05', 'T06', 'T07', 'T08', 'T09', 'T10', 'T11', 'T12', 'T14', 'T16'].map(tbl => (
                      <option key={tbl} value={tbl}>Table {tbl}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Row 2: Customer Name & Contact Number */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <label className="text-xs font-bold uppercase text-[#7A6E71] block mb-1">Customer Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Sophia Montgomery"
                    value={quickReservationForm.customerName}
                    onChange={(e) => setQuickReservationForm({ ...quickReservationForm, customerName: e.target.value })}
                    className="w-full py-2 px-3 rounded-xl border border-[#FAE0E1] text-xs font-medium focus:ring-2 focus:ring-[#8F1533]"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold uppercase text-[#7A6E71] block mb-1">Contact Number</label>
                  <input
                    type="tel"
                    required
                    placeholder="e.g. +91 98765 43210"
                    value={quickReservationForm.contactNumber}
                    onChange={(e) => setQuickReservationForm({ ...quickReservationForm, contactNumber: e.target.value })}
                    className="w-full py-2 px-3 rounded-xl border border-[#FAE0E1] text-xs font-medium focus:ring-2 focus:ring-[#8F1533]"
                  />
                </div>
              </div>

              {/* Row 3: Booking Date & Booking Time */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <label className="text-xs font-bold uppercase text-[#7A6E71] block mb-1">Booking Date</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 16 Nov 2026"
                    value={quickReservationForm.date}
                    onChange={(e) => setQuickReservationForm({ ...quickReservationForm, date: e.target.value })}
                    className="w-full py-2 px-3 rounded-xl border border-[#FAE0E1] text-xs font-semibold focus:ring-2 focus:ring-[#8F1533]"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold uppercase text-[#7A6E71] block mb-1">Booking Time</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 07:30 PM"
                    value={quickReservationForm.time}
                    onChange={(e) => setQuickReservationForm({ ...quickReservationForm, time: e.target.value })}
                    className="w-full py-2 px-3 rounded-xl border border-[#FAE0E1] text-xs font-semibold focus:ring-2 focus:ring-[#8F1533]"
                  />
                </div>
              </div>

              {/* Row 4: No. of Guests & Dining Type */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <label className="text-xs font-bold uppercase text-[#7A6E71] block mb-1">No. of Guests</label>
                  <select
                    value={quickReservationForm.guests}
                    onChange={(e) => setQuickReservationForm({ ...quickReservationForm, guests: e.target.value })}
                    className="w-full py-2 px-3 rounded-xl border border-[#FAE0E1] text-xs font-semibold focus:ring-2 focus:ring-[#8F1533] bg-white cursor-pointer"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8, 10, 12].map(num => (
                      <option key={num} value={num}>{num} {num === 1 ? 'Guest' : 'Guests'}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold uppercase text-[#7A6E71] block mb-1">Dining Type</label>
                  <select
                    value={quickReservationForm.diningType}
                    onChange={(e) => setQuickReservationForm({ ...quickReservationForm, diningType: e.target.value })}
                    className="w-full py-2 px-3 rounded-xl border border-[#FAE0E1] text-xs font-semibold focus:ring-2 focus:ring-[#8F1533] bg-white cursor-pointer"
                  >
                    <option value="Indoor">Indoor</option>
                    <option value="Outdoor">Outdoor</option>
                    <option value="Private Dining">Private Dining</option>
                    <option value="Terrace">Terrace</option>
                    <option value="Rooftop">Rooftop</option>
                  </select>
                </div>
              </div>

              {/* Row 5: Booking Status & Payment Method */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <label className="text-xs font-bold uppercase text-[#7A6E71] block mb-1">Booking Status</label>
                  <select
                    value={quickReservationForm.status}
                    onChange={(e) => setQuickReservationForm({ ...quickReservationForm, status: e.target.value })}
                    className="w-full py-2 px-3 rounded-xl border border-[#FAE0E1] text-xs font-semibold focus:ring-2 focus:ring-[#8F1533] bg-white cursor-pointer"
                  >
                    <option value="Confirmed">Confirmed</option>
                    <option value="Pending">Pending</option>
                    <option value="Checked-in">Checked-in</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold uppercase text-[#7A6E71] block mb-1">Payment Method</label>
                  <select
                    value={quickReservationForm.paymentMethod}
                    onChange={(e) => setQuickReservationForm({ ...quickReservationForm, paymentMethod: e.target.value })}
                    className="w-full py-2 px-3 rounded-xl border border-[#FAE0E1] text-xs font-semibold focus:ring-2 focus:ring-[#8F1533] bg-white cursor-pointer"
                  >
                    <option value="Online">Online</option>
                    <option value="Cash">Cash</option>
                    <option value="Card">Card</option>
                    <option value="UPI">UPI</option>
                  </select>
                </div>
              </div>

              {/* Row 6: Payment Status & Approx Amount (₹) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <label className="text-xs font-bold uppercase text-[#7A6E71] block mb-1">Payment Status</label>
                  <select
                    value={quickReservationForm.paymentStatus}
                    onChange={(e) => setQuickReservationForm({ ...quickReservationForm, paymentStatus: e.target.value })}
                    className="w-full py-2 px-3 rounded-xl border border-[#FAE0E1] text-xs font-semibold focus:ring-2 focus:ring-[#8F1533] bg-white cursor-pointer"
                  >
                    <option value="Paid">Paid</option>
                    <option value="Pending">Pending</option>
                    <option value="Collected">Collected</option>
                    <option value="Failed">Failed</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold uppercase text-[#7A6E71] block mb-1">Approx Amount (₹)</label>
                  <input
                    type="number"
                    placeholder="e.g. 500"
                    value={quickReservationForm.amount ? quickReservationForm.amount.replace(/\D/g, '') : ''}
                    onChange={(e) => setQuickReservationForm({ ...quickReservationForm, amount: `₹${e.target.value}` })}
                    className="w-full py-2 px-3 rounded-xl border border-[#FAE0E1] text-xs font-bold text-[#2D2528] focus:ring-2 focus:ring-[#8F1533]"
                  />
                </div>
              </div>

              {/* Row 7: Special Requests / Notes */}
              <div>
                <label className="text-xs font-bold uppercase text-[#7A6E71] block mb-1">Special Requests / Notes</label>
                <input
                  type="text"
                  placeholder="e.g. Birthday Celebration, Window table, etc."
                  value={quickReservationForm.specialRequest}
                  onChange={(e) => setQuickReservationForm({ ...quickReservationForm, specialRequest: e.target.value })}
                  className="w-full py-2 px-3 rounded-xl border border-[#FAE0E1] text-xs font-medium focus:ring-2 focus:ring-[#8F1533]"
                />
              </div>

              {/* Footer */}
              <div className="flex items-center justify-end gap-3 pt-2.5 border-t border-[#FAE0E1]">
                <button
                  type="button"
                  onClick={() => setAddReservationModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[#FAE0E1] text-xs font-semibold text-[#7A6E71] hover:bg-[#FAF6F2] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-[#AC1F3D] hover:bg-[#8F1533] text-white rounded-xl text-xs font-bold shadow-md flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Plus className="w-4 h-4 stroke-[2.5]" />
                  <span>Create Reservation</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 3. Add Food Item Modal */}
      {addFoodItemModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl border border-[#EFE6DE] shadow-2xl max-w-lg w-full overflow-hidden animate-in zoom-in-95 duration-150">
            
            {/* Modal Header - Preserving "Add Menu Food Item" top card title */}
            <div className="bg-[#5B1123] text-white px-6 py-4 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-medium text-white/80">Register dish to culinary master</span>
                <h3 className="text-xl font-bold tracking-tight">Add Menu Food Item</h3>
              </div>
              <button
                type="button"
                onClick={() => setAddFoodItemModalOpen(false)}
                className="p-1 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Form matching Reference Image 2 */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setAddFoodItemModalOpen(false);
                setQuickFoodForm({
                  name: '',
                  category: 'Main Course',
                  foodType: 'Veg',
                  price: '',
                  prepTime: '15 min',
                  station: 'Main Kitchen',
                  availability: 'Available'
                });
                if (onNavigateTab) onNavigateTab('food-menu');
              }}
              className="p-6 space-y-4 text-xs text-[#33151C]"
            >
              {/* Dish / Food Name */}
              <div>
                <label className="block text-[11px] font-bold text-[#6C5A59] uppercase tracking-wide mb-1.5">
                  Dish / Food Name *
                </label>
                <input
                  type="text"
                  required
                  value={quickFoodForm.name}
                  onChange={(e) => setQuickFoodForm({ ...quickFoodForm, name: e.target.value })}
                  placeholder="e.g. Saffron Risotto with Morel"
                  className="w-full px-3.5 py-2 rounded-xl border border-[#EFE6DE] bg-white text-xs text-[#33151C] focus:outline-none focus:border-[#5B1123]/50 focus:ring-1 focus:ring-[#5B1123]/20 transition-all font-medium"
                />
              </div>

              {/* Category & Food Type */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-[#6C5A59] uppercase tracking-wide mb-1.5">
                    Category *
                  </label>
                  <select
                    value={quickFoodForm.category}
                    onChange={(e) => setQuickFoodForm({ ...quickFoodForm, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-[#EFE6DE] bg-white text-xs text-[#33151C] focus:outline-none focus:border-[#5B1123]/50"
                  >
                    <option value="Main Course">Main Course</option>
                    <option value="Starters">Starters</option>
                    <option value="Pizza">Pizza</option>
                    <option value="Salads">Salads</option>
                    <option value="Desserts">Desserts</option>
                    <option value="Beverages">Beverages</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[#6C5A59] uppercase tracking-wide mb-1.5">
                    Food Type *
                  </label>
                  <select
                    value={quickFoodForm.foodType}
                    onChange={(e) => setQuickFoodForm({ ...quickFoodForm, foodType: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-[#EFE6DE] bg-white text-xs text-[#33151C] focus:outline-none focus:border-[#5B1123]/50"
                  >
                    <option value="Veg">Vegetarian (Veg)</option>
                    <option value="Non-Veg">Non-Vegetarian (Non-Veg)</option>
                  </select>
                </div>
              </div>

              {/* Price & Prep Time */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-[#6C5A59] uppercase tracking-wide mb-1.5">
                    Price (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={quickFoodForm.price}
                    onChange={(e) => setQuickFoodForm({ ...quickFoodForm, price: e.target.value })}
                    placeholder="e.g. 420"
                    className="w-full px-3.5 py-2 rounded-xl border border-[#EFE6DE] bg-white text-xs text-[#33151C] focus:outline-none focus:border-[#5B1123]/50"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[#6C5A59] uppercase tracking-wide mb-1.5">
                    Prep Time *
                  </label>
                  <input
                    type="text"
                    required
                    value={quickFoodForm.prepTime}
                    onChange={(e) => setQuickFoodForm({ ...quickFoodForm, prepTime: e.target.value })}
                    placeholder="e.g. 15 min"
                    className="w-full px-3.5 py-2 rounded-xl border border-[#EFE6DE] bg-white text-xs text-[#33151C] focus:outline-none focus:border-[#5B1123]/50"
                  />
                </div>
              </div>

              {/* Kitchen Station & Availability Status */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-[#6C5A59] uppercase tracking-wide mb-1.5">
                    Kitchen Station *
                  </label>
                  <select
                    value={quickFoodForm.station}
                    onChange={(e) => setQuickFoodForm({ ...quickFoodForm, station: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-[#EFE6DE] bg-white text-xs text-[#33151C] focus:outline-none focus:border-[#5B1123]/50"
                  >
                    <option value="Main Kitchen">Main Kitchen</option>
                    <option value="Bakery">Bakery</option>
                    <option value="Pizza Station">Pizza Station</option>
                    <option value="Salad Station">Salad Station</option>
                    <option value="Dessert Station">Dessert Station</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[#6C5A59] uppercase tracking-wide mb-1.5">
                    Availability Status *
                  </label>
                  <select
                    value={quickFoodForm.availability}
                    onChange={(e) => setQuickFoodForm({ ...quickFoodForm, availability: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-[#EFE6DE] bg-white text-xs text-[#33151C] focus:outline-none focus:border-[#5B1123]/50"
                  >
                    <option value="Available">Available for Ordering</option>
                    <option value="Unavailable">Unavailable / 86&apos;d</option>
                  </select>
                </div>
              </div>

              {/* Modal Footer Buttons */}
              <div className="pt-3 flex items-center justify-end gap-2.5 border-t border-[#EFE6DE]">
                <button
                  type="button"
                  onClick={() => setAddFoodItemModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[#EFE6DE] bg-white text-xs font-semibold text-[#6C5A59] hover:bg-[#FDF2F4] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#5B1123] text-white text-xs font-semibold hover:bg-[#73162C] transition-colors cursor-pointer shadow-xs"
                >
                  Save Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 4. Add Table Modal */}
      {addTableModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-[#EFE6DE] shadow-2xl space-y-4 animate-in zoom-in-95 duration-150">
            <div className="flex justify-between items-center border-b border-[#EFE6DE] pb-3">
              <div>
                <h3 className="font-bold text-lg text-[#33151C]">Add Dining Table</h3>
                <p className="text-xs text-[#6C5A59]">Allocate table to floor layout</p>
              </div>
              <button
                type="button"
                onClick={() => setAddTableModalOpen(false)}
                className="w-8 h-8 rounded-full bg-[#FAF4F0] text-[#6C5A59] hover:bg-[#FDF2F4] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={(e) => { e.preventDefault(); setAddTableModalOpen(false); if (onNavigateTab) onNavigateTab('table-mgmt'); }} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-[#33151C] mb-1">Table Number</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. T17"
                    value={quickTableForm.tableNo}
                    onChange={(e) => setQuickTableForm({ ...quickTableForm, tableNo: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-[#EFE6DE] bg-[#FAF4F0] font-semibold text-[#33151C] focus:outline-none focus:ring-1 focus:ring-[#5B1123]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#33151C] mb-1">Seating Capacity</label>
                  <select
                    value={quickTableForm.capacity}
                    onChange={(e) => setQuickTableForm({ ...quickTableForm, capacity: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-[#EFE6DE] bg-[#FAF4F0] font-semibold text-[#33151C] focus:outline-none focus:ring-1 focus:ring-[#5B1123]"
                  >
                    <option value="2">2 Seats</option>
                    <option value="4">4 Seats</option>
                    <option value="6">6 Seats</option>
                    <option value="8">8 Seats</option>
                    <option value="10+">10+ Seats</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-bold text-[#33151C] mb-1">Dining Section</label>
                <select
                  value={quickTableForm.section}
                  onChange={(e) => setQuickTableForm({ ...quickTableForm, section: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-[#EFE6DE] bg-[#FAF4F0] font-semibold text-[#33151C] focus:outline-none focus:ring-1 focus:ring-[#5B1123]"
                >
                  <option value="Main Hall">Main Hall</option>
                  <option value="Terrace Garden">Terrace Garden</option>
                  <option value="Private VIP Lounge">Private VIP Lounge</option>
                  <option value="Bar & High Tables">Bar & High Tables</option>
                </select>
              </div>
              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#EFE6DE]">
                <button
                  type="button"
                  onClick={() => setAddTableModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[#EFE6DE] text-[#6C5A59] font-bold hover:bg-[#FAF4F0] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#5B1123] text-white font-bold hover:bg-[#8B1E3F] transition-all cursor-pointer shadow-sm"
                >
                  Add Table to Floor
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
