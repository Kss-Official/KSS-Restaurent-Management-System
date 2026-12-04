import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore, DEMO_USERS } from '../../store/store';
import { formatCurrency } from '../../utils/helpers';
import Input from '../../components/common/Input';
import { 
  Home,
  ArrowUpDown,
  UtensilsCrossed, 
  ClipboardEdit, 
  CreditCard, 
  Receipt, 
  Settings, 
  LogOut, 
  Calendar, 
  Bell, 
  ChevronDown, 
  ChevronLeft,
  ChevronRight, 
  Clock, 
  CheckCircle2, 
  Utensils, 
  LayoutGrid, 
  ChefHat, 
  Check, 
  Eye, 
  Plus, 
  Search, 
  X, 
  Menu, 
  Printer, 
  CheckCheck,
  Send,
  Coffee,
  User as UserIcon,
  Users,
  Layers,
  Star,
  Headphones,
  FileText,
  ShoppingCart,
  Laptop,
  Filter,
  Camera,
  Mail,
  Phone,
  MapPin,
  Briefcase,
  Pencil,
  IdCard,
  Building2,
  Upload,
  Trash2
} from 'lucide-react';

// Custom Bill Icon with Rupee matching Reference Image 1 exactly
const BillReceiptIcon = ({ className = "w-7 h-7" }) => (
  <svg 
    className={className} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round"
  >
    <rect x="4" y="3" width="16" height="18" rx="2" />
    <line x1="8" y1="7" x2="11" y2="7" />
    <line x1="8" y1="10" x2="11" y2="10" />
    <line x1="8" y1="13" x2="11" y2="13" />
    <text x="13.5" y="12" fill="currentColor" stroke="none" fontSize="8" fontWeight="bold">₹</text>
  </svg>
);

// Custom Cash Register / POS Icon for Open Bills Card
const CashRegisterIcon = ({ className = "w-6 h-6" }) => (
  <svg 
    className={className} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round"
  >
    <rect x="3" y="11" width="18" height="10" rx="2" />
    <path d="M7 11V7a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v4" />
    <circle cx="12" cy="16" r="2" />
    <line x1="8" y1="16" x2="8.01" y2="16" />
    <line x1="16" y1="16" x2="16.01" y2="16" />
  </svg>
);

// Custom Cloche / Food Dome SVG matching Reference Design exactly
const ClocheIcon = ({ className = "w-6 h-6" }) => (
  <svg 
    className={className} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round"
  >
    <path d="M12 4a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z" />
    <path d="M12 4v1.5" />
    <path d="M3 17h18a9 9 0 0 0-18 0z" />
    <path d="M2 17.5h20" />
    <path d="M4 20h16" />
  </svg>
);

// Initial 30 Orders matching the user's reference screenshot exactly:
// Served: 12, Ready: 8, Preparing: 6, Pending: 4 -> Total: 30
const INITIAL_MY_ORDERS = [
  {
    id: 'ORD-101',
    tableNo: 'T01',
    customerName: 'Sophia Montgomery',
    orderType: 'Customer Online',
    items: 'Pizza, Burger',
    orderTime: '07:10 PM',
    status: 'Preparing',
    totalAmount: 850,
    itemDetails: [
      { name: 'Wood-Fired Truffle Pizza', qty: 1, price: 550 },
      { name: 'Classic Smash Burger', qty: 1, price: 300 }
    ],
    notes: 'Less spicy, extra napkins'
  },
  {
    id: 'ORD-102',
    tableNo: 'T02',
    customerName: 'Daniel Kim',
    orderType: 'Waiter Added',
    items: 'Pasta, Soup',
    orderTime: '07:20 PM',
    status: 'Ready',
    totalAmount: 820,
    itemDetails: [
      { name: 'Creamy Fettuccine Alfredo', qty: 1, price: 520 },
      { name: 'Wild Mushroom Truffle Soup', qty: 1, price: 300 }
    ],
    notes: 'Serve soup hot before pasta'
  },
  {
    id: 'ORD-103',
    tableNo: 'T03',
    customerName: 'Olivia Wilson',
    orderType: 'Customer Online',
    items: 'Pizza',
    orderTime: '07:25 PM',
    status: 'Served',
    totalAmount: 450,
    itemDetails: [
      { name: 'Margherita Basil Pizza', qty: 1, price: 450 }
    ],
    notes: 'Window table, birthday dessert later'
  },
  {
    id: 'ORD-104',
    tableNo: 'T04',
    customerName: 'Ava Johnson',
    orderType: 'Waiter Added',
    items: 'Burger, Fries',
    orderTime: '07:30 PM',
    status: 'Pending',
    totalAmount: 620,
    itemDetails: [
      { name: 'Double Bacon Cheddar Burger', qty: 1, price: 440 },
      { name: 'Parmesan Herb Truffle Fries', qty: 1, price: 180 }
    ],
    notes: 'No pickles on burger'
  },
  {
    id: 'ORD-105',
    tableNo: 'T05',
    customerName: 'Ethan Brown',
    orderType: 'Customer Online',
    items: 'Pasta',
    orderTime: '07:35 PM',
    status: 'Preparing',
    totalAmount: 420,
    itemDetails: [
      { name: 'Penne Arbiatta', qty: 1, price: 420 }
    ],
    notes: 'Extra parmesan cheese on side'
  },
  {
    id: 'ORD-106',
    tableNo: 'T06',
    customerName: 'Lucas Smith',
    orderType: 'Customer Online',
    items: 'Steak, Wine',
    orderTime: '06:50 PM',
    status: 'Ready',
    totalAmount: 1450,
    itemDetails: [
      { name: 'Dry-Aged Ribeye', qty: 1, price: 1200 },
      { name: 'House Red Wine', qty: 1, price: 250 }
    ]
  },
  {
    id: 'ORD-107',
    tableNo: 'T01',
    customerName: 'Chloe Bennett',
    orderType: 'Waiter Added',
    items: 'Salad, Mocktail',
    orderTime: '06:40 PM',
    status: 'Served',
    totalAmount: 520,
    itemDetails: [
      { name: 'Caesar Salad', qty: 1, price: 340 },
      { name: 'Berry Fizz Mocktail', qty: 1, price: 180 }
    ]
  },
  {
    id: 'ORD-108',
    tableNo: 'T07',
    customerName: 'Liam Taylor',
    orderType: 'Customer Online',
    items: 'Tacos, Nachos',
    orderTime: '07:40 PM',
    status: 'Pending',
    totalAmount: 780,
    itemDetails: [
      { name: 'Crispy Fish Tacos', qty: 1, price: 480 },
      { name: 'Loaded Nachos', qty: 1, price: 300 }
    ]
  },
  {
    id: 'ORD-109',
    tableNo: 'T08',
    customerName: 'Emma Watson',
    orderType: 'Waiter Added',
    items: 'Risotto, Tiramisu',
    orderTime: '07:05 PM',
    status: 'Ready',
    totalAmount: 960,
    itemDetails: [
      { name: 'Saffron Risotto', qty: 1, price: 620 },
      { name: 'Classic Tiramisu', qty: 1, price: 340 }
    ]
  },
  {
    id: 'ORD-110',
    tableNo: 'T02',
    customerName: 'Noah Davis',
    orderType: 'Customer Online',
    items: 'Grilled Salmon',
    orderTime: '06:30 PM',
    status: 'Served',
    totalAmount: 1100,
    itemDetails: [
      { name: 'Atlantic Grilled Salmon', qty: 1, price: 1100 }
    ]
  },
  {
    id: 'ORD-111',
    tableNo: 'T03',
    customerName: 'Mason Miller',
    orderType: 'Customer Online',
    items: 'Chicken Wings, Beer',
    orderTime: '07:45 PM',
    status: 'Pending',
    totalAmount: 690,
    itemDetails: [
      { name: 'BBQ Wings', qty: 1, price: 450 },
      { name: 'Craft IPA', qty: 1, price: 240 }
    ]
  },
  {
    id: 'ORD-112',
    tableNo: 'T04',
    customerName: 'Mia Wilson',
    orderType: 'Waiter Added',
    items: 'Dumplings, Noodles',
    orderTime: '07:12 PM',
    status: 'Preparing',
    totalAmount: 740,
    itemDetails: [
      { name: 'Steamed Dim Sum', qty: 1, price: 380 },
      { name: 'Dan Dan Noodles', qty: 1, price: 360 }
    ]
  },
  {
    id: 'ORD-113',
    tableNo: 'T05',
    customerName: 'James Anderson',
    orderType: 'Customer Online',
    items: 'Lamb Chops',
    orderTime: '07:18 PM',
    status: 'Ready',
    totalAmount: 1350,
    itemDetails: [
      { name: 'Herb Crusted Lamb Chops', qty: 1, price: 1350 }
    ]
  },
  {
    id: 'ORD-114',
    tableNo: 'T06',
    customerName: 'Isabella Garcia',
    orderType: 'Waiter Added',
    items: 'Bruschetta, Lasagna',
    orderTime: '06:25 PM',
    status: 'Served',
    totalAmount: 890,
    itemDetails: [
      { name: 'Tomato Basil Bruschetta', qty: 1, price: 310 },
      { name: 'Beef Lasagna', qty: 1, price: 580 }
    ]
  },
  {
    id: 'ORD-115',
    tableNo: 'T07',
    customerName: 'Benjamin Martinez',
    orderType: 'Customer Online',
    items: 'Cheesecake, Coffee',
    orderTime: '06:15 PM',
    status: 'Served',
    totalAmount: 480,
    itemDetails: [
      { name: 'NY Cheesecake', qty: 1, price: 320 },
      { name: 'Cappuccino', qty: 1, price: 160 }
    ]
  },
  {
    id: 'ORD-116',
    tableNo: 'T08',
    customerName: 'Harper Robinson',
    orderType: 'Waiter Added',
    items: 'Sea Bass, Sparkling Water',
    orderTime: '07:22 PM',
    status: 'Preparing',
    totalAmount: 1250,
    itemDetails: [
      { name: 'Pan Seared Sea Bass', qty: 1, price: 1100 },
      { name: 'San Pellegrino', qty: 1, price: 150 }
    ]
  },
  {
    id: 'ORD-117',
    tableNo: 'T01',
    customerName: 'Evelyn Clark',
    orderType: 'Customer Online',
    items: 'Club Sandwich, Ice Tea',
    orderTime: '06:05 PM',
    status: 'Served',
    totalAmount: 510,
    itemDetails: [
      { name: 'Triple Decker Club', qty: 1, price: 360 },
      { name: 'Peach Ice Tea', qty: 1, price: 150 }
    ]
  },
  {
    id: 'ORD-118',
    tableNo: 'T02',
    customerName: 'Alexander White',
    orderType: 'Waiter Added',
    items: 'Truffle Mac & Cheese',
    orderTime: '07:28 PM',
    status: 'Ready',
    totalAmount: 590,
    itemDetails: [
      { name: 'Truffle Mac & Cheese', qty: 1, price: 590 }
    ]
  },
  {
    id: 'ORD-119',
    tableNo: 'T03',
    customerName: 'Charlotte Harris',
    orderType: 'Customer Online',
    items: 'Avocado Toast, Green Juice',
    orderTime: '05:50 PM',
    status: 'Served',
    totalAmount: 460,
    itemDetails: [
      { name: 'Sourdough Avocado Toast', qty: 1, price: 320 },
      { name: 'Cold Pressed Green Juice', qty: 1, price: 140 }
    ]
  },
  {
    id: 'ORD-120',
    tableNo: 'T04',
    customerName: 'Henry Lewis',
    orderType: 'Waiter Added',
    items: 'Fish & Chips',
    orderTime: '07:32 PM',
    status: 'Pending',
    totalAmount: 640,
    itemDetails: [
      { name: 'Crispy Beer Battered Fish & Chips', qty: 1, price: 640 }
    ]
  },
  {
    id: 'ORD-121',
    tableNo: 'T05',
    customerName: 'Amelia Walker',
    orderType: 'Customer Online',
    items: 'Prawn Tempura',
    orderTime: '07:15 PM',
    status: 'Ready',
    totalAmount: 720,
    itemDetails: [
      { name: 'Crispy Prawn Tempura', qty: 1, price: 720 }
    ]
  },
  {
    id: 'ORD-122',
    tableNo: 'T06',
    customerName: 'Sebastian Hall',
    orderType: 'Waiter Added',
    items: 'Ribs, Slaw',
    orderTime: '05:40 PM',
    status: 'Served',
    totalAmount: 1180,
    itemDetails: [
      { name: 'Smoked BBQ Pork Ribs', qty: 1, price: 980 },
      { name: 'House Apple Slaw', qty: 1, price: 200 }
    ]
  },
  {
    id: 'ORD-123',
    tableNo: 'T07',
    customerName: 'Grace Allen',
    orderType: 'Customer Online',
    items: 'Greek Salad',
    orderTime: '05:35 PM',
    status: 'Served',
    totalAmount: 390,
    itemDetails: [
      { name: 'Classic Greek Feta Salad', qty: 1, price: 390 }
    ]
  },
  {
    id: 'ORD-124',
    tableNo: 'T08',
    customerName: 'Jack Young',
    orderType: 'Waiter Added',
    items: 'Steak Tartare',
    orderTime: '07:19 PM',
    status: 'Ready',
    totalAmount: 850,
    itemDetails: [
      { name: 'Prime Beef Steak Tartare', qty: 1, price: 850 }
    ]
  },
  {
    id: 'ORD-125',
    tableNo: 'T01',
    customerName: 'Zoe King',
    orderType: 'Customer Online',
    items: 'Chocolate Lava Cake',
    orderTime: '05:20 PM',
    status: 'Served',
    totalAmount: 380,
    itemDetails: [
      { name: 'Molten Lava Cake with Gelato', qty: 1, price: 380 }
    ]
  },
  {
    id: 'ORD-126',
    tableNo: 'T02',
    customerName: 'Samuel Wright',
    orderType: 'Waiter Added',
    items: 'Duck Confit',
    orderTime: '07:24 PM',
    status: 'Preparing',
    totalAmount: 1290,
    itemDetails: [
      { name: 'Slow Cooked Duck Confit', qty: 1, price: 1290 }
    ]
  },
  {
    id: 'ORD-127',
    tableNo: 'T03',
    customerName: 'Ella Scott',
    orderType: 'Customer Online',
    items: 'Lobster Roll',
    orderTime: '07:26 PM',
    status: 'Ready',
    totalAmount: 1490,
    itemDetails: [
      { name: 'Maine Butter Lobster Roll', qty: 1, price: 1490 }
    ]
  },
  {
    id: 'ORD-128',
    tableNo: 'T04',
    customerName: 'William Green',
    orderType: 'Waiter Added',
    items: 'Beef Sliders',
    orderTime: '05:10 PM',
    status: 'Served',
    totalAmount: 580,
    itemDetails: [
      { name: 'Trio of Wagyu Sliders', qty: 1, price: 580 }
    ]
  },
  {
    id: 'ORD-129',
    tableNo: 'T05',
    customerName: 'Lily Adams',
    orderType: 'Customer Online',
    items: 'Churros, Hot Chocolate',
    orderTime: '05:05 PM',
    status: 'Served',
    totalAmount: 360,
    itemDetails: [
      { name: 'Cinnamon Sugar Churros', qty: 1, price: 240 },
      { name: 'Thick Belgian Hot Cocoa', qty: 1, price: 120 }
    ]
  },
  {
    id: 'ORD-130',
    tableNo: 'T06',
    customerName: 'David Baker',
    orderType: 'Waiter Added',
    items: 'Espresso Martini',
    orderTime: '05:00 PM',
    status: 'Served',
    totalAmount: 490,
    itemDetails: [
      { name: 'Signature Espresso Martini', qty: 1, price: 490 }
    ]
  }
];

// Initial 18 Bills matching Reference Image 1 exactly:
// Total Bills: 18, Paid Bills: 14, Pending Bills: 4, Open Bills: 6
const INITIAL_BILLS = [
  {
    billNo: 'BIL-001',
    orderId: 'ORD-101',
    tableNo: 'T01',
    customerName: 'Sophia Montgomery',
    totalAmount: 850,
    paymentStatus: 'Paid',
    billTime: '07:35 PM',
    paymentMethod: 'UPI / QR',
    items: [
      { name: 'Wood-Fired Truffle Pizza', qty: 1, price: 550 },
      { name: 'Classic Smash Burger', qty: 1, price: 300 }
    ],
    subtotal: 809.52,
    tax: 40.48
  },
  {
    billNo: 'BIL-002',
    orderId: 'ORD-102',
    tableNo: 'T02',
    customerName: 'Daniel Kim',
    totalAmount: 820,
    paymentStatus: 'Pending',
    billTime: '07:40 PM',
    paymentMethod: 'Cash',
    items: [
      { name: 'Creamy Fettuccine Alfredo', qty: 1, price: 520 },
      { name: 'Wild Mushroom Truffle Soup', qty: 1, price: 300 }
    ],
    subtotal: 780.95,
    tax: 39.05
  },
  {
    billNo: 'BIL-003',
    orderId: 'ORD-103',
    tableNo: 'T03',
    customerName: 'Olivia Wilson',
    totalAmount: 450,
    paymentStatus: 'Paid',
    billTime: '07:45 PM',
    paymentMethod: 'Credit Card',
    items: [
      { name: 'Margherita Basil Pizza', qty: 1, price: 450 }
    ],
    subtotal: 428.57,
    tax: 21.43
  },
  {
    billNo: 'BIL-004',
    orderId: 'ORD-104',
    tableNo: 'T04',
    customerName: 'Ava Johnson',
    totalAmount: 620,
    paymentStatus: 'Open',
    billTime: '07:50 PM',
    paymentMethod: 'Unpaid / Active Table',
    items: [
      { name: 'Double Bacon Cheddar Burger', qty: 1, price: 440 },
      { name: 'Parmesan Herb Truffle Fries', qty: 1, price: 180 }
    ],
    subtotal: 590.48,
    tax: 29.52
  },
  {
    billNo: 'BIL-005',
    orderId: 'ORD-105',
    tableNo: 'T05',
    customerName: 'Ethan Brown',
    totalAmount: 420,
    paymentStatus: 'Pending',
    billTime: '07:55 PM',
    paymentMethod: 'Customer Online',
    items: [
      { name: 'Penne Arbiatta', qty: 1, price: 420 }
    ],
    subtotal: 400.00,
    tax: 20.00
  },
  {
    billNo: 'BIL-006',
    orderId: 'ORD-106',
    tableNo: 'T06',
    customerName: 'Lucas Smith',
    totalAmount: 1450,
    paymentStatus: 'Paid',
    billTime: '07:15 PM',
    paymentMethod: 'Credit Card',
    items: [{ name: 'Dry-Aged Ribeye', qty: 1, price: 1200 }, { name: 'House Red Wine', qty: 1, price: 250 }],
    subtotal: 1380.95,
    tax: 69.05
  },
  {
    billNo: 'BIL-007',
    orderId: 'ORD-107',
    tableNo: 'T01',
    customerName: 'Chloe Bennett',
    totalAmount: 520,
    paymentStatus: 'Paid',
    billTime: '07:05 PM',
    paymentMethod: 'UPI / QR',
    items: [{ name: 'Caesar Salad', qty: 1, price: 340 }, { name: 'Berry Fizz Mocktail', qty: 1, price: 180 }],
    subtotal: 495.24,
    tax: 24.76
  },
  {
    billNo: 'BIL-008',
    orderId: 'ORD-108',
    tableNo: 'T07',
    customerName: 'Liam Taylor',
    totalAmount: 780,
    paymentStatus: 'Pending',
    billTime: '07:58 PM',
    paymentMethod: 'UPI Pending',
    items: [{ name: 'Crispy Fish Tacos', qty: 1, price: 480 }, { name: 'Loaded Nachos', qty: 1, price: 300 }],
    subtotal: 742.86,
    tax: 37.14
  },
  {
    billNo: 'BIL-009',
    orderId: 'ORD-109',
    tableNo: 'T08',
    customerName: 'Emma Watson',
    totalAmount: 960,
    paymentStatus: 'Paid',
    billTime: '07:22 PM',
    paymentMethod: 'Cash',
    items: [{ name: 'Saffron Risotto', qty: 1, price: 620 }, { name: 'Classic Tiramisu', qty: 1, price: 340 }],
    subtotal: 914.29,
    tax: 45.71
  },
  {
    billNo: 'BIL-010',
    orderId: 'ORD-110',
    tableNo: 'T02',
    customerName: 'Noah Davis',
    totalAmount: 1100,
    paymentStatus: 'Paid',
    billTime: '06:55 PM',
    paymentMethod: 'Credit Card',
    items: [{ name: 'Atlantic Grilled Salmon', qty: 1, price: 1100 }],
    subtotal: 1047.62,
    tax: 52.38
  },
  {
    billNo: 'BIL-011',
    orderId: 'ORD-111',
    tableNo: 'T03',
    customerName: 'Mason Miller',
    totalAmount: 690,
    paymentStatus: 'Pending',
    billTime: '08:02 PM',
    paymentMethod: 'Split Bill',
    items: [{ name: 'BBQ Wings', qty: 1, price: 450 }, { name: 'Craft IPA', qty: 1, price: 240 }],
    subtotal: 657.14,
    tax: 32.86
  },
  {
    billNo: 'BIL-012',
    orderId: 'ORD-112',
    tableNo: 'T04',
    customerName: 'Mia Wilson',
    totalAmount: 740,
    paymentStatus: 'Paid',
    billTime: '07:30 PM',
    paymentMethod: 'UPI / QR',
    items: [{ name: 'Steamed Dim Sum', qty: 1, price: 380 }, { name: 'Dan Dan Noodles', qty: 1, price: 360 }],
    subtotal: 704.76,
    tax: 35.24
  },
  {
    billNo: 'BIL-013',
    orderId: 'ORD-113',
    tableNo: 'T05',
    customerName: 'James Anderson',
    totalAmount: 1350,
    paymentStatus: 'Paid',
    billTime: '07:38 PM',
    paymentMethod: 'Credit Card',
    items: [{ name: 'Herb Crusted Lamb Chops', qty: 1, price: 1350 }],
    subtotal: 1285.71,
    tax: 64.29
  },
  {
    billNo: 'BIL-014',
    orderId: 'ORD-114',
    tableNo: 'T06',
    customerName: 'Isabella Garcia',
    totalAmount: 890,
    paymentStatus: 'Paid',
    billTime: '06:45 PM',
    paymentMethod: 'Cash',
    items: [{ name: 'Tomato Basil Bruschetta', qty: 1, price: 310 }, { name: 'Beef Lasagna', qty: 1, price: 580 }],
    subtotal: 847.62,
    tax: 42.38
  },
  {
    billNo: 'BIL-015',
    orderId: 'ORD-115',
    tableNo: 'T07',
    customerName: 'Benjamin Martinez',
    totalAmount: 480,
    paymentStatus: 'Paid',
    billTime: '06:35 PM',
    paymentMethod: 'UPI / QR',
    items: [{ name: 'NY Cheesecake', qty: 1, price: 320 }, { name: 'Cappuccino', qty: 1, price: 160 }],
    subtotal: 457.14,
    tax: 22.86
  },
  {
    billNo: 'BIL-016',
    orderId: 'ORD-116',
    tableNo: 'T08',
    customerName: 'Harper Robinson',
    totalAmount: 1250,
    paymentStatus: 'Paid',
    billTime: '07:42 PM',
    paymentMethod: 'Credit Card',
    items: [{ name: 'Pan Seared Sea Bass', qty: 1, price: 1100 }, { name: 'San Pellegrino', qty: 1, price: 150 }],
    subtotal: 1190.48,
    tax: 59.52
  },
  {
    billNo: 'BIL-017',
    orderId: 'ORD-117',
    tableNo: 'T01',
    customerName: 'Evelyn Clark',
    totalAmount: 510,
    paymentStatus: 'Paid',
    billTime: '06:20 PM',
    paymentMethod: 'UPI / QR',
    items: [{ name: 'Triple Decker Club', qty: 1, price: 360 }, { name: 'Peach Ice Tea', qty: 1, price: 150 }],
    subtotal: 485.71,
    tax: 24.29
  },
  {
    billNo: 'BIL-018',
    orderId: 'ORD-118',
    tableNo: 'T02',
    customerName: 'Alexander White',
    totalAmount: 590,
    paymentStatus: 'Paid',
    billTime: '07:48 PM',
    paymentMethod: 'Credit Card',
    items: [{ name: 'Truffle Mac & Cheese', qty: 1, price: 590 }],
    subtotal: 561.90,
    tax: 28.10
  }
];

// Custom Diner Booth SVG matching Reference Image 2 exactly
const DinerBoothIcon = ({ className = "w-7 h-7" }) => (
  <svg 
    className={className} 
    viewBox="0 0 28 28" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2.2" 
    strokeLinecap="round" 
    strokeLinejoin="round"
  >
    {/* High backrest arch with horizontal slit */}
    <path d="M5.5 12V7a4 4 0 0 1 4-4h9a4 4 0 0 1 4 4v5" />
    <path d="M8.5 7.5h11" />
    {/* Rounded side armrests */}
    <path d="M4 11a1.8 1.8 0 0 0-1.8 1.8v1.4a1.8 1.8 0 0 0 1.8 1.8h1.5" />
    <path d="M24 11a1.8 1.8 0 0 1 1.8 1.8v1.4a1.8 1.8 0 0 1-1.8 1.8h-1.5" />
    {/* Bench seat cushion */}
    <rect x="3.5" y="12" width="21" height="4" rx="1.5" />
    {/* 4 legs with outer splay */}
    <path d="M5.5 16l-2 5.5" />
    <path d="M10 16v5.5" />
    <path d="M18 16v5.5" />
    <path d="M22.5 16l2 5.5" />
  </svg>
);

// Custom Dining Chair SVG for Stat Card 1 matching Reference Image 2
const DiningChairIcon = ({ className = "w-6 h-6" }) => (
  <svg 
    className={className} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2.2" 
    strokeLinecap="round" 
    strokeLinejoin="round"
  >
    <path d="M7 4h10a2 2 0 0 1 2 2v6H5V6a2 2 0 0 1 2-2z" />
    <rect x="4" y="12" width="16" height="3" rx="1.2" />
    <path d="M6 15l-1 5" />
    <path d="M9.5 15v5" />
    <path d="M14.5 15v5" />
    <path d="M18 15l1 5" />
  </svg>
);

// Custom Table with Chairs SVG matching Reference Image inside Table Details Drawer
const TableChairsIcon = ({ className = "w-7 h-7" }) => (
  <svg 
    className={className} 
    viewBox="0 0 28 28" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2.2" 
    strokeLinecap="round" 
    strokeLinejoin="round"
  >
    {/* Left Chair */}
    <path d="M5 8v12" />
    <path d="M5 14.5h4" />
    <path d="M9 14.5v5.5" />

    {/* Center Table */}
    <path d="M8 10h12" />
    <path d="M14 10v10" />
    <path d="M10.5 20h7" />

    {/* Right Chair */}
    <path d="M23 8v12" />
    <path d="M19 14.5h4" />
    <path d="M19 14.5v5.5" />
  </svg>
);

export const WaiterPortal = () => {
  const navigate = useNavigate();
  // Default to 'my-orders' tab to match the reference page requested
  const [activeTab, setActiveTab] = useState('my-orders');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const profileDropdownRef = useRef(null);

  // Close profile dropdown when clicked outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileDropdownRef.current && !profileDropdownRef.current.contains(event.target)) {
        setProfileDropdownOpen(false);
      }
    };
    if (profileDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [profileDropdownOpen]);

  // Search & Filter for My Tables page
  const [tableFilter, setTableFilter] = useState('All Tables');
  const [searchTableQuery, setSearchTableQuery] = useState('');
  const [selectedFloor, setSelectedFloor] = useState('Floor 1');

  // Selected Table (default to T02 so T02 is selected with card open matching Reference Image 1)
  const [selectedTableId, setSelectedTableId] = useState(2);
  // Side Drawer Open (default to true so My Tables opens in the exact 3x3 + Details Card layout of Reference Image 1)
  const [isSideDrawerOpen, setIsSideDrawerOpen] = useState(true);

  // States for My Orders Page (Reference Screenshot)
  const [myOrdersList, setMyOrdersList] = useState(INITIAL_MY_ORDERS);
  const [myOrdersStatusFilter, setMyOrdersStatusFilter] = useState('All Orders');
  const [myOrdersSearchQuery, setMyOrdersSearchQuery] = useState('');
  const [myOrdersTableFilter, setMyOrdersTableFilter] = useState('All');
  const [tableFilterDropdownOpen, setTableFilterDropdownOpen] = useState(false);
  const [sortColumn, setSortColumn] = useState('id');
  const [sortOrder, setSortOrder] = useState('asc');
  const [selectedViewOrder, setSelectedViewOrder] = useState(null);

  // Sort handler for My Orders
  const handleSort = (column) => {
    if (sortColumn === column) {
      setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(column);
      setSortOrder('asc');
    }
  };

  // Status updater for My Orders
  const handleUpdateMyOrderStatus = (orderId, newStatus) => {
    setMyOrdersList(prev => prev.map(o => {
      if (o.id === orderId) {
        return { ...o, status: newStatus };
      }
      return o;
    }));
    if (selectedViewOrder && selectedViewOrder.id === orderId) {
      setSelectedViewOrder(prev => ({ ...prev, status: newStatus }));
    }
  };

  // Helpers for Station, Priority and Items count matching reference format
  const getOrderStation = (order) => {
    if (!order) return 'Main Kitchen';
    if (order.station) return order.station;
    const itemsLower = (order.items || '').toLowerCase();
    if (itemsLower.includes('pizza')) return 'Pizza Station';
    if (itemsLower.includes('burger') || itemsLower.includes('grill') || itemsLower.includes('fries') || itemsLower.includes('steak')) return 'Grill Station';
    if (itemsLower.includes('dessert') || itemsLower.includes('cake') || itemsLower.includes('tiramisu')) return 'Dessert Station';
    if (itemsLower.includes('drink') || itemsLower.includes('beverage') || itemsLower.includes('wine') || itemsLower.includes('mocktail') || itemsLower.includes('coffee') || itemsLower.includes('tea')) return 'Beverage Station';
    if (itemsLower.includes('salad') || itemsLower.includes('soup') || itemsLower.includes('starter') || itemsLower.includes('tacos') || itemsLower.includes('nachos')) return 'Starter Station';
    return 'Main Kitchen';
  };

  const getOrderPriority = (order) => {
    if (!order) return 'Normal';
    if (order.priority) return order.priority;
    if (order.status === 'Pending') return 'Urgent';
    if (order.status === 'Preparing') return 'High';
    if (order.status === 'Ready') return 'Medium';
    return 'Normal';
  };

  const getOrderItemsCount = (order) => {
    if (!order) return 1;
    if (order.itemDetails && order.itemDetails.length > 0) {
      return order.itemDetails.reduce((sum, item) => sum + (item.qty || 1), 0);
    }
    if (order.items) {
      return order.items.split(',').filter(Boolean).length || 1;
    }
    return 1;
  };

  // Exact Counts for Stat Cards: Served (12), Ready (8), Preparing (6), Pending (4), Total (30)
  const myOrdersCounts = useMemo(() => {
    const served = myOrdersList.filter(o => o.status === 'Served').length;
    const ready = myOrdersList.filter(o => o.status === 'Ready').length;
    const preparing = myOrdersList.filter(o => o.status === 'Preparing').length;
    const pending = myOrdersList.filter(o => o.status === 'Pending').length;
    const total = myOrdersList.length;
    return { served, ready, preparing, pending, total };
  }, [myOrdersList]);

  // Filtered & Sorted orders for My Orders table
  const filteredAndSortedMyOrders = useMemo(() => {
    return myOrdersList
      .filter(order => {
        // Status filter
        if (myOrdersStatusFilter !== 'All Orders' && order.status.toLowerCase() !== myOrdersStatusFilter.toLowerCase()) {
          return false;
        }
        // Table filter
        if (myOrdersTableFilter !== 'All' && order.tableNo !== myOrdersTableFilter) {
          return false;
        }
        // Search query
        if (myOrdersSearchQuery.trim()) {
          const q = myOrdersSearchQuery.toLowerCase();
          const matchesId = order.id.toLowerCase().includes(q);
          const matchesCustomer = order.customerName.toLowerCase().includes(q);
          const matchesItems = order.items.toLowerCase().includes(q);
          const matchesTable = order.tableNo.toLowerCase().includes(q);
          const matchesStation = getOrderStation(order).toLowerCase().includes(q);
          const matchesPriority = getOrderPriority(order).toLowerCase().includes(q);
          if (!matchesId && !matchesCustomer && !matchesItems && !matchesTable && !matchesStation && !matchesPriority) {
            return false;
          }
        }
        return true;
      })
      .sort((a, b) => {
        let valA, valB;
        if (sortColumn === 'priority') {
          valA = getOrderPriority(a);
          valB = getOrderPriority(b);
        } else if (sortColumn === 'station') {
          valA = getOrderStation(a);
          valB = getOrderStation(b);
        } else if (sortColumn === 'items') {
          valA = getOrderItemsCount(a);
          valB = getOrderItemsCount(b);
        } else if (sortColumn === 'totalAmount') {
          valA = Number(a.totalAmount) || 0;
          valB = Number(b.totalAmount) || 0;
        } else {
          valA = a[sortColumn];
          valB = b[sortColumn];
        }

        if (typeof valA === 'string') {
          valA = valA.toLowerCase();
          valB = valB.toLowerCase();
        }

        if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
        if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
        return 0;
      });
  }, [myOrdersList, myOrdersStatusFilter, myOrdersTableFilter, myOrdersSearchQuery, sortColumn, sortOrder]);

  // Pagination for My Orders (Defaults to 5 items per page matching design)
  const [myOrdersPage, setMyOrdersPage] = useState(1);
  const [myOrdersPerPage, setMyOrdersPerPage] = useState(5);
  const totalMyOrdersPages = Math.ceil(filteredAndSortedMyOrders.length / myOrdersPerPage) || 1;
  const paginatedMyOrders = useMemo(() => {
    const start = (myOrdersPage - 1) * myOrdersPerPage;
    return filteredAndSortedMyOrders.slice(start, start + myOrdersPerPage);
  }, [filteredAndSortedMyOrders, myOrdersPage, myOrdersPerPage]);

  // Helper to generate unique Order ID based on order details (Table No. and Order Time)
  const generateOrderIdFromDetails = (tableNo, orderTime, existingOrders = []) => {
    const cleanTable = (tableNo || 'T01').replace(/^Table\s*/i, '').trim() || 'T01';
    
    let timePart = '';
    if (orderTime && typeof orderTime === 'string') {
      const timeMatch = orderTime.match(/(\d{1,2}):(\d{2})/);
      if (timeMatch) {
        timePart = `${String(timeMatch[1]).padStart(2, '0')}${timeMatch[2]}`;
      } else {
        const digits = orderTime.replace(/\D/g, '');
        if (digits.length >= 2) {
          timePart = digits.slice(0, 4).padStart(4, '0');
        }
      }
    }

    if (!timePart) {
      const now = new Date();
      timePart = `${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}`;
    }

    const baseId = `ORD-${cleanTable}-${timePart}`;

    // Ensure uniqueness across existing orders
    let uniqueId = baseId;
    let counter = 1;
    const existingIds = new Set((existingOrders || []).map(o => (o.id || o.orderId || '').toUpperCase()));
    
    while (existingIds.has(uniqueId.toUpperCase())) {
      uniqueId = `${baseId}-${counter}`;
      counter++;
    }

    return uniqueId;
  };

  // Add New Order Modal state matching table columns exactly
  const [newOrderModalOpen, setNewOrderModalOpen] = useState(false);
  const [newOrderFormData, setNewOrderFormData] = useState({
    orderId: 'ORD-T01-0745',
    tableNo: 'T01',
    customerName: '',
    orderType: 'Waiter Added',
    items: '',
    orderTime: '07:45 PM',
    status: 'Preparing',
    priority: 'Normal',
    station: 'Main Kitchen',
    totalAmount: ''
  });

  const handleCreateNewOrder = (e) => {
    e.preventDefault();
    if (!newOrderFormData.customerName.trim() || !newOrderFormData.items.trim()) {
      alert('Please fill in Customer Name and Ordered Items.');
      return;
    }

    const orderId = newOrderFormData.orderId || generateOrderIdFromDetails(newOrderFormData.tableNo, newOrderFormData.orderTime, myOrdersList);

    const now = new Date();
    const formattedTime = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const newOrder = {
      id: orderId,
      tableNo: newOrderFormData.tableNo,
      customerName: newOrderFormData.customerName.trim(),
      orderType: newOrderFormData.orderType,
      items: newOrderFormData.items.trim(),
      orderTime: newOrderFormData.orderTime || formattedTime,
      status: newOrderFormData.status,
      priority: newOrderFormData.priority || 'Normal',
      station: newOrderFormData.station || 'Main Kitchen',
      totalAmount: Number(newOrderFormData.totalAmount) || 500,
      itemDetails: newOrderFormData.items.split(',').map(item => ({
        name: item.trim(),
        qty: 1,
        price: Math.round((Number(newOrderFormData.totalAmount) || 500) / (newOrderFormData.items.split(',').length || 1))
      })),
      notes: 'Added via Waiter Portal'
    };

    setMyOrdersList(prev => [newOrder, ...prev]);
    setMyOrdersPage(1);
    setNewOrderModalOpen(false);
    
    const nextTable = 'T01';
    const nextTime = '07:45 PM';
    setNewOrderFormData({
      orderId: generateOrderIdFromDetails(nextTable, nextTime, [newOrder, ...myOrdersList]),
      tableNo: nextTable,
      customerName: '',
      orderType: 'Waiter Added',
      items: '',
      orderTime: nextTime,
      status: 'Preparing',
      priority: 'Normal',
      station: 'Main Kitchen',
      totalAmount: ''
    });

    alert(`Order ${orderId} added successfully to Table ${newOrder.tableNo}!`);
  };

  // States for Billing & Requests Page (Exact Reference Image 1)
  const [billsList, setBillsList] = useState(INITIAL_BILLS);
  const [billingSearchQuery, setBillingSearchQuery] = useState('');
  const [billingStatusFilter, setBillingStatusFilter] = useState('All');
  const [billingFilterDropdownOpen, setBillingFilterDropdownOpen] = useState(false);
  const [selectedBillModal, setSelectedBillModal] = useState(null);
  const [newBillModalOpen, setNewBillModalOpen] = useState(false);
  const [newBillData, setNewBillData] = useState({
    tableNo: 'T01',
    customerName: '',
    amount: '',
    paymentStatus: 'Pending',
    paymentMethod: 'UPI / QR'
  });

  // Pagination for Billing & Requests (Defaults to 5 items per page matching design)
  const [billingPage, setBillingPage] = useState(1);
  const [billingPerPage, setBillingPerPage] = useState(5);

  // Handler to update bill payment status
  const handleUpdateBillStatus = (billNo, newStatus) => {
    setBillsList(prev => prev.map(b => {
      if (b.billNo === billNo) {
        return { ...b, paymentStatus: newStatus };
      }
      return b;
    }));
    if (selectedBillModal && selectedBillModal.billNo === billNo) {
      setSelectedBillModal(prev => ({ ...prev, paymentStatus: newStatus }));
    }
  };

  // Handler to create new bill
  const handleCreateNewBill = (e) => {
    e.preventDefault();
    const cleanAmount = Number(newBillData.amount) || 500;
    const nextNum = billsList.length + 1;
    const formattedBillNo = `BIL-${nextNum < 10 ? '00' : nextNum < 100 ? '0' : ''}${nextNum}`;
    const formattedOrderId = `ORD-${Math.floor(100 + Math.random() * 900)}`;
    const newBill = {
      billNo: formattedBillNo,
      orderId: formattedOrderId,
      tableNo: newBillData.tableNo || 'T01',
      customerName: newBillData.customerName || `Guest (${newBillData.tableNo || 'T01'})`,
      totalAmount: cleanAmount,
      paymentStatus: newBillData.paymentStatus || 'Pending',
      billTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      paymentMethod: newBillData.paymentMethod || 'UPI / QR',
      items: [
        { name: 'Dining Service', qty: 1, price: cleanAmount }
      ],
      subtotal: Number((cleanAmount * 0.95).toFixed(2)),
      tax: Number((cleanAmount * 0.05).toFixed(2))
    };

    setBillsList(prev => [newBill, ...prev]);
    setNewBillModalOpen(false);
    setNewBillData({
      tableNo: 'T01',
      customerName: '',
      amount: '',
      paymentStatus: 'Pending',
      paymentMethod: 'UPI / QR'
    });
    alert(`Bill ${formattedBillNo} created successfully!`);
  };

  // Stat metrics for Billing: Total (18), Paid (14), Pending (4), Open (6) matching Image 1
  const billingCounts = useMemo(() => {
    const total = billsList.length;
    const paid = billsList.filter(b => b.paymentStatus === 'Paid').length;
    const pending = billsList.filter(b => b.paymentStatus === 'Pending').length;
    const open = 6;
    return { total, paid, pending, open };
  }, [billsList]);

  // Filtered bills for Table
  const filteredBills = useMemo(() => {
    return billsList.filter(bill => {
      if (billingStatusFilter !== 'All' && bill.paymentStatus.toLowerCase() !== billingStatusFilter.toLowerCase()) {
        return false;
      }
      if (billingSearchQuery.trim()) {
        const q = billingSearchQuery.toLowerCase();
        const matchesBillNo = bill.billNo.toLowerCase().includes(q);
        const matchesCustomer = bill.customerName.toLowerCase().includes(q);
        const matchesOrder = bill.orderId.toLowerCase().includes(q);
        const matchesTable = bill.tableNo.toLowerCase().includes(q);
        if (!matchesBillNo && !matchesCustomer && !matchesOrder && !matchesTable) {
          return false;
        }
      }
      return true;
    });
  }, [billsList, billingStatusFilter, billingSearchQuery]);

  const totalBillingPages = Math.ceil(filteredBills.length / billingPerPage) || 1;
  const paginatedBills = useMemo(() => {
    const start = (billingPage - 1) * billingPerPage;
    return filteredBills.slice(start, start + billingPerPage);
  }, [filteredBills, billingPage, billingPerPage]);

  // Profile and Avatar Configuration
  const DEFAULT_AVATAR = "/images/rohit-avatar.jpg";
  const FALLBACK_AVATAR = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ccircle cx='50' cy='50' r='50' fill='%23541525'/%3E%3Ccircle cx='50' cy='38' r='18' fill='%23FFFFFF'/%3E%3Cpath d='M22 84 C22 66, 35 58, 50 58 C65 58, 78 66, 78 84 Z' fill='%23FFFFFF'/%3E%3C/svg%3E";

  const PRESET_AVATARS = [
    { id: 'av1', label: 'Rohit Sharma (Default)', url: '/images/rohit-avatar.jpg' },
    { id: 'av2', label: 'Default Silhouette', url: FALLBACK_AVATAR },
    { id: 'av3', label: 'Professional Host', url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=300&q=80' },
    { id: 'av4', label: 'Executive Service', url: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=300&q=80' },
    { id: 'av5', label: 'Modern Waiter', url: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=300&q=80' },
    { id: 'av6', label: 'Floor Specialist', url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80' }
  ];

  const fileInputRef = useRef(null);
  const [photoModalOpen, setPhotoModalOpen] = useState(false);
  const [photoSuccessMsg, setPhotoSuccessMsg] = useState('');

  // Profile Data state matching Reference Image 1 exactly (with localStorage sync)
  const [profileData, setProfileData] = useState(() => {
    let savedData = null;
    try {
      const stored = localStorage.getItem('waiter_profile_data');
      if (stored) {
        savedData = JSON.parse(stored);
        // Purge obsolete buggy unsplash avatar if previously saved
        if (savedData?.avatar && savedData.avatar.includes('photo-1500648767791-00dcc994a43e')) {
          savedData.avatar = null;
        }
      }
    } catch (e) {}
    
    let savedAvatar = null;
    try {
      savedAvatar = localStorage.getItem('waiter_profile_avatar');
      // Purge obsolete buggy unsplash avatar if previously saved
      if (savedAvatar && savedAvatar.includes('photo-1500648767791-00dcc994a43e')) {
        savedAvatar = null;
        localStorage.removeItem('waiter_profile_avatar');
      }
    } catch (e) {}

    return {
      name: savedData?.name || 'Rohit Sharma',
      role: savedData?.role || 'Waiter',
      email: savedData?.email || 'rohit.sharma@lunar.com',
      phone: savedData?.phone || '+91 98765 43210',
      location: savedData?.location || 'Mumbai, India',
      gender: savedData?.gender || 'Male',
      dob: savedData?.dob || '15 Apr 1998',
      employeeId: savedData?.employeeId || 'EMP-001',
      department: savedData?.department || 'Service',
      joiningDate: savedData?.joiningDate || '10 Jan 2025',
      avatar: savedAvatar || savedData?.avatar || DEFAULT_AVATAR
    };
  });

  const [editProfileModalOpen, setEditProfileModalOpen] = useState(false);
  const [editProfileForm, setEditProfileForm] = useState(() => ({ ...profileData }));

  const updateProfileAvatar = (newAvatarUrl) => {
    setProfileData(prev => {
      const updated = { ...prev, avatar: newAvatarUrl };
      try {
        localStorage.setItem('waiter_profile_data', JSON.stringify(updated));
        localStorage.setItem('waiter_profile_avatar', newAvatarUrl);
      } catch (e) {}
      return updated;
    });
    setEditProfileForm(prev => ({ ...prev, avatar: newAvatarUrl }));
    setPhotoSuccessMsg('Photo updated successfully!');
    setTimeout(() => setPhotoSuccessMsg(''), 2500);
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please select an image file (JPEG, PNG, WEBP, etc.)');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('Image file size must be less than 5MB');
      return;
    }

    const reader = new FileReader();
    reader.onload = (uploadEvent) => {
      const dataUrl = uploadEvent.target.result;
      updateProfileAvatar(dataUrl);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleDeletePhoto = () => {
    // If currently displaying custom photo or preset, reset back to Rohit Sharma default
    // If already displaying Rohit's photo, remove to default silhouette
    const targetAvatar = (profileData.avatar === DEFAULT_AVATAR) ? FALLBACK_AVATAR : DEFAULT_AVATAR;

    setProfileData(prev => {
      const updated = { ...prev, avatar: targetAvatar };
      try {
        localStorage.setItem('waiter_profile_data', JSON.stringify(updated));
        localStorage.setItem('waiter_profile_avatar', targetAvatar);
      } catch (e) {}
      return updated;
    });
    setEditProfileForm(prev => ({ ...prev, avatar: targetAvatar }));
    setPhotoSuccessMsg(targetAvatar === FALLBACK_AVATAR ? 'Photo removed (using default avatar)' : 'Photo reset to Rohit Sharma default');
    setTimeout(() => setPhotoSuccessMsg(''), 2500);
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    setProfileData({ ...editProfileForm });
    try {
      localStorage.setItem('waiter_profile_data', JSON.stringify(editProfileForm));
      localStorage.setItem('waiter_profile_avatar', editProfileForm.avatar);
    } catch (e) {}
    setEditProfileModalOpen(false);
    alert('Profile updated successfully!');
  };

  const { 
    tables, 
    sessions, 
    orders, 
    menuItems, 
    placeOrder, 
    updateOrderStatus, 
    currentUser,
    logout
  } = useAppStore();

  const waiterProfile = currentUser || DEMO_USERS.waiter;

  // Exact 9 Tables Data matching Reference Image 1
  const assigned9TablesData = useMemo(() => {
    return [
      {
        id: 1,
        tableNo: 'T01',
        number: 1,
        status: 'Available',
        stage: 'Available',
        seats: '4 Seats',
        capacity: 4,
        floor: 'Floor 1',
        section: 'Indoor'
      },
      {
        id: 2,
        tableNo: 'T02',
        number: 2,
        status: 'Occupied',
        stage: 'Preparing',
        seats: '4 Seats',
        capacity: 4,
        floor: 'Floor 1',
        section: 'Indoor',
        customer: {
          name: 'Daniel Kim',
          guests: '2 People'
        },
        seatingTime: '07:15 PM',
        orderItems: [
          { name: 'Pasta Alfredo', qty: 1 },
          { name: 'Garlic Bread', qty: 1 },
          { name: 'Ice Tea', qty: 2 }
        ],
        orderStatus: 'Preparing',
        specialRequests: 'Less spicy',
        serviceRequests: 'Extra plates'
      },
      {
        id: 3,
        tableNo: 'T03',
        number: 3,
        status: 'Available',
        stage: 'Available',
        seats: '2 Seats',
        capacity: 2,
        floor: 'Floor 1',
        section: 'Indoor'
      },
      {
        id: 4,
        tableNo: 'T04',
        number: 4,
        status: 'Reserved',
        stage: 'Reserved',
        seats: '6 Seats',
        capacity: 6,
        floor: 'Floor 1',
        section: 'Terrace',
        customer: {
          name: 'Sophia Montgomery',
          guests: '6 People'
        },
        seatingTime: '08:00 PM',
        orderItems: [],
        orderStatus: 'Pending',
        specialRequests: 'Window view requested',
        serviceRequests: 'High chair needed'
      },
      {
        id: 5,
        tableNo: 'T05',
        number: 5,
        status: 'Available',
        stage: 'Available',
        seats: '4 Seats',
        capacity: 4,
        floor: 'Floor 1',
        section: 'Indoor'
      },
      {
        id: 6,
        tableNo: 'T06',
        number: 6,
        status: 'Occupied',
        stage: 'Preparing',
        seats: '2 Seats',
        capacity: 2,
        floor: 'Floor 1',
        section: 'Indoor',
        customer: {
          name: 'Elena Rostova',
          guests: '2 People'
        },
        seatingTime: '07:20 PM',
        orderItems: [
          { name: 'Burrata Salad', qty: 1 },
          { name: 'Wild Mushroom Pappardelle', qty: 2 }
        ],
        orderStatus: 'Preparing',
        specialRequests: 'No garlic in salad',
        serviceRequests: 'Warm water'
      },
      {
        id: 7,
        tableNo: 'T07',
        number: 7,
        status: 'Available',
        stage: 'Available',
        seats: '4 Seats',
        capacity: 4,
        floor: 'Floor 1',
        section: 'Indoor'
      },
      {
        id: 8,
        tableNo: 'T08',
        number: 8,
        status: 'Occupied',
        stage: 'Preparing',
        seats: '6 Seats',
        capacity: 6,
        floor: 'Floor 1',
        section: 'Indoor',
        customer: {
          name: 'Marcus Brody',
          guests: '4 People'
        },
        seatingTime: '07:40 PM',
        orderItems: [
          { name: 'Ribeye Steak', qty: 2 },
          { name: 'Truffle Fries', qty: 1 }
        ],
        orderStatus: 'Preparing',
        specialRequests: 'Medium rare',
        serviceRequests: 'Water refill'
      },
      {
        id: 9,
        tableNo: 'T09',
        number: 9,
        status: 'Available',
        stage: 'Available',
        seats: '2 Seats',
        capacity: 2,
        floor: 'Floor 1',
        section: 'Indoor'
      }
    ];
  }, []);

  // Filtered tables based on Search & Status Pill
  const filteredAssignedTables = useMemo(() => {
    return assigned9TablesData.filter(t => {
      // Search matching
      if (searchTableQuery.trim() !== '') {
        const query = searchTableQuery.toLowerCase();
        const matchesNo = t.tableNo.toLowerCase().includes(query);
        const matchesStatus = t.status.toLowerCase().includes(query);
        const matchesCust = t.customer?.name?.toLowerCase().includes(query);
        if (!matchesNo && !matchesStatus && !matchesCust) return false;
      }

      // Filter matching
      if (tableFilter === 'All Tables') return true;
      if (tableFilter === 'Occupied') return t.status === 'Occupied';
      if (tableFilter === 'Available') return t.status === 'Available';
      if (tableFilter === 'Reserved') return t.status === 'Reserved';
      if (tableFilter === 'Order Pending') return t.stage === 'Order Pending';
      if (tableFilter === 'Preparing') return t.stage === 'Preparing' || t.orderStatus === 'Preparing';
      if (tableFilter === 'Ready to Serve') return t.stage === 'Ready to Serve';
      if (tableFilter === 'Bill Requested') return t.stage === 'Bill Requested';
      if (tableFilter === 'Cleaning') return t.stage === 'Cleaning';

      return true;
    });
  }, [assigned9TablesData, tableFilter, searchTableQuery]);

  // Current active table selected for Right Drawer
  const activeSideTable = useMemo(() => {
    return assigned9TablesData.find(t => t.id === selectedTableId) || assigned9TablesData[1];
  }, [assigned9TablesData, selectedTableId]);

  // Exact 3 reference Upcoming Orders from Dashboard Reference
  const referenceUpcomingOrders = useMemo(() => {
    return [
      {
        id: 'ORD-7824',
        tableNo: 'T02',
        items: '2 Items',
        status: 'Preparing',
        time: '2 min ago'
      },
      {
        id: 'ORD-7825',
        tableNo: 'T05',
        items: '3 Items',
        status: 'Ready',
        time: '1 min ago'
      },
      {
        id: 'ORD-7826',
        tableNo: 'T08',
        items: '1 Item',
        status: 'Served',
        time: 'Just now'
      }
    ];
  }, []);

  // Order taking state & modal
  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [selectedTableNumber, setSelectedTableNumber] = useState(2);
  const [selectedMenuItems, setSelectedMenuItems] = useState([]);
  const [orderNotes, setOrderNotes] = useState('');
  const [menuSearch, setMenuSearch] = useState('');

  // Table details / bill modal
  const [viewSessionModal, setViewSessionModal] = useState(null);
  const [selectedOrderDetails, setSelectedOrderDetails] = useState(null);

  // Status Filter for Order Management
  const [orderStatusFilter, setOrderStatusFilter] = useState('All');

  // Handle Logout (Navigates to Login page)
  const handleLogout = () => {
    if (logout) logout();
    navigate('/login');
  };

  // Add item to ticket
  const handleAddDish = (item) => {
    setSelectedMenuItems(prev => {
      const existing = prev.find(i => i.id === item.id);
      if (existing) {
        return prev.map(i => i.id === item.id ? { ...i, qty: i.qty + 1 } : i);
      }
      return [...prev, { ...item, qty: 1, notes: '' }];
    });
  };

  const handleUpdateItemQty = (id, delta) => {
    setSelectedMenuItems(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = item.qty + delta;
        return newQty > 0 ? { ...item, qty: newQty } : null;
      }
      return item;
    }).filter(Boolean));
  };

  // Submit order to KDS
  const handleCreateOrderSubmit = (e) => {
    e.preventDefault();
    if (selectedMenuItems.length === 0) {
      alert('Please add at least one dish to the order ticket.');
      return;
    }

    const tableObj = tables.find(t => t.number === Number(selectedTableNumber));
    let targetSessionId = tableObj?.activeSessionId;

    if (!targetSessionId) {
      const activeSession = sessions.find(s => s.tableNumber === Number(selectedTableNumber) && s.status === 'Active');
      targetSessionId = activeSession ? activeSession.sessionId : '000001';
    }

    const orderId = placeOrder({
      sessionId: targetSessionId,
      tableNumber: Number(selectedTableNumber),
      items: selectedMenuItems.map(m => ({
        id: m.id,
        name: m.name,
        price: m.price,
        qty: m.qty,
        notes: m.notes || orderNotes
      })),
      placedBy: `Waiter (${waiterProfile.name})`,
      waiter: waiterProfile.name
    });

    const cleanNum = Number(selectedTableNumber);
    const tableNoFormatted = cleanNum < 10 ? `T0${cleanNum}` : `T${cleanNum}`;
    const itemsSummary = selectedMenuItems.map(m => m.name).join(', ');
    const totalCalc = selectedMenuItems.reduce((s, it) => s + (it.price * it.qty), 0);

    // Prepend to My Orders list so new orders appear immediately
    const newMyOrder = {
      id: orderId || `ORD-${Math.floor(100 + Math.random() * 900)}`,
      tableNo: tableNoFormatted,
      customerName: `Table ${cleanNum} Guest`,
      orderType: 'Waiter Added',
      items: itemsSummary,
      orderTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'Pending',
      totalAmount: totalCalc,
      itemDetails: selectedMenuItems.map(m => ({
        name: m.name,
        qty: m.qty,
        price: m.price,
        notes: m.notes || orderNotes
      })),
      notes: orderNotes
    };

    setMyOrdersList(prev => [newMyOrder, ...prev]);

    setSelectedMenuItems([]);
    setOrderNotes('');
    setOrderModalOpen(false);
    alert(`Order #${orderId} successfully dispatched to Kitchen Display System for Table ${selectedTableNumber}!`);
  };

  // Sidebar navigation items:
  // Dashboard, My Tables, My Order, Billing & Requests, My Profile
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'tables', label: 'My Tables', icon: UtensilsCrossed },
    { id: 'my-orders', label: 'My Order', icon: ShoppingCart },
    { id: 'billing', label: 'Billing & Requests', icon: Receipt },
    { id: 'profile', label: 'My Profile', icon: UserIcon },
  ];

  const handleNavClick = (item) => {
    setActiveTab(item.id);
    setSidebarOpen(false);
  };

  const statusFilterTabs = [
    'All Tables',
    'Occupied',
    'Available',
    'Order Pending',
    'Preparing',
    'Ready to Serve',
    'Bill Requested',
    'Cleaning'
  ];

  return (
    <div className="min-h-screen bg-[#FAF5F0] flex font-sans text-[#2D2528] selection:bg-[#F5C242] selection:text-[#2E120A]">
      {/* Mobile Backdrop */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-[#2D2528]/60 z-40 lg:hidden backdrop-blur-xs"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* SIDEBAR: EXACT REFERENCE STYLING (#4A0E17 Wine Red) */}
      <aside 
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-[#4A0E17] text-white flex flex-col justify-between transition-transform duration-300 shadow-2xl lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-6 pb-2">
          {/* Brand Header: Golden Leaf + Lunar */}
          <div 
            className="flex flex-col items-start mb-6 cursor-pointer group"
            onClick={() => setActiveTab('dashboard')}
          >
            <div className="w-10 h-10 mb-1 flex items-center justify-center">
              <svg 
                className="w-8 h-8 text-[#F5C242] transition-transform group-hover:scale-105" 
                viewBox="0 0 24 24" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="2" 
                strokeLinecap="round" 
                strokeLinejoin="round"
              >
                <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
                <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
              </svg>
            </div>
            <h1 className="font-serif text-2xl font-bold text-white tracking-wide">
              Lunar
            </h1>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-2.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id || (item.id === 'profile' && activeTab === 'settings');

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item)}
                  className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-2xl text-[14px] font-semibold transition-all text-left cursor-pointer ${
                    isActive
                      ? 'bg-gradient-to-r from-[#F4C542] to-[#EAA827] text-[#3D0814] shadow-lg shadow-yellow-500/20 font-bold'
                      : 'text-white/90 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <Icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-[#3D0814]' : 'text-white/90'}`} />
                  <span className="tracking-wide">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom: Logout */}
        <div className="p-6 pt-0">
          <div className="border-t border-white/10 pt-4 mb-1">
            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center gap-3.5 px-4 py-3 rounded-2xl text-[14px] font-semibold text-white/80 hover:text-white hover:bg-white/10 transition-colors text-left cursor-pointer"
            >
              <LogOut className="w-5 h-5 shrink-0 text-white/80" />
              <span className="tracking-wide">Logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen">
        
        {/* TOP HEADER: EXACT REFERENCE STYLING (Crisp White Background) */}
        <header className="bg-white border-b border-[#F0E6DE] px-6 sm:px-10 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 sticky top-0 z-30 shadow-2xs">
          {/* Left Greeting */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-white border border-[#EFE5DE] text-[#2D2528] shadow-xs cursor-pointer"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#2D2528] tracking-tight">
                Welcome Rohit!
              </h2>
              <p className="text-xs text-[#7A6E71] mt-0.5">
                {activeTab === 'profile' || activeTab === 'settings'
                  ? "Manage your profile and account details."
                  : activeTab === 'billing'
                  ? "Manage billing and view payment details."
                  : activeTab === 'my-orders'
                  ? "Manage your orders and serve your customers."
                  : activeTab === 'tables' 
                  ? "Here's your assigned tables for today." 
                  : "Here's what's happening at Lunar today."}
              </p>
            </div>
          </div>

          {/* Right Controls: Date Pill, Notification Bell, User Badge */}
          <div className="flex items-center gap-3 self-end sm:self-auto">
            {/* Date Pill */}
            <div className="bg-white border border-[#EFE5DE] shadow-xs px-3.5 py-1.5 rounded-full flex items-center gap-2 text-xs font-semibold text-[#2D2528] cursor-pointer hover:bg-[#FAF7F5] transition-colors">
              <Calendar className="w-3.5 h-3.5 text-[#541525]" />
              <span>Today, 16 Nov 2026</span>
              <ChevronDown className="w-3.5 h-3.5 text-[#7A6E71]" />
            </div>

            {/* Notification Bell */}
            <div className="relative">
              <button 
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                className="w-9 h-9 rounded-full bg-white border border-[#EFE5DE] shadow-xs flex items-center justify-center hover:bg-[#FAF7F5] transition-colors cursor-pointer"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4 text-[#2D2528]" />
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-600 text-white rounded-full text-[10px] font-bold flex items-center justify-center shadow-xs">
                  3
                </span>
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl border border-[#EFE5DE] shadow-xl p-4 z-50 space-y-3">
                  <div className="flex justify-between items-center border-b border-[#F4EDE8] pb-2">
                    <span className="font-bold text-xs text-[#2D2528]">Floor Notifications (3)</span>
                    <button 
                      onClick={() => setNotificationsOpen(false)}
                      className="text-xs text-[#7A6E71] hover:text-[#2D2528] cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                  <div className="space-y-2 text-xs">
                    <div className="p-2.5 rounded-xl bg-[#FEF3C7]/40 border border-[#FEF3C7] flex items-start gap-2">
                      <ChefHat className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-bold text-[#2D2528]">Table T02: Orders in Prep</p>
                        <p className="text-[#7A6E71] text-[11px]">Kitchen chef preparing dishes.</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Profile Pill with Dropdown (My Profile & Logout) */}
            <div className="relative" ref={profileDropdownRef}>
              <button 
                type="button"
                onClick={() => setProfileDropdownOpen(prev => !prev)}
                className="bg-white border border-[#EFE5DE] shadow-xs pl-1.5 pr-3 py-1 rounded-full flex items-center gap-2 cursor-pointer hover:bg-[#FAF7F5] transition-colors focus:outline-hidden"
                aria-expanded={profileDropdownOpen}
                aria-haspopup="true"
                title="Profile Menu"
              >
                <img
                  src={profileData.avatar}
                  alt={profileData.name}
                  onError={(e) => { e.target.src = FALLBACK_AVATAR; }}
                  className="w-7 h-7 rounded-full object-cover border border-[#EFE5DE]"
                />
                <div className="text-left">
                  <p className="text-xs font-bold text-[#2D2528] leading-tight">
                    {profileData.name ? profileData.name.split(' ')[0] : 'Rohit'}
                  </p>
                  <p className="text-[10px] text-[#7A6E71] leading-none">
                    {profileData.role || 'Waiter'}
                  </p>
                </div>
                <ChevronDown className={`w-3.5 h-3.5 text-[#7A6E71] ml-1 transition-transform duration-200 ${profileDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {/* Profile Dropdown Menu */}
              {profileDropdownOpen && (
                <div className="absolute right-0 top-full mt-2 w-52 bg-white rounded-2xl border border-[#EFE5DE] shadow-xl py-1.5 z-50 animate-in fade-in zoom-in-95 duration-150">
                  {/* Dropdown Header with Avatar & Name */}
                  <div className="px-3.5 py-2 border-b border-[#F4EDE8] flex items-center gap-2.5">
                    <img
                      src={profileData.avatar}
                      alt={profileData.name}
                      onError={(e) => { e.target.src = FALLBACK_AVATAR; }}
                      className="w-8 h-8 rounded-full object-cover border border-[#EFE5DE] shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#2D2528] truncate leading-tight">
                        {profileData.name || 'Rohit Sharma'}
                      </p>
                      <p className="text-[10px] text-[#7A6E71] truncate">
                        {profileData.role || 'Waiter'}
                      </p>
                    </div>
                  </div>

                  {/* Dropdown Menu Items */}
                  <div className="py-1">
                    {/* My Profile */}
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('profile');
                        setProfileDropdownOpen(false);
                      }}
                      className="w-full px-3.5 py-2 flex items-center gap-2.5 text-xs text-[#2D2528] hover:bg-[#FAF7F5] hover:text-[#541525] font-semibold transition-colors text-left cursor-pointer group"
                    >
                      <UserIcon className="w-4 h-4 text-[#7A6E71] group-hover:text-[#541525] transition-colors" />
                      <span>My Profile</span>
                    </button>

                    {/* Logout */}
                    <button
                      type="button"
                      onClick={() => {
                        setProfileDropdownOpen(false);
                        handleLogout();
                      }}
                      className="w-full px-3.5 py-2 flex items-center gap-2.5 text-xs text-red-600 hover:bg-red-50 font-semibold transition-colors text-left cursor-pointer group"
                    >
                      <LogOut className="w-4 h-4 text-red-600 group-hover:scale-105 transition-transform" />
                      <span>Logout</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* MAIN BODY CONTENT */}
        <main className="px-6 sm:px-10 py-6 flex-1 w-full max-w-[1600px]">

          {/* TAB: MY ORDERS (EXACT REFERENCE DESIGN FROM USER SCREENSHOT) */}
          {activeTab === 'my-orders' && (
            <div className="space-y-6">
              
              {/* 1. Page Title & Icon Banner */}
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#541525] flex items-center justify-center text-white shrink-0 shadow-sm">
                  <ClocheIcon className="w-5 h-5" />
                </div>
                <div>
                  <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#541525] tracking-tight">
                    My Orders
                  </h1>
                  <p className="text-xs text-[#7A6E71] mt-0.5">
                    Track and manage all orders for your assigned tables.
                  </p>
                </div>
              </div>

              {/* 2. Top Metric Stat Cards (5 Cards with smooth hover animation, non-clickable) */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-3.5">
                
                {/* Card 1: Served Orders */}
                <div className="bg-[#FFF0F3] border border-[#FDE2E4] rounded-2xl p-3.5 sm:p-4 flex items-center gap-3 shadow-2xs transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-md cursor-default">
                  <div className="w-9 h-9 rounded-full bg-[#FFD6DC] flex items-center justify-center text-[#7B1F34] shrink-0">
                    <ClocheIcon className="w-4.5 h-4.5 text-[#7B1F34]" />
                  </div>
                  <div>
                    <p className="text-xs text-[#7A6E71] font-medium leading-tight">Served Orders</p>
                    <p className="text-xl sm:text-2xl font-bold text-[#2D2528] mt-0.5 leading-tight">
                      {myOrdersCounts.served}
                    </p>
                  </div>
                </div>

                {/* Card 2: Ready Orders */}
                <div className="bg-[#F0FDF4] border border-[#DCFCE7] rounded-2xl p-3.5 sm:p-4 flex items-center gap-3 shadow-2xs transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-md cursor-default">
                  <div className="w-9 h-9 rounded-full bg-[#22C55E] flex items-center justify-center text-white shrink-0 shadow-xs">
                    <Check className="w-4.5 h-4.5 stroke-[3]" />
                  </div>
                  <div>
                    <p className="text-xs text-[#7A6E71] font-medium leading-tight">Ready Orders</p>
                    <p className="text-xl sm:text-2xl font-bold text-[#2D2528] mt-0.5 leading-tight">
                      {myOrdersCounts.ready}
                    </p>
                  </div>
                </div>

                {/* Card 3: Preparing Orders */}
                <div className="bg-[#FFF7ED] border border-[#FFEDD5] rounded-2xl p-3.5 sm:p-4 flex items-center gap-3 shadow-2xs transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-md cursor-default">
                  <div className="w-9 h-9 rounded-full bg-[#EA580C] flex items-center justify-center text-white shrink-0 shadow-xs">
                    <ChefHat className="w-4.5 h-4.5 text-white" />
                  </div>
                  <div>
                    <p className="text-xs text-[#7A6E71] font-medium leading-tight">Preparing Orders</p>
                    <p className="text-xl sm:text-2xl font-bold text-[#2D2528] mt-0.5 leading-tight">
                      {myOrdersCounts.preparing}
                    </p>
                  </div>
                </div>

                {/* Card 4: Pending Orders */}
                <div className="bg-[#FAF5FF] border border-[#EDE9FE] rounded-2xl p-3.5 sm:p-4 flex items-center gap-3 shadow-2xs transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-md cursor-default">
                  <div className="w-9 h-9 rounded-full bg-[#EDE9FE] flex items-center justify-center text-[#7C3AED] shrink-0">
                    <Clock className="w-4.5 h-4.5 stroke-[2.5]" />
                  </div>
                  <div>
                    <p className="text-xs text-[#7A6E71] font-medium leading-tight">Pending Orders</p>
                    <p className="text-xl sm:text-2xl font-bold text-[#2D2528] mt-0.5 leading-tight">
                      {myOrdersCounts.pending}
                    </p>
                  </div>
                </div>

                {/* Card 5: Total Orders (Solid Maroon) */}
                <div className="bg-[#541525] rounded-2xl p-3.5 sm:p-4 flex items-center gap-3 text-white shadow-xs col-span-2 sm:col-span-1 transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-md cursor-default">
                  <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center text-white shrink-0">
                    <FileText className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-xs text-white/80 font-medium leading-tight">Total Orders</p>
                    <p className="text-xl sm:text-2xl font-bold text-white mt-0.5 leading-tight">
                      {myOrdersCounts.total}
                    </p>
                  </div>
                </div>

              </div>

              {/* 3. Filter & Controls Bar */}
              <div className="flex flex-col xl:flex-row justify-between items-stretch xl:items-center gap-4">
                
                {/* Status Filter Tabs (Pills) */}
                <div className="flex flex-wrap items-center gap-2">
                  {['All Orders', 'Pending', 'Preparing', 'Ready', 'Served'].map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => {
                        setMyOrdersStatusFilter(status);
                        setMyOrdersPage(1);
                      }}
                      className={`px-5 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                        myOrdersStatusFilter === status
                          ? 'bg-[#541525] text-white shadow-xs font-bold'
                          : 'bg-white text-[#7A6E71] border border-[#EFE5DE] hover:bg-[#FAF7F5] hover:text-[#2D2528]'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>

                {/* Right Controls: Search, Table Filter Dropdown, Add New Order */}
                <div className="flex flex-wrap items-center gap-3">
                  
                  {/* Search Input */}
                  <div className="relative flex-1 sm:w-72">
                    <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9E9093]" />
                    <input
                      type="text"
                      value={myOrdersSearchQuery}
                      onChange={(e) => {
                        setMyOrdersSearchQuery(e.target.value);
                        setMyOrdersPage(1);
                      }}
                      placeholder="Search by Order ID or Customer Name..."
                      className="w-full pl-10 pr-4 py-2.5 rounded-full bg-white border border-[#EFE5DE] text-xs sm:text-sm text-[#2D2528] placeholder:text-[#9E9093] focus:outline-none focus:ring-2 focus:ring-[#541525]/20 focus:border-[#541525] shadow-2xs"
                    />
                  </div>

                  {/* All Tables Dropdown */}
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setTableFilterDropdownOpen(!tableFilterDropdownOpen)}
                      className="px-4 py-2.5 rounded-full bg-white border border-[#EFE5DE] text-xs sm:text-sm font-semibold text-[#2D2528] flex items-center gap-2 hover:bg-[#FAF7F5] transition-colors shadow-2xs cursor-pointer"
                    >
                      <Layers className="w-4 h-4 text-[#7A6E71]" />
                      <span>{myOrdersTableFilter === 'All' ? 'All Tables' : myOrdersTableFilter}</span>
                      <ChevronDown className="w-3.5 h-3.5 text-[#7A6E71]" />
                    </button>

                    {tableFilterDropdownOpen && (
                      <div className="absolute right-0 mt-1.5 w-44 bg-white rounded-xl border border-[#EFE5DE] shadow-xl py-1.5 z-30">
                        {['All', 'T01', 'T02', 'T03', 'T04', 'T05', 'T06', 'T07', 'T08'].map(tbl => (
                          <button
                            key={tbl}
                            type="button"
                            onClick={() => {
                              setMyOrdersTableFilter(tbl);
                              setTableFilterDropdownOpen(false);
                              setMyOrdersPage(1);
                            }}
                            className={`w-full text-left px-3.5 py-1.5 text-xs font-medium hover:bg-[#FAF5F0] transition-colors flex items-center justify-between cursor-pointer ${
                              myOrdersTableFilter === tbl ? 'font-bold text-[#541525] bg-[#FAF5F0]' : 'text-[#2D2528]'
                            }`}
                          >
                            <span>{tbl === 'All' ? 'All Tables' : `Table ${tbl}`}</span>
                            {myOrdersTableFilter === tbl && <Check className="w-3.5 h-3.5 text-[#541525]" />}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Add New Order Button */}
                  <button
                    type="button"
                    onClick={() => {
                      const now = new Date();
                      const formattedTime = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                      const currentTable = newOrderFormData.tableNo || 'T01';
                      const initialId = generateOrderIdFromDetails(currentTable, formattedTime, myOrdersList);
                      setNewOrderFormData(prev => ({ 
                        ...prev, 
                        orderId: initialId,
                        orderTime: formattedTime,
                        priority: prev.priority || 'Normal',
                        station: prev.station || 'Main Kitchen'
                      }));
                      setNewOrderModalOpen(true);
                    }}
                    className="px-5 py-2.5 bg-[#541525] hover:bg-[#43101D] text-white rounded-full text-xs sm:text-sm font-bold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer shrink-0"
                  >
                    <Plus className="w-4 h-4 stroke-[2.5]" />
                    <span>Add New Order</span>
                  </button>

                </div>

              </div>

              {/* 4. Orders Table (Exact Reference Styling Matching Image) */}
              <div className="bg-white rounded-2xl border border-[#EFE5DE] shadow-xs overflow-hidden">
                <div className="overflow-x-auto no-scrollbar [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[#FAF7F5] border-y border-[#F4EDE8] text-[#541525] text-xs font-bold select-none">
                        {/* 1. Order ID */}
                        <th 
                          onClick={() => handleSort('id')} 
                          className="py-3.5 px-4 font-bold cursor-pointer hover:bg-[#F2ECE6] transition-colors whitespace-nowrap text-left"
                        >
                          <div className="flex items-center gap-1.5">
                            <span>Order ID</span>
                            <ArrowUpDown className="w-3.5 h-3.5 text-[#8B1E3F] shrink-0" />
                          </div>
                        </th>

                        {/* 2. Order Time */}
                        <th 
                          onClick={() => handleSort('orderTime')} 
                          className="py-3.5 px-4 font-bold cursor-pointer hover:bg-[#F2ECE6] transition-colors whitespace-nowrap text-left"
                        >
                          <div className="flex items-center gap-1.5">
                            <span>Order Time</span>
                            <ArrowUpDown className="w-3.5 h-3.5 text-[#8B1E3F] shrink-0" />
                          </div>
                        </th>

                        {/* 3. Table */}
                        <th 
                          onClick={() => handleSort('tableNo')} 
                          className="py-3.5 px-4 font-bold cursor-pointer hover:bg-[#F2ECE6] transition-colors whitespace-nowrap text-left"
                        >
                          <div className="flex items-center gap-1.5">
                            <span>Table</span>
                            <ArrowUpDown className="w-3.5 h-3.5 text-[#8B1E3F] shrink-0" />
                          </div>
                        </th>

                        {/* 4. Priority */}
                        <th 
                          onClick={() => handleSort('priority')} 
                          className="py-3.5 px-4 font-bold cursor-pointer hover:bg-[#F2ECE6] transition-colors whitespace-nowrap text-left"
                        >
                          <div className="flex items-center gap-1.5">
                            <span>Priority</span>
                            <ArrowUpDown className="w-3.5 h-3.5 text-[#8B1E3F] shrink-0" />
                          </div>
                        </th>

                        {/* 5. Station */}
                        <th 
                          onClick={() => handleSort('station')} 
                          className="py-3.5 px-4 font-bold cursor-pointer hover:bg-[#F2ECE6] transition-colors whitespace-nowrap text-left"
                        >
                          <div className="flex items-center gap-1.5">
                            <span>Station</span>
                            <ArrowUpDown className="w-3.5 h-3.5 text-[#8B1E3F] shrink-0" />
                          </div>
                        </th>

                        {/* 6. Customer / Dishes */}
                        <th 
                          onClick={() => handleSort('customerName')} 
                          className="py-3.5 px-4 font-bold cursor-pointer hover:bg-[#F2ECE6] transition-colors whitespace-nowrap text-left min-w-[180px]"
                        >
                          <div className="flex items-center gap-1.5">
                            <span>Customer / Dishes</span>
                            <ArrowUpDown className="w-3.5 h-3.5 text-[#8B1E3F] shrink-0" />
                          </div>
                        </th>

                        {/* 7. Items */}
                        <th 
                          onClick={() => handleSort('items')} 
                          className="py-3.5 px-4 font-bold cursor-pointer hover:bg-[#F2ECE6] transition-colors whitespace-nowrap text-left"
                        >
                          <div className="flex items-center gap-1.5">
                            <span>Items</span>
                            <ArrowUpDown className="w-3.5 h-3.5 text-[#8B1E3F] shrink-0" />
                          </div>
                        </th>

                        {/* 8. Total Amount (Kept as explicitly requested) */}
                        <th 
                          onClick={() => handleSort('totalAmount')} 
                          className="py-3.5 px-4 font-bold cursor-pointer hover:bg-[#F2ECE6] transition-colors whitespace-nowrap text-left"
                        >
                          <div className="flex items-center gap-1.5">
                            <span>Total Amount</span>
                            <ArrowUpDown className="w-3.5 h-3.5 text-[#8B1E3F] shrink-0" />
                          </div>
                        </th>

                        {/* 9. Status (No sort arrow in reference image) */}
                        <th className="py-3.5 px-4 font-bold whitespace-nowrap text-left">
                          Status
                        </th>

                        {/* 10. Action (No sort arrow in reference image) */}
                        <th className="py-3.5 px-4 font-bold text-center whitespace-nowrap">
                          Action
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F4EDE8] text-xs text-[#2D2528]">
                      {filteredAndSortedMyOrders.length === 0 ? (
                        <tr>
                          <td colSpan="10" className="py-12 text-center text-[#7A6E71]">
                            <p className="text-sm font-semibold">No orders found matching your filters.</p>
                            <p className="text-xs mt-1">Try resetting the status tab or searching for another keyword.</p>
                          </td>
                        </tr>
                      ) : (
                        paginatedMyOrders.map((ord) => {
                          const priority = getOrderPriority(ord);
                          const station = getOrderStation(ord);
                          const itemsCount = getOrderItemsCount(ord);
                          return (
                            <tr 
                              key={ord.id}
                              className="hover:bg-[#FAF7F5] transition-colors"
                            >
                              {/* 1. Order ID */}
                              <td className="py-3.5 px-4 font-bold text-[#2D2528] whitespace-nowrap">
                                {ord.id}
                              </td>

                              {/* 2. Order Time */}
                              <td className="py-3.5 px-4 text-[#2D2528] whitespace-nowrap text-xs font-medium">
                                {ord.orderTime}
                              </td>

                              {/* 3. Table */}
                              <td className="py-3.5 px-4 font-bold text-[#2D2528] whitespace-nowrap">
                                Table {ord.tableNo.replace(/^Table\s*/i, '')}
                              </td>

                              {/* 4. Priority */}
                              <td className="py-3.5 px-4 whitespace-nowrap">
                                {priority === 'Urgent' ? (
                                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#FEE2E2] text-[#B91C1C] border border-[#FECACA]">
                                    Urgent
                                  </span>
                                ) : priority === 'High' ? (
                                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#FFEDD5] text-[#C2410C] border border-[#FED7AA]">
                                    High
                                  </span>
                                ) : priority === 'Medium' ? (
                                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#FEF3C7] text-[#B45309] border border-[#FDE68A]">
                                    Medium
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#F3F4F6] text-[#4B5563] border border-[#E5E7EB]">
                                    Normal
                                  </span>
                                )}
                              </td>

                              {/* 5. Station */}
                              <td className="py-3.5 px-4 whitespace-nowrap">
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg text-xs font-medium bg-[#FAF5F0] text-[#541525] border border-[#EFE5DE]">
                                  {station}
                                </span>
                              </td>

                              {/* 6. Customer / Dishes */}
                              <td className="py-3.5 px-4 min-w-[180px]">
                                <div className="font-bold text-[#2D2528] leading-tight">{ord.customerName}</div>
                                <div className="text-[11px] text-[#7A6E71] truncate max-w-[220px] mt-0.5 font-normal" title={ord.items}>
                                  {ord.items}
                                </div>
                              </td>

                              {/* 7. Items */}
                              <td className="py-3.5 px-4 font-semibold text-[#2D2528] whitespace-nowrap">
                                {itemsCount} {itemsCount === 1 ? 'Item' : 'Items'}
                              </td>

                              {/* 8. Total Amount (Kept as explicitly requested) */}
                              <td className="py-3.5 px-4 font-bold text-[#541525] whitespace-nowrap">
                                ₹{Number(ord.totalAmount || 0).toLocaleString('en-IN')}
                              </td>

                              {/* 9. Status */}
                              <td className="py-3.5 px-4 whitespace-nowrap">
                                {ord.status === 'Preparing' ? (
                                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#FFEDD5] text-[#C2410C]">
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#EA580C]"></span>
                                    Preparing
                                  </span>
                                ) : ord.status === 'Ready' ? (
                                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#EDE9FE] text-[#6D28D9]">
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#7C3AED]"></span>
                                    Ready
                                  </span>
                                ) : ord.status === 'Served' ? (
                                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#DCFCE7] text-[#15803D]">
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A]"></span>
                                    Served
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#FEE2E2] text-[#B91C1C]">
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#DC2626]"></span>
                                    Pending
                                  </span>
                                )}
                              </td>

                              {/* 10. Action */}
                              <td className="py-3.5 px-4 text-center whitespace-nowrap">
                                <button
                                  type="button"
                                  onClick={() => setSelectedViewOrder(ord)}
                                  className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full border border-[#541525]/30 text-[#541525] bg-white hover:bg-[#541525] hover:text-white transition-all text-xs font-semibold shadow-2xs cursor-pointer"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                  <span>View</span>
                                </button>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Pagination Controls for My Orders */}
                <div className="border-t border-[#F4EDE8] px-4 sm:px-6 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-3 bg-white">
                  <div className="text-xs text-[#7A6E71] flex items-center gap-2">
                    <span>
                      Showing <strong className="text-[#2D2528]">{filteredAndSortedMyOrders.length === 0 ? 0 : (myOrdersPage - 1) * myOrdersPerPage + 1}</strong> to <strong className="text-[#2D2528]">{Math.min(myOrdersPage * myOrdersPerPage, filteredAndSortedMyOrders.length)}</strong> of <strong className="text-[#2D2528]">{filteredAndSortedMyOrders.length}</strong> orders
                    </span>
                    <span className="text-[#D1C7C0]">|</span>
                    <div className="flex items-center gap-1.5">
                      <span>Rows:</span>
                      <select
                        value={myOrdersPerPage}
                        onChange={(e) => {
                          setMyOrdersPerPage(Number(e.target.value));
                          setMyOrdersPage(1);
                        }}
                        className="px-2 py-0.5 bg-[#FAF7F5] border border-[#EFE5DE] rounded-md text-xs font-bold text-[#2D2528] focus:outline-none focus:ring-1 focus:ring-[#541525] cursor-pointer"
                      >
                        <option value={5}>5</option>
                        <option value={10}>10</option>
                        <option value={15}>15</option>
                        <option value={20}>20</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setMyOrdersPage(p => Math.max(1, p - 1))}
                      disabled={myOrdersPage === 1}
                      className="px-3 py-1.5 rounded-lg border border-[#EFE5DE] text-xs font-semibold text-[#2D2528] hover:bg-[#FAF7F5] disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      <span>Previous</span>
                    </button>

                    <div className="flex items-center gap-1">
                      {Array.from({ length: totalMyOrdersPages }, (_, i) => i + 1).map((num) => (
                        <button
                          key={num}
                          type="button"
                          onClick={() => setMyOrdersPage(num)}
                          className={`w-7 h-7 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                            myOrdersPage === num
                              ? 'bg-[#541525] text-white shadow-xs'
                              : 'bg-white text-[#7A6E71] border border-[#EFE5DE] hover:bg-[#FAF7F5] hover:text-[#2D2528]'
                          }`}
                        >
                          {num}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => setMyOrdersPage(p => Math.min(totalMyOrdersPages, p + 1))}
                      disabled={myOrdersPage === totalMyOrdersPages}
                      className="px-3 py-1.5 rounded-lg border border-[#EFE5DE] text-xs font-semibold text-[#2D2528] hover:bg-[#FAF7F5] disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <span>Next</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* TAB: MY TABLES (EXACT REFERENCE DESIGN FROM IMAGE 2) */}
          {activeTab === 'tables' && (
            <div className="flex flex-col lg:flex-row items-start gap-5">
              
              {/* LEFT SIDE: Heading, Stat Cards, Filters, Search & 3x3 Tables */}
              <div className="flex-1 w-full min-w-0 space-y-4">
                
                {/* 1. Page Title with Diner Booth Icon */}
                <div className="flex items-center gap-3.5">
                  <div className="text-[#4A1525]">
                    <DinerBoothIcon className="w-8 h-8" />
                  </div>
                  <div>
                    <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#4A1525] tracking-tight">
                      My Tables
                    </h1>
                    <p className="text-xs text-[#7A6E71] mt-0.5">
                      View your assigned tables and manage customer details.
                    </p>
                  </div>
                </div>

                {/* 2. 4 Summary Stat Cards Row (Non-clickable, smooth hover animation) */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  
                  {/* 1: My Assigned Tables (8) */}
                  <div className="bg-white rounded-2xl p-3 sm:p-3.5 border border-[#F0E6DE] shadow-xs flex items-center gap-3 transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-md cursor-default">
                    <div className="w-9 h-9 rounded-full bg-[#FCE8EB] flex items-center justify-center shrink-0">
                      <DiningChairIcon className="w-4.5 h-4.5 text-[#7B1F34]" />
                    </div>
                    <div>
                      <p className="text-xs text-[#7A6E71] font-medium leading-tight">My Assigned Tables</p>
                      <p className="text-xl sm:text-2xl font-bold text-[#2D2528] leading-tight mt-0.5">8</p>
                    </div>
                  </div>

                  {/* 2: Available (3) */}
                  <div className="bg-white rounded-2xl p-3 sm:p-3.5 border border-[#F0E6DE] shadow-xs flex items-center gap-3 transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-md cursor-default">
                    <div className="w-9 h-9 rounded-full bg-[#DCFCE7] flex items-center justify-center shrink-0">
                      <Check className="w-4.5 h-4.5 text-emerald-600 stroke-[3]" />
                    </div>
                    <div>
                      <p className="text-xs text-[#7A6E71] font-medium leading-tight">Available</p>
                      <p className="text-xl sm:text-2xl font-bold text-[#2D2528] leading-tight mt-0.5">3</p>
                    </div>
                  </div>

                  {/* 3: Occupied (4) */}
                  <div className="bg-white rounded-2xl p-3 sm:p-3.5 border border-[#F0E6DE] shadow-xs flex items-center gap-3 transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-md cursor-default">
                    <div className="w-9 h-9 rounded-full bg-[#FCE8EB] flex items-center justify-center shrink-0">
                      <Users className="w-4.5 h-4.5 text-[#7B1F34]" />
                    </div>
                    <div>
                      <p className="text-xs text-[#7A6E71] font-medium leading-tight">Occupied</p>
                      <p className="text-xl sm:text-2xl font-bold text-[#2D2528] leading-tight mt-0.5">4</p>
                    </div>
                  </div>

                  {/* 4: Reserved (1) */}
                  <div className="bg-white rounded-2xl p-3 sm:p-3.5 border border-[#F0E6DE] shadow-xs flex items-center gap-3 transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-md cursor-default">
                    <div className="w-9 h-9 rounded-full bg-[#FEF3C7] flex items-center justify-center shrink-0">
                      <Clock className="w-4.5 h-4.5 text-amber-600" />
                    </div>
                    <div>
                      <p className="text-xs text-[#7A6E71] font-medium leading-tight">Reserved</p>
                      <p className="text-xl sm:text-2xl font-bold text-[#2D2528] leading-tight mt-0.5">1</p>
                    </div>
                  </div>
                </div>

                {/* 3. Row 1: Filter tabs */}
                <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar flex-nowrap pb-0.5">
                  {statusFilterTabs.map((tab) => {
                    const isSelected = tableFilter === tab;
                    return (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setTableFilter(tab)}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                          isSelected
                            ? 'bg-[#4A0E17] text-white shadow-xs'
                            : 'text-[#6A5E61] hover:text-[#4A0E17] hover:bg-[#F2EAE5]'
                        }`}
                      >
                        {tab}
                      </button>
                    );
                  })}
                </div>

                {/* 4. Row 2: Search Input & Floor Dropdown */}
                <div className="flex items-center gap-3">
                  <div className="relative flex-1">
                    <Search className="w-3.5 h-3.5 absolute left-3.5 top-2.5 text-[#7A6E71]" />
                    <input
                      type="text"
                      placeholder="Search Table Number..."
                      value={searchTableQuery}
                      onChange={(e) => setSearchTableQuery(e.target.value)}
                      className="w-full pl-9 pr-3 py-1.5 bg-white border border-[#F0E6DE] rounded-full text-xs text-[#2D2528] placeholder-[#7A6E71] focus:outline-none focus:ring-1 focus:ring-[#7B1F34] shadow-2xs"
                    />
                  </div>

                  <div className="bg-white border border-[#F0E6DE] shadow-2xs px-4 py-1.5 rounded-full flex items-center gap-2 text-xs font-semibold text-[#2D2528] cursor-pointer hover:bg-[#FAF5F0] shrink-0">
                    <Layers className="w-3.5 h-3.5 text-[#7B1F34]" />
                    <span>{selectedFloor}</span>
                    <ChevronDown className="w-3.5 h-3.5 text-[#7A6E71]" />
                  </div>
                </div>

                {/* 5. 3x3 Tables Grid (or 4-columns when drawer closed) */}
                <div className={`grid grid-cols-1 sm:grid-cols-2 ${isSideDrawerOpen && activeSideTable ? 'lg:grid-cols-3' : 'lg:grid-cols-4'} gap-3.5`}>
                  {filteredAssignedTables.map((t) => {
                    const isAvailable = t.status === 'Available';
                    const isOccupied = t.status === 'Occupied';
                    const isReserved = t.status === 'Reserved';
                    const isSelected = selectedTableId === t.id;

                    return (
                      <div
                        key={t.id}
                        onClick={() => {
                          setSelectedTableId(t.id);
                          setIsSideDrawerOpen(true);
                        }}
                        className={`rounded-2xl p-3.5 border transition-all flex items-center justify-between cursor-pointer group hover:shadow-md ${
                          isSelected 
                            ? 'bg-[#FFF5F6] border-2 border-rose-300 shadow-sm' :
                          'bg-white border-[#F0E6DE] hover:border-[#D9C8BF]'
                        }`}
                      >
                        {/* Left: Diner Booth Icon Badge & Info */}
                        <div className="flex items-center gap-3 min-w-0">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                            isAvailable ? 'bg-[#DCFCE7] text-[#15803D]' :
                            isOccupied ? 'bg-[#FCE8EB] text-[#7B1F34]' :
                            'bg-[#FEF3C7] text-[#B45309]'
                          }`}>
                            <DinerBoothIcon className="w-5 h-5" />
                          </div>

                          <div className="min-w-0">
                            <h4 className="font-bold text-sm text-[#2D2528] truncate">
                              {t.tableNo}
                            </h4>

                            {/* Status Pill Badge */}
                            <div className="mt-0.5">
                              {isAvailable && (
                                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#DCFCE7] text-[#166534]">
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
                                  Available
                                </span>
                              )}
                              {isOccupied && (
                                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#FCE8EB] text-[#991B1B]">
                                  <span className="w-1.5 h-1.5 rounded-full bg-rose-600"></span>
                                  Occupied
                                </span>
                              )}
                              {isReserved && (
                                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#FEF3C7] text-[#92400E]">
                                  <span className="w-1.5 h-1.5 rounded-full bg-amber-600"></span>
                                  Reserved
                                </span>
                              )}
                            </div>

                            {/* Seat count */}
                            <p className="text-[11px] text-[#7A6E71] mt-0.5 flex items-center gap-1 font-medium">
                              <Users className="w-3 h-3 text-[#7A6E71]" />
                              <span>{t.seats}</span>
                            </p>
                          </div>
                        </div>

                        {/* Right: Chevron Arrow */}
                        <div className="shrink-0 ml-2 text-[#C4B5B2] group-hover:text-[#7B1F34] transition-colors">
                          <ChevronRight className="w-4 h-4" />
                        </div>
                      </div>
                    );
                  })}
                </div>

              </div>

              {/* RIGHT SIDE: Table Details Card (STARTS AT THE TOP! Level with 'My Tables' header) */}
              {isSideDrawerOpen && activeSideTable && (
                <div className="w-full lg:w-[380px] xl:w-[400px] shrink-0 bg-white rounded-3xl border border-[#F0E6DE] shadow-xl overflow-hidden sticky top-20 animate-in fade-in duration-200">
                  
                  {/* Dark Burgundy Header */}
                  <div className="bg-[#541525] text-white px-5 py-3.5 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center">
                        <DinerBoothIcon className="w-4 h-4 text-white" />
                      </div>
                      <h3 className="font-bold text-sm tracking-wide text-white">
                        Table {activeSideTable.tableNo}
                      </h3>
                      <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full flex items-center gap-1.5 ${
                        activeSideTable.status === 'Available' ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/30' :
                        activeSideTable.status === 'Occupied' ? 'bg-rose-500/20 text-rose-200 border border-rose-400/30' :
                        'bg-amber-500/20 text-amber-200 border border-amber-400/30'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${
                          activeSideTable.status === 'Available' ? 'bg-emerald-400' :
                          activeSideTable.status === 'Occupied' ? 'bg-rose-400' :
                          'bg-amber-400'
                        }`}></span>
                        {activeSideTable.status}
                      </span>
                    </div>

                    {/* Close Button */}
                    <button
                      type="button"
                      onClick={() => setIsSideDrawerOpen(false)}
                      className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white/90 hover:text-white transition-colors flex items-center justify-center cursor-pointer"
                      aria-label="Close details"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Card Body with Smooth Scrolling */}
                  <div className="p-4 sm:p-5 space-y-3.5 text-xs max-h-[calc(100vh-140px)] overflow-y-auto">
                    
                    {/* Section 1: Table Info Banner */}
                    <div className="bg-[#FAF5F0] rounded-2xl p-3 border border-[#F0E6DE] flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[#FFF0F2] flex items-center justify-center text-[#7B1F34] shrink-0 border border-[#FCD7DE]">
                          <TableChairsIcon className="w-5 h-5 text-[#7B1F34]" />
                        </div>
                        <div>
                          <p className="font-bold text-xs text-[#2D2528]">
                            {activeSideTable.section || 'Indoor'} Section
                          </p>
                          <p className="text-[11px] text-[#7A6E71]">
                            {activeSideTable.floor || 'Floor 1'} • {activeSideTable.seats || `${activeSideTable.capacity} Seats`}
                          </p>
                        </div>
                      </div>
                      <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-white text-[#541525] border border-[#EFE5DE] shadow-2xs">
                        {activeSideTable.tableNo}
                      </span>
                    </div>

                    {/* If Available */}
                    {activeSideTable.status === 'Available' ? (
                      <div className="bg-emerald-50/60 rounded-2xl p-4 border border-emerald-100/80 text-center space-y-2">
                        <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                          <CheckCircle2 className="w-5 h-5" />
                        </div>
                        <h4 className="font-bold text-xs text-emerald-900">Table Vacant & Ready</h4>
                        <p className="text-[11px] text-emerald-700 leading-relaxed">
                          This table is cleaned, reset, and available for immediate walk-in guest seating.
                        </p>
                      </div>
                    ) : (
                      <>
                        {/* Section 2: Customer & Seating Card */}
                        <div className="bg-white rounded-2xl p-3.5 border border-[#F0E6DE] shadow-2xs space-y-2.5">
                          <div className="flex items-center justify-between border-b border-[#F4EDE8] pb-2">
                            <div className="flex items-center gap-1.5 text-[#541525] font-bold text-xs">
                              <UserIcon className="w-3.5 h-3.5" />
                              <span className="text-[#2D2528]">Customer Details</span>
                            </div>
                            {activeSideTable.seatingTime && (
                              <span className="text-[11px] text-[#7A6E71] flex items-center gap-1">
                                <Clock className="w-3 h-3 text-[#541525]" />
                                Seated at {activeSideTable.seatingTime}
                              </span>
                            )}
                          </div>

                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2.5">
                              <div className="w-8 h-8 rounded-full bg-[#FFE4E8] text-[#7B1F34] font-bold text-xs flex items-center justify-center">
                                {(activeSideTable.customer?.name || 'Daniel Kim').split(' ').map(n => n[0]).join('')}
                              </div>
                              <div>
                                <h5 className="font-bold text-xs text-[#2D2528]">
                                  {activeSideTable.customer?.name || 'Daniel Kim'}
                                </h5>
                                <p className="text-[11px] text-[#7A6E71]">
                                  {activeSideTable.customer?.guests || '2 People'}
                                </p>
                              </div>
                            </div>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#FAF5F0] text-[#7B1F34] border border-[#EFE5DE]">
                              Floor Lead
                            </span>
                          </div>
                        </div>

                        {/* Section 3: Order Details */}
                        <div className="bg-white rounded-2xl p-3.5 border border-[#F0E6DE] shadow-2xs space-y-2.5">
                          <div className="flex items-center justify-between border-b border-[#F4EDE8] pb-2">
                            <div className="flex items-center gap-1.5 text-[#541525] font-bold text-xs">
                              <UtensilsCrossed className="w-3.5 h-3.5" />
                              <span className="text-[#2D2528]">Active Order</span>
                            </div>
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
                              {activeSideTable.orderStatus || 'Preparing'}
                            </span>
                          </div>

                          <div className="space-y-1.5">
                            {(activeSideTable.orderItems && activeSideTable.orderItems.length > 0 ? activeSideTable.orderItems : [
                              { name: 'Pasta Alfredo', qty: 1 },
                              { name: 'Garlic Bread', qty: 1 },
                              { name: 'Ice Tea', qty: 2 }
                            ]).map((item, idx) => (
                              <div key={idx} className="flex justify-between items-center text-xs py-0.5">
                                <div className="flex items-center gap-2">
                                  <span className="w-5 h-5 rounded-md bg-[#FAF5F0] text-[#541525] font-bold text-[10px] flex items-center justify-center border border-[#F0E6DE]">
                                    {item.qty}x
                                  </span>
                                  <span className="font-medium text-[#2D2528]">{item.name}</span>
                                </div>
                                <span className="text-[10px] text-emerald-700 font-semibold bg-emerald-50 px-1.5 py-0.5 rounded">
                                  Sent to Kitchen
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Section 4: Special & Service Requests */}
                        <div className="grid grid-cols-2 gap-2">
                          <div className="bg-[#FFFBEB] rounded-xl p-2.5 border border-[#FDE68A]/70">
                            <div className="flex items-center gap-1 text-amber-900 font-bold text-[11px] mb-1">
                              <Star className="w-3 h-3 text-amber-600 fill-amber-500" />
                              <span>Special Request</span>
                            </div>
                            <p className="text-amber-950 text-[11px] font-medium leading-tight">
                              {activeSideTable.specialRequests || 'No special requests'}
                            </p>
                          </div>

                          <div className="bg-[#F0F7FF] rounded-xl p-2.5 border border-[#BFDBFE]/70">
                            <div className="flex items-center gap-1 text-blue-900 font-bold text-[11px] mb-1">
                              <Headphones className="w-3 h-3 text-blue-600" />
                              <span>Service Alert</span>
                            </div>
                            <p className="text-blue-950 text-[11px] font-medium leading-tight">
                              {activeSideTable.serviceRequests || 'No active requests'}
                            </p>
                          </div>
                        </div>
                      </>
                    )}

                    {/* Section 5: Available Actions */}
                    <div className="space-y-2 pt-1">
                      <p className="font-bold text-xs uppercase tracking-wider text-[#7A6E71]">Available Actions</p>
                      
                      <div className="grid grid-cols-2 gap-2">
                        {/* Take Order (Solid Burgundy) */}
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedTableNumber(activeSideTable.number);
                            setOrderModalOpen(true);
                          }}
                          className="py-2.5 px-3 bg-[#541525] hover:bg-[#3D0F1B] text-white rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                        >
                          <UtensilsCrossed className="w-3.5 h-3.5" />
                          <span>Take Order</span>
                        </button>

                        {/* View Orders */}
                        <button
                          type="button"
                          onClick={() => {
                            setActiveTab('my-orders');
                          }}
                          className="py-2.5 px-3 bg-white border border-[#541525] text-[#541525] hover:bg-[#FAF5F0] rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>View Orders</span>
                        </button>

                        {/* View Billing */}
                        <button
                          type="button"
                          onClick={() => {
                            const activeSession = sessions.find(s => s.tableNumber === activeSideTable.number && s.status === 'Active') || {
                              sessionId: `00000${activeSideTable.number}`,
                              tableNumber: activeSideTable.number,
                              guestName: activeSideTable.customer?.name || 'Daniel Kim',
                              checkInTime: activeSideTable.seatingTime || '07:15 PM',
                              subtotal: 94.00,
                              tax: 8.46,
                              serviceCharge: 9.40,
                              total: 111.86
                            };
                            setViewSessionModal(activeSession);
                          }}
                          className="py-2.5 px-3 bg-white border border-[#D9C8BF] text-[#2D2528] hover:bg-[#FAF5F0] rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
                        >
                          <Receipt className="w-3.5 h-3.5 text-[#541525]" />
                          <span>View Billing</span>
                        </button>

                        {/* Update Request */}
                        <button
                          type="button"
                          onClick={() => {
                            alert(`Requests for Table ${activeSideTable.tableNo} acknowledged & updated.`);
                          }}
                          className="py-2.5 px-3 bg-white border border-[#D9C8BF] text-[#2D2528] hover:bg-[#FAF5F0] rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
                        >
                          <Bell className="w-3.5 h-3.5 text-[#541525]" />
                          <span>Update Request</span>
                        </button>
                      </div>
                    </div>

                  </div>
                </div>
              )}

            </div>
          )}

          {/* TAB 1: DASHBOARD */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              <div>
                <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#4A1525]">
                  Dashboard
                </h1>
                <p className="text-xs sm:text-sm text-[#7A6E71] mt-1">
                  Quick overview of today's activity.
                </p>
              </div>

              {/* 4 Metric Cards Row (Non-clickable, smooth hover animation) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
                <div className="bg-white rounded-2xl p-4 sm:p-5 border border-[#F0E6DE] shadow-xs flex items-center gap-4 transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-md hover:border-[#D9C8BF] cursor-default">
                  <div className="w-10 h-10 rounded-full bg-[#FCE8EB] flex items-center justify-center shrink-0">
                    <DinerBoothIcon className="w-5 h-5 text-[#7B1F34]" />
                  </div>
                  <div>
                    <p className="text-xl sm:text-2xl font-bold text-[#2D2528] leading-none mb-1">8</p>
                    <p className="text-xs text-[#7A6E71] font-medium">Assigned Tables</p>
                  </div>
                </div>

                <div className="bg-white rounded-2xl p-4 sm:p-5 border border-[#F0E6DE] shadow-xs flex items-center gap-4 transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-md hover:border-[#D9C8BF] cursor-default">
                  <div className="w-10 h-10 rounded-full bg-[#FCE8EB] flex items-center justify-center shrink-0">
                    <Clock className="w-5 h-5 text-[#7B1F34]" />
                  </div>
                  <div>
                    <p className="text-xl sm:text-2xl font-bold text-[#2D2528] leading-none mb-1">3</p>
                    <p className="text-xs text-[#7A6E71] font-medium">Pending Orders</p>
                  </div>
                </div>

                <div className="bg-white rounded-2xl p-4 sm:p-5 border border-[#F0E6DE] shadow-xs flex items-center gap-4 transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-md hover:border-[#D9C8BF] cursor-default">
                  <div className="w-10 h-10 rounded-full bg-[#FCE8EB] flex items-center justify-center shrink-0">
                    <div className="w-5 h-5 rounded-full bg-[#7B1F34] flex items-center justify-center text-white">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </div>
                  </div>
                  <div>
                    <p className="text-xl sm:text-2xl font-bold text-[#2D2528] leading-none mb-1">5</p>
                    <p className="text-xs text-[#7A6E71] font-medium">Ready Orders</p>
                  </div>
                </div>

                <div className="bg-white rounded-2xl p-4 sm:p-5 border border-[#F0E6DE] shadow-xs flex items-center gap-4 transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-md hover:border-[#D9C8BF] cursor-default">
                  <div className="w-10 h-10 rounded-full bg-[#FCE8EB] flex items-center justify-center shrink-0">
                    <Utensils className="w-5 h-5 text-[#7B1F34]" />
                  </div>
                  <div>
                    <p className="text-xl sm:text-2xl font-bold text-[#2D2528] leading-none mb-1">12</p>
                    <p className="text-xs text-[#7A6E71] font-medium">Total Orders Today</p>
                  </div>
                </div>
              </div>

              {/* Quick Actions Section */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center gap-2">
                  <span className="text-[#2D2528] text-base font-bold">⚡</span>
                  <h3 className="font-bold text-base text-[#2D2528]">Quick Actions</h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div 
                    onClick={() => setActiveTab('tables')}
                    className="bg-white rounded-2xl p-4 sm:p-5 border border-[#F0E6DE] shadow-xs flex items-center justify-between hover:shadow-md transition-all cursor-pointer group"
                  >
                    <div className="flex items-center gap-3.5">
                      <LayoutGrid className="w-6 h-6 text-[#7B1F34] shrink-0" />
                      <div>
                        <p className="font-bold text-sm text-[#2D2528] group-hover:text-[#7B1F34] transition-colors">View Tables</p>
                        <p className="text-xs text-[#7A6E71] mt-0.5">Check table layout</p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#B8A8A5] group-hover:text-[#7B1F34] transition-colors" />
                  </div>

                  <div 
                    onClick={() => {
                      setActiveTab('my-orders');
                    }}
                    className="bg-white rounded-2xl p-4 sm:p-5 border border-[#F0E6DE] shadow-xs flex items-center justify-between hover:shadow-md transition-all cursor-pointer group"
                  >
                    <div className="flex items-center gap-3.5">
                      <ShoppingCart className="w-6 h-6 text-[#7B1F34] shrink-0" />
                      <div>
                        <p className="font-bold text-sm text-[#2D2528] group-hover:text-[#7B1F34] transition-colors">My Orders</p>
                        <p className="text-xs text-[#7A6E71] mt-0.5">Browse menu & add</p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#B8A8A5] group-hover:text-[#7B1F34] transition-colors" />
                  </div>

                  <div 
                    onClick={() => {
                      setActiveTab('my-orders');
                      setMyOrdersStatusFilter('All Orders');
                    }}
                    className="bg-white rounded-2xl p-4 sm:p-5 border border-[#F0E6DE] shadow-xs flex items-center justify-between hover:shadow-md transition-all cursor-pointer group"
                  >
                    <div className="flex items-center gap-3.5">
                      <svg className="w-6 h-6 text-[#7B1F34] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="4" width="18" height="16" rx="2" />
                        <line x1="7" y1="8" x2="17" y2="8" />
                        <line x1="7" y1="12" x2="17" y2="12" />
                        <line x1="7" y1="16" x2="13" y2="16" />
                      </svg>
                      <div>
                        <p className="font-bold text-sm text-[#2D2528] group-hover:text-[#7B1F34] transition-colors">Track Order</p>
                        <p className="text-xs text-[#7A6E71] mt-0.5">Check order status</p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#B8A8A5] group-hover:text-[#7B1F34] transition-colors" />
                  </div>

                  <div 
                    onClick={() => setActiveTab('billing')}
                    className="bg-white rounded-2xl p-4 sm:p-5 border border-[#F0E6DE] shadow-xs flex items-center justify-between hover:shadow-md transition-all cursor-pointer group"
                  >
                    <div className="flex items-center gap-3.5">
                      <Receipt className="w-6 h-6 text-[#7B1F34] shrink-0" />
                      <div>
                        <p className="font-bold text-sm text-[#2D2528] group-hover:text-[#7B1F34] transition-colors">Billing & Requests</p>
                        <p className="text-xs text-[#7A6E71] mt-0.5">Generate bill or request</p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#B8A8A5] group-hover:text-[#7B1F34] transition-colors" />
                  </div>
                </div>
              </div>

              {/* Upcoming Orders Section */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <svg className="w-5 h-5 text-[#2D2528]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <line x1="8" y1="6" x2="21" y2="6" strokeLinecap="round" />
                      <line x1="8" y1="12" x2="21" y2="12" strokeLinecap="round" />
                      <line x1="8" y1="18" x2="21" y2="18" strokeLinecap="round" />
                      <circle cx="3.5" cy="6" r="1.5" fill="currentColor" />
                      <circle cx="3.5" cy="12" r="1.5" fill="currentColor" />
                      <circle cx="3.5" cy="18" r="1.5" fill="currentColor" />
                    </svg>
                    <h3 className="font-serif text-lg font-bold text-[#2D2528]">Upcoming Orders</h3>
                  </div>
                  <button 
                    onClick={() => {
                      setActiveTab('my-orders');
                      setMyOrdersStatusFilter('All Orders');
                    }}
                    className="rounded-full border border-[#D9C8BF] px-3.5 py-1 text-xs font-semibold text-[#4A1525] hover:bg-white transition-colors cursor-pointer"
                  >
                    View All (9)
                  </button>
                </div>

                <div className="bg-white rounded-2xl border border-[#F0E6DE] shadow-xs overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-[#FAF6F2] border-b border-[#F4EDE8] text-xs font-semibold text-[#7A6E71]">
                          <th className="py-3.5 px-6 font-semibold">Order ID</th>
                          <th className="py-3.5 px-6 font-semibold">Table No.</th>
                          <th className="py-3.5 px-6 font-semibold">Items</th>
                          <th className="py-3.5 px-6 font-semibold">Status</th>
                          <th className="py-3.5 px-6 font-semibold">Time</th>
                          <th className="py-3.5 px-6 w-12"></th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F7EFE9] text-sm">
                        {referenceUpcomingOrders.map((ord, idx) => (
                          <tr 
                            key={idx}
                            onClick={() => {
                              setSelectedOrderDetails(ord);
                            }}
                            className="hover:bg-[#FAF6F2] transition-colors cursor-pointer group"
                          >
                            <td className="py-4 px-6 font-bold text-[#2D2528]">{ord.id}</td>
                            <td className="py-4 px-6 font-bold text-[#2D2528]">{ord.tableNo}</td>
                            <td className="py-4 px-6 text-[#2D2528] text-xs sm:text-sm font-medium">{ord.items}</td>
                            <td className="py-4 px-6">
                              {ord.status === 'Preparing' ? (
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#FEF3C7] text-[#92400E]">
                                  <ChefHat className="w-3.5 h-3.5 text-[#92400E]" />
                                  Preparing
                                </span>
                              ) : ord.status === 'Ready' ? (
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#DCFCE7] text-[#166534]">
                                  <span className="w-3.5 h-3.5 rounded-full bg-emerald-600 flex items-center justify-center text-white">
                                    <Check className="w-2.5 h-2.5 stroke-[3]" />
                                  </span>
                                  Ready
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#F3E8FF] text-[#6B21A8]">
                                  <Eye className="w-3.5 h-3.5 text-[#6B21A8]" />
                                  Served
                                </span>
                              )}
                            </td>
                            <td className="py-4 px-6 text-xs text-[#7A6E71]">{ord.time}</td>
                            <td className="py-4 px-6 text-right">
                              <ChevronRight className="w-4 h-4 text-[#E57373] group-hover:translate-x-0.5 transition-transform inline-block" />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* TAB 3: ORDER TRACKING */}
          {activeTab === 'orders' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl border border-[#F0E6DE] shadow-xs">
                <div>
                  <h3 className="font-serif text-2xl font-bold text-[#4A1525]">Order Tracking & Kitchen Live Pass</h3>
                  <p className="text-xs text-[#7A6E71]">
                    Track prep timeline: Accepted → Preparing → Ready for Delivery → Served
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {['All', 'Ready to Serve', 'Preparing', 'Served'].map(st => (
                    <button
                      key={st}
                      onClick={() => setOrderStatusFilter(st)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                        orderStatusFilter === st
                          ? 'bg-[#7B1F34] text-white shadow-xs'
                          : 'bg-[#FAF6F2] text-[#7A6E71] hover:bg-[#F0E6DE]'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                  <button
                    onClick={() => setOrderModalOpen(true)}
                    className="px-3.5 py-1.5 bg-[#F5C242] text-[#2E120A] rounded-full text-xs font-bold hover:bg-[#f3b524] shadow-xs ml-2 cursor-pointer"
                  >
                    + New Order
                  </button>
                </div>
              </div>

              {/* Order Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {orders
                  .filter(o => {
                    if (orderStatusFilter === 'All') return true;
                    if (orderStatusFilter === 'Ready to Serve') return o.status === 'Ready to Serve' || o.status === 'Ready';
                    return o.status === orderStatusFilter;
                  })
                  .map((order) => {
                    const isReady = order.status === 'Ready to Serve' || order.status === 'Ready';
                    const isServed = order.status === 'Served';

                    return (
                      <div
                        key={order.id}
                        className={`rounded-2xl p-5 border flex flex-col justify-between space-y-4 shadow-xs transition-all ${
                          isReady ? 'bg-amber-50/70 border-amber-300' :
                          isServed ? 'bg-white border-[#F0E6DE] opacity-85' :
                          'bg-white border-[#F0E6DE]'
                        }`}
                      >
                        <div>
                          <div className="flex justify-between items-start">
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-xs font-bold text-[#7B1F34] bg-[#FAF6F2] px-2 py-0.5 rounded border border-[#EFE5DE]">
                                  {order.id}
                                </span>
                                <span className="font-mono text-[10px] text-[#7A6E71]">
                                  {order.kotId}
                                </span>
                              </div>
                              <h4 className="font-serif font-bold text-xl text-[#2D2528] mt-1.5">
                                Table {order.tableNumber}
                              </h4>
                            </div>
                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                              isReady ? 'bg-[#DCFCE7] text-[#166534] animate-pulse' :
                              order.status === 'Preparing' ? 'bg-[#FEF3C7] text-[#92400E]' :
                              isServed ? 'bg-[#F3E8FF] text-[#6B21A8]' :
                              'bg-gray-100 text-gray-700'
                            }`}>
                              {order.status}
                            </span>
                          </div>

                          <div className="mt-3 flex items-center justify-between text-xs text-[#7A6E71] border-b border-[#F4EDE8] pb-2">
                            <span>Session: <strong className="text-[#2D2528]">#{order.sessionId}</strong></span>
                            <span>Time: <strong className="text-[#2D2528]">{order.time || 'Just now'}</strong></span>
                          </div>

                          <div className="mt-3 space-y-1.5 text-xs">
                            <p className="font-bold text-[#7A6E71] uppercase tracking-wider text-[10px]">Ordered Dishes:</p>
                            <ul className="space-y-1">
                              {order.items.map((item, idx) => (
                                <li key={idx} className="flex justify-between items-center py-0.5">
                                  <span className="font-semibold text-[#2D2528]">{item.qty} × {item.name}</span>
                                  <span className="font-mono text-[#7A6E71]">{formatCurrency(item.price * item.qty)}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>

                        <div className="pt-3 border-t border-[#F4EDE8]">
                          {isReady ? (
                            <button
                              onClick={() => handleMarkServed(order.id)}
                              className="w-full py-2 bg-[#7B1F34] text-white rounded-xl text-xs font-bold hover:bg-[#541525] transition-colors shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                              <Check className="w-4 h-4" /> Pick Up & Mark Served
                            </button>
                          ) : isServed ? (
                            <div className="flex items-center justify-center gap-1 text-xs font-bold text-emerald-700 py-1">
                              <CheckCheck className="w-4 h-4" /> Delivered to Table
                            </div>
                          ) : (
                            <div className="flex items-center justify-between text-xs text-[#7A6E71]">
                              <span className="flex items-center gap-1 text-amber-700 font-medium">
                                <Clock className="w-3.5 h-3.5" /> In kitchen prep
                              </span>
                              <span>Punched by {order.placedBy || 'Waiter'}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}

          {/* TAB 4: BILLING & REQUESTS (EXACT REFERENCE DESIGN FROM IMAGE 1) */}
          {activeTab === 'billing' && (
            <div className="space-y-6">
              
              {/* 1. Page Title & Icon Banner */}
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#541525] flex items-center justify-center text-white shrink-0 shadow-sm">
                  <BillReceiptIcon className="w-5 h-5" />
                </div>
                <div>
                  <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#541525] tracking-tight">
                    Billing & Requests
                  </h1>
                  <p className="text-xs text-[#7A6E71] mt-0.5">
                    View bills and check payment status.
                  </p>
                </div>
              </div>

              {/* 2. Top Metric Stat Cards (4 Cards with smooth hover animation, non-clickable) */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-3.5">
                
                {/* Card 1: Total Bills */}
                <div className="bg-[#FFF0F3] border border-[#FDE2E4] rounded-2xl p-3.5 sm:p-4 flex items-center gap-3 shadow-2xs transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-md cursor-default">
                  <div className="w-9 h-9 rounded-xl bg-[#FFD6DC] flex items-center justify-center text-[#7B1F34] shrink-0">
                    <FileText className="w-4.5 h-4.5 text-[#7B1F34]" />
                  </div>
                  <div>
                    <p className="text-xs text-[#7A6E71] font-medium leading-tight">Total Bills</p>
                    <p className="text-xl sm:text-2xl font-bold text-[#2D2528] mt-0.5 leading-tight">
                      {billingCounts.total}
                    </p>
                  </div>
                </div>

                {/* Card 2: Paid Bills */}
                <div className="bg-[#F0FDF4] border border-[#DCFCE7] rounded-2xl p-3.5 sm:p-4 flex items-center gap-3 shadow-2xs transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-md cursor-default">
                  <div className="w-9 h-9 rounded-full bg-[#22C55E] flex items-center justify-center text-white shrink-0 shadow-xs">
                    <Check className="w-4.5 h-4.5 stroke-[3]" />
                  </div>
                  <div>
                    <p className="text-xs text-[#7A6E71] font-medium leading-tight">Paid Bills</p>
                    <p className="text-xl sm:text-2xl font-bold text-[#2D2528] mt-0.5 leading-tight">
                      {billingCounts.paid}
                    </p>
                  </div>
                </div>

                {/* Card 3: Pending Bills */}
                <div className="bg-[#FFF7ED] border border-[#FFEDD5] rounded-2xl p-3.5 sm:p-4 flex items-center gap-3 shadow-2xs transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-md cursor-default">
                  <div className="w-9 h-9 rounded-full bg-[#FFEDD5] border-2 border-[#EA580C] flex items-center justify-center text-[#EA580C] shrink-0">
                    <Clock className="w-4.5 h-4.5 stroke-[2.5]" />
                  </div>
                  <div>
                    <p className="text-xs text-[#7A6E71] font-medium leading-tight">Pending Bills</p>
                    <p className="text-xl sm:text-2xl font-bold text-[#2D2528] mt-0.5 leading-tight">
                      {billingCounts.pending}
                    </p>
                  </div>
                </div>

                {/* Card 4: Open Bills */}
                <div className="bg-[#FAF5FF] border border-[#EDE9FE] rounded-2xl p-3.5 sm:p-4 flex items-center gap-3 shadow-2xs transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-md cursor-default">
                  <div className="w-9 h-9 rounded-full bg-[#EDE9FE] flex items-center justify-center text-[#7C3AED] shrink-0">
                    <CashRegisterIcon className="w-4.5 h-4.5 text-[#7C3AED]" />
                  </div>
                  <div>
                    <p className="text-xs text-[#7A6E71] font-medium leading-tight">Open Bills</p>
                    <p className="text-xl sm:text-2xl font-bold text-[#2D2528] mt-0.5 leading-tight">
                      {billingCounts.open}
                    </p>
                  </div>
                </div>

              </div>

              {/* 3. Search and Action Bar */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                
                {/* Search Input */}
                <div className="relative flex-1 max-w-xl">
                  <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-[#9E9093]" />
                  <input
                    type="text"
                    value={billingSearchQuery}
                    onChange={(e) => {
                      setBillingSearchQuery(e.target.value);
                      setBillingPage(1);
                    }}
                    placeholder="Search by Bill No. or Customer Name..."
                    className="w-full pl-11 pr-4 py-2.5 rounded-full bg-white border border-[#EFE5DE] text-xs sm:text-sm text-[#2D2528] placeholder:text-[#9E9093] focus:outline-none focus:ring-2 focus:ring-[#541525]/20 focus:border-[#541525] shadow-2xs"
                  />
                </div>

                {/* Right Controls: Filter Dropdown & Add New Bill */}
                <div className="flex items-center gap-3 self-end sm:self-auto">
                  
                  {/* Filter Dropdown */}
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setBillingFilterDropdownOpen(!billingFilterDropdownOpen)}
                      className="px-4 py-2.5 rounded-full bg-white border border-[#EFE5DE] text-xs sm:text-sm font-semibold text-[#2D2528] flex items-center gap-2 hover:bg-[#FAF7F5] transition-colors shadow-2xs cursor-pointer"
                    >
                      <Filter className="w-4 h-4 text-[#7A6E71]" />
                      <span>{billingStatusFilter === 'All' ? 'Filter' : `Filter: ${billingStatusFilter}`}</span>
                      <ChevronDown className="w-3.5 h-3.5 text-[#7A6E71]" />
                    </button>

                    {billingFilterDropdownOpen && (
                      <div className="absolute right-0 mt-1.5 w-40 bg-white rounded-xl border border-[#EFE5DE] shadow-xl py-1.5 z-30">
                        {['All', 'Paid', 'Pending', 'Open'].map(st => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => {
                              setBillingStatusFilter(st);
                              setBillingFilterDropdownOpen(false);
                              setBillingPage(1);
                            }}
                            className={`w-full text-left px-3.5 py-1.5 text-xs font-medium hover:bg-[#FAF5F0] transition-colors flex items-center justify-between cursor-pointer ${
                              billingStatusFilter === st ? 'font-bold text-[#541525] bg-[#FAF5F0]' : 'text-[#2D2528]'
                            }`}
                          >
                            <span>{st === 'All' ? 'All Bills' : st}</span>
                            {billingStatusFilter === st && <Check className="w-3.5 h-3.5 text-[#541525]" />}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Add New Bill Button */}
                  <button
                    type="button"
                    onClick={() => setNewBillModalOpen(true)}
                    className="px-5 py-2.5 bg-[#541525] hover:bg-[#43101D] text-white rounded-full text-xs sm:text-sm font-bold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer shrink-0"
                  >
                    <Plus className="w-4 h-4 stroke-[2.5]" />
                    <span>Add New Bill</span>
                  </button>

                </div>

              </div>

              {/* 4. Billing Table (Exact Reference Styling from Image 1) */}
              <div className="bg-white rounded-2xl border border-[#EFE5DE] shadow-xs overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[#541525] text-white text-xs font-semibold tracking-wider">
                        <th className="py-3.5 px-4 font-semibold whitespace-nowrap">Bill No.</th>
                        <th className="py-3.5 px-4 font-semibold whitespace-nowrap">Order ID</th>
                        <th className="py-3.5 px-4 font-semibold whitespace-nowrap">Table No.</th>
                        <th className="py-3.5 px-4 font-semibold whitespace-nowrap">Customer Name</th>
                        <th className="py-3.5 px-4 font-semibold whitespace-nowrap">Total Amount</th>
                        <th className="py-3.5 px-4 font-semibold whitespace-nowrap">Payment Status</th>
                        <th className="py-3.5 px-4 font-semibold whitespace-nowrap">Bill Time</th>
                        <th className="py-3.5 px-4 font-semibold text-center whitespace-nowrap">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F4EDE8] text-xs text-[#2D2528]">
                      {filteredBills.length === 0 ? (
                        <tr>
                          <td colSpan="8" className="py-12 text-center text-[#7A6E71]">
                            <p className="text-sm font-semibold">No bills found matching your search.</p>
                            <p className="text-xs mt-1">Try resetting the filter or searching for another keyword.</p>
                          </td>
                        </tr>
                      ) : (
                        paginatedBills.map((bill) => (
                          <tr 
                            key={bill.billNo}
                            className="hover:bg-[#FAF7F5] transition-colors"
                          >
                            {/* Bill No. */}
                            <td className="py-3.5 px-4 font-bold text-[#2D2528] whitespace-nowrap">
                              {bill.billNo}
                            </td>

                            {/* Order ID */}
                            <td className="py-3.5 px-4 font-medium text-[#2D2528] whitespace-nowrap">
                              {bill.orderId}
                            </td>

                            {/* Table No. */}
                            <td className="py-3.5 px-4 font-medium text-[#2D2528] whitespace-nowrap">
                              {bill.tableNo}
                            </td>

                            {/* Customer Name */}
                            <td className="py-3.5 px-4 font-medium text-[#2D2528] whitespace-nowrap">
                              {bill.customerName}
                            </td>

                            {/* Total Amount */}
                            <td className="py-3.5 px-4 font-bold text-[#2D2528] whitespace-nowrap">
                              ₹{bill.totalAmount}
                            </td>

                            {/* Payment Status */}
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              {bill.paymentStatus === 'Paid' ? (
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#DCFCE7] text-[#15803D]">
                                  <span className="w-2 h-2 rounded-full bg-[#16A34A]"></span>
                                  Paid
                                </span>
                              ) : bill.paymentStatus === 'Pending' ? (
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#FFEDD5] text-[#C2410C]">
                                  <span className="w-2 h-2 rounded-full bg-[#EA580C]"></span>
                                  Pending
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#EDE9FE] text-[#6D28D9]">
                                  <span className="w-2 h-2 rounded-full bg-[#7C3AED]"></span>
                                  Open
                                </span>
                              )}
                            </td>

                            {/* Bill Time */}
                            <td className="py-3.5 px-4 text-[#2D2528] whitespace-nowrap">
                              {bill.billTime}
                            </td>

                            {/* Action: View Bill */}
                            <td className="py-3.5 px-4 text-center whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => setSelectedBillModal(bill)}
                                className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full border border-[#541525]/30 text-[#541525] bg-white hover:bg-[#541525] hover:text-white transition-all text-xs font-semibold shadow-2xs cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                <span>View Bill</span>
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Pagination Controls for Billing & Requests */}
                <div className="border-t border-[#F4EDE8] px-4 sm:px-6 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-3 bg-white">
                  <div className="text-xs text-[#7A6E71] flex items-center gap-2">
                    <span>
                      Showing <strong className="text-[#2D2528]">{filteredBills.length === 0 ? 0 : (billingPage - 1) * billingPerPage + 1}</strong> to <strong className="text-[#2D2528]">{Math.min(billingPage * billingPerPage, filteredBills.length)}</strong> of <strong className="text-[#2D2528]">{filteredBills.length}</strong> bills
                    </span>
                    <span className="text-[#D1C7C0]">|</span>
                    <div className="flex items-center gap-1.5">
                      <span>Rows:</span>
                      <select
                        value={billingPerPage}
                        onChange={(e) => {
                          setBillingPerPage(Number(e.target.value));
                          setBillingPage(1);
                        }}
                        className="px-2 py-0.5 bg-[#FAF7F5] border border-[#EFE5DE] rounded-md text-xs font-bold text-[#2D2528] focus:outline-none focus:ring-1 focus:ring-[#541525] cursor-pointer"
                      >
                        <option value={5}>5</option>
                        <option value={10}>10</option>
                        <option value={15}>15</option>
                        <option value={20}>20</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setBillingPage(p => Math.max(1, p - 1))}
                      disabled={billingPage === 1}
                      className="px-3 py-1.5 rounded-lg border border-[#EFE5DE] text-xs font-semibold text-[#2D2528] hover:bg-[#FAF7F5] disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      <span>Previous</span>
                    </button>

                    <div className="flex items-center gap-1">
                      {Array.from({ length: totalBillingPages }, (_, i) => i + 1).map((num) => (
                        <button
                          key={num}
                          type="button"
                          onClick={() => setBillingPage(num)}
                          className={`w-7 h-7 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                            billingPage === num
                              ? 'bg-[#541525] text-white shadow-xs'
                              : 'bg-white text-[#7A6E71] border border-[#EFE5DE] hover:bg-[#FAF7F5] hover:text-[#2D2528]'
                          }`}
                        >
                          {num}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => setBillingPage(p => Math.min(totalBillingPages, p + 1))}
                      disabled={billingPage === totalBillingPages}
                      className="px-3 py-1.5 rounded-lg border border-[#EFE5DE] text-xs font-semibold text-[#2D2528] hover:bg-[#FAF7F5] disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <span>Next</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* TAB 5: MY PROFILE */}
          {(activeTab === 'profile' || activeTab === 'settings') && (
            <div className="w-full space-y-6">
              {/* Heading with underline */}
              <div>
                <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#541525]">
                  My Profile
                </h1>
                <div className="w-20 h-1 bg-[#541525] rounded-full mt-2" />
              </div>

              {/* Hero Profile Card */}
              <div className="bg-white rounded-2xl p-6 sm:p-8 border border-[#F0E6DE] shadow-xs relative">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
                  <div className="flex flex-col sm:flex-row items-center sm:items-start md:items-center gap-6">
                    {/* Avatar with Camera Icon */}
                    <div className="relative shrink-0">
                      <img
                        src={profileData.avatar}
                        alt={profileData.name}
                        onError={(e) => { e.target.src = FALLBACK_AVATAR; }}
                        className="w-24 h-24 sm:w-28 sm:h-28 rounded-full object-cover shadow-xs border-2 border-[#FAF5F0]"
                      />
                      <button
                        type="button"
                        onClick={() => setPhotoModalOpen(true)}
                        className="absolute bottom-1 right-1 p-2 rounded-full bg-[#541525] hover:bg-[#3D0F1B] text-white shadow-md transition-all cursor-pointer hover:scale-105 active:scale-95"
                        title="Upload, change or remove photo"
                      >
                        <Camera className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Basic Info */}
                    <div className="text-center sm:text-left space-y-2">
                      <h2 className="text-2xl sm:text-[26px] font-bold text-[#1F191B] tracking-tight">
                        {profileData.name}
                      </h2>
                      <div>
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#FDECEF] text-[#8F1D35]">
                          <UtensilsCrossed className="w-3.5 h-3.5" />
                          <span>{profileData.role}</span>
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 text-xs text-[#2D2528] pt-1 font-normal">
                        <div className="flex items-center gap-2">
                          <Mail className="w-3.5 h-3.5 text-[#8F1D35]" />
                          <span>{profileData.email}</span>
                        </div>
                        <span className="text-[#E5D9D2] hidden sm:inline">|</span>
                        <div className="flex items-center gap-2">
                          <Phone className="w-3.5 h-3.5 text-[#8F1D35]" />
                          <span>{profileData.phone}</span>
                        </div>
                        <span className="text-[#E5D9D2] hidden sm:inline">|</span>
                        <div className="flex items-center gap-2">
                          <MapPin className="w-3.5 h-3.5 text-[#8F1D35]" />
                          <span>{profileData.location}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Edit Profile Button */}
                  <button
                    onClick={() => {
                      setEditProfileForm({ ...profileData });
                      setEditProfileModalOpen(true);
                    }}
                    className="self-center md:self-start px-5 py-2 rounded-full border border-[#8F1D35] text-[#8F1D35] hover:bg-[#FDECEF] text-xs font-semibold flex items-center gap-2 cursor-pointer shadow-xs transition-colors shrink-0"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Edit Profile</span>
                  </button>
                </div>
              </div>

              {/* Two Info Columns */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Personal Information */}
                <div className="bg-white rounded-2xl p-6 sm:p-7 border border-[#F0E6DE] shadow-xs space-y-4">
                  <div className="flex items-center gap-3 pb-3 border-b border-[#F4EDE8]">
                    <div className="w-9 h-9 rounded-full bg-[#541525] text-white flex items-center justify-center shadow-xs">
                      <UserIcon className="w-4 h-4" />
                    </div>
                    <h3 className="font-bold text-base text-[#1F191B]">Personal Information</h3>
                  </div>

                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between text-[13px]">
                      <div className="flex items-center gap-3">
                        <div className="w-7 h-7 rounded-lg bg-[#FDECEF] text-[#8F1D35] flex items-center justify-center">
                          <UserIcon className="w-3.5 h-3.5" />
                        </div>
                        <span className="text-[#6B5E62] font-normal">Full Name</span>
                      </div>
                      <span className="font-medium text-[#1F191B]">{profileData.name}</span>
                    </div>

                    <div className="flex items-center justify-between text-[13px]">
                      <div className="flex items-center gap-3">
                        <div className="w-7 h-7 rounded-lg bg-[#FDECEF] text-[#8F1D35] flex items-center justify-center">
                          <Mail className="w-3.5 h-3.5" />
                        </div>
                        <span className="text-[#6B5E62] font-normal">Email Address</span>
                      </div>
                      <span className="font-medium text-[#1F191B]">{profileData.email}</span>
                    </div>

                    <div className="flex items-center justify-between text-[13px]">
                      <div className="flex items-center gap-3">
                        <div className="w-7 h-7 rounded-lg bg-[#FDECEF] text-[#8F1D35] flex items-center justify-center">
                          <Phone className="w-3.5 h-3.5" />
                        </div>
                        <span className="text-[#6B5E62] font-normal">Phone Number</span>
                      </div>
                      <span className="font-medium text-[#1F191B]">{profileData.phone}</span>
                    </div>

                    <div className="flex items-center justify-between text-[13px]">
                      <div className="flex items-center gap-3">
                        <div className="w-7 h-7 rounded-lg bg-[#FDECEF] text-[#8F1D35] flex items-center justify-center">
                          <Users className="w-3.5 h-3.5" />
                        </div>
                        <span className="text-[#6B5E62] font-normal">Gender</span>
                      </div>
                      <span className="font-medium text-[#1F191B]">{profileData.gender}</span>
                    </div>

                    <div className="flex items-center justify-between text-[13px]">
                      <div className="flex items-center gap-3">
                        <div className="w-7 h-7 rounded-lg bg-[#FDECEF] text-[#8F1D35] flex items-center justify-center">
                          <Calendar className="w-3.5 h-3.5" />
                        </div>
                        <span className="text-[#6B5E62] font-normal">Date of Birth</span>
                      </div>
                      <span className="font-medium text-[#1F191B]">{profileData.dob}</span>
                    </div>
                  </div>
                </div>

                {/* Work Details */}
                <div className="bg-white rounded-2xl p-6 sm:p-7 border border-[#F0E6DE] shadow-xs space-y-4">
                  <div className="flex items-center gap-3 pb-3 border-b border-[#F4EDE8]">
                    <div className="w-9 h-9 rounded-full bg-[#541525] text-white flex items-center justify-center shadow-xs">
                      <Briefcase className="w-4 h-4" />
                    </div>
                    <h3 className="font-bold text-base text-[#1F191B]">Work Details</h3>
                  </div>

                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between text-[13px]">
                      <div className="flex items-center gap-3">
                        <div className="w-7 h-7 rounded-lg bg-[#FDECEF] text-[#8F1D35] flex items-center justify-center">
                          <IdCard className="w-3.5 h-3.5" />
                        </div>
                        <span className="text-[#6B5E62] font-normal">Employee ID</span>
                      </div>
                      <span className="font-medium text-[#1F191B]">{profileData.employeeId}</span>
                    </div>

                    <div className="flex items-center justify-between text-[13px]">
                      <div className="flex items-center gap-3">
                        <div className="w-7 h-7 rounded-lg bg-[#FDECEF] text-[#8F1D35] flex items-center justify-center">
                          <UserIcon className="w-3.5 h-3.5" />
                        </div>
                        <span className="text-[#6B5E62] font-normal">Role</span>
                      </div>
                      <span className="font-medium text-[#1F191B]">{profileData.role}</span>
                    </div>

                    <div className="flex items-center justify-between text-[13px]">
                      <div className="flex items-center gap-3">
                        <div className="w-7 h-7 rounded-lg bg-[#FDECEF] text-[#8F1D35] flex items-center justify-center">
                          <Building2 className="w-3.5 h-3.5" />
                        </div>
                        <span className="text-[#6B5E62] font-normal">Department</span>
                      </div>
                      <span className="font-medium text-[#1F191B]">{profileData.department}</span>
                    </div>

                    <div className="flex items-center justify-between text-[13px]">
                      <div className="flex items-center gap-3">
                        <div className="w-7 h-7 rounded-lg bg-[#FDECEF] text-[#8F1D35] flex items-center justify-center">
                          <Calendar className="w-3.5 h-3.5" />
                        </div>
                        <span className="text-[#6B5E62] font-normal">Joining Date</span>
                      </div>
                      <span className="font-medium text-[#1F191B]">{profileData.joiningDate}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Logout Banner */}
              <div className="bg-[#FFF0F2] rounded-2xl p-4 sm:p-5 border border-[#FCD7DE] shadow-xs flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-[#FFE4E8] text-[#8F1D35] flex items-center justify-center shadow-xs">
                    <LogOut className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-[#541525] text-base leading-tight">Logout</h4>
                    <p className="text-xs text-[#7A6E71] font-normal mt-0.5">Sign out from your account</p>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="px-6 py-2.5 rounded-full bg-[#541525] hover:bg-[#3D0F1B] text-white text-xs font-semibold flex items-center gap-2 cursor-pointer shadow-sm transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Logout</span>
                </button>
              </div>
            </div>
          )}

        </main>
      </div>

      {/* TAKE ORDER MODAL */}
      {orderModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 border border-[#F0E6DE] shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
            
            <div className="flex justify-between items-center border-b border-[#F4EDE8] pb-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#7A6E71]">Floor POS Ticket</span>
                <h3 className="font-serif text-2xl font-bold text-[#4A1525]">
                  Take Order for Table T0{selectedTableNumber}
                </h3>
              </div>
              <button
                onClick={() => setOrderModalOpen(false)}
                className="p-2 rounded-xl bg-[#FAF6F2] text-[#7A6E71] hover:bg-[#F0E6DE] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateOrderSubmit} className="space-y-5">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold uppercase text-[#7A6E71] block mb-1">Target Table</label>
                  <select
                    value={selectedTableNumber}
                    onChange={(e) => setSelectedTableNumber(Number(e.target.value))}
                    className="w-full p-2.5 rounded-xl border border-[#F0E6DE] bg-white text-xs font-bold text-[#2D2528] focus:ring-2 focus:ring-[#7B1F34]"
                  >
                    {assigned8TablesData.map(t => (
                      <option key={t.id} value={t.number}>
                        {t.tableNo} ({t.status})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold uppercase text-[#7A6E71] block mb-1">Search Menu Dishes</label>
                  <div className="relative">
                    <Search className="w-4 h-4 absolute left-3 top-3 text-[#7A6E71]" />
                    <input
                      type="text"
                      placeholder="Search menu catalog..."
                      value={menuSearch}
                      onChange={(e) => setMenuSearch(e.target.value)}
                      className="w-full pl-9 p-2 rounded-xl border border-[#F0E6DE] text-xs focus:ring-2 focus:ring-[#7B1F34]"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold uppercase text-[#7A6E71] block">Select Dishes</label>
                <div className="max-h-52 overflow-y-auto space-y-2 divide-y divide-[#F4EDE8] p-3 rounded-xl border border-[#F0E6DE] bg-[#FAF6F2]/50">
                  {menuItems
                    .filter(m => m.name.toLowerCase().includes(menuSearch.toLowerCase()))
                    .slice(0, 8)
                    .map((item) => (
                      <div key={item.id} className="pt-2 first:pt-0 flex items-center justify-between text-xs">
                        <div className="flex items-center gap-3">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-9 h-9 rounded-lg object-cover"
                          />
                          <div>
                            <p className="font-bold text-[#2D2528]">{item.name}</p>
                            <p className="text-[#7A6E71]">{formatCurrency(item.price)} • {item.category}</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleAddDish(item)}
                          className="px-3 py-1 rounded-lg bg-[#7B1F34] text-white font-bold text-xs hover:bg-[#541525] transition-colors cursor-pointer"
                        >
                          + Add
                        </button>
                      </div>
                    ))}
                </div>
              </div>

              <div className="p-4 bg-[#FAF6F2] rounded-xl border border-[#F0E6DE] space-y-3">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-xs text-[#7A6E71] uppercase tracking-wider">
                    Current Order Ticket ({selectedMenuItems.length} dishes)
                  </span>
                  <span className="font-mono font-bold text-sm text-[#7B1F34]">
                    Subtotal: {formatCurrency(
                      selectedMenuItems.reduce((s, it) => s + (it.price * it.qty), 0)
                    )}
                  </span>
                </div>

                {selectedMenuItems.length === 0 ? (
                  <p className="text-xs text-[#7A6E71] italic">No dishes added yet. Click "+ Add" above.</p>
                ) : (
                  <div className="space-y-2 max-h-36 overflow-y-auto">
                    {selectedMenuItems.map(item => (
                      <div key={item.id} className="flex justify-between items-center text-xs bg-white p-2.5 rounded-xl border border-[#F0E6DE]">
                        <span className="font-bold text-[#2D2528]">{item.name}</span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleUpdateItemQty(item.id, -1)}
                            className="w-6 h-6 rounded bg-[#FAF6F2] font-bold text-[#7A6E71] flex items-center justify-center hover:bg-[#F0E6DE] cursor-pointer"
                          >
                            -
                          </button>
                          <span className="font-mono font-bold w-4 text-center">{item.qty}</span>
                          <button
                            type="button"
                            onClick={() => handleUpdateItemQty(item.id, 1)}
                            className="w-6 h-6 rounded bg-[#FAF6F2] font-bold text-[#7A6E71] flex items-center justify-center hover:bg-[#F0E6DE] cursor-pointer"
                          >
                            +
                          </button>
                          <span className="font-mono font-bold text-[#7B1F34] ml-2">
                            {formatCurrency(item.price * item.qty)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold uppercase text-[#7A6E71]">Kitchen Notes / Allergies</label>
                <textarea
                  rows={2}
                  placeholder="e.g. Medium rare, nut allergy, dressing on side..."
                  value={orderNotes}
                  onChange={(e) => setOrderNotes(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-xl border border-[#F0E6DE] focus:ring-2 focus:ring-[#7B1F34]"
                ></textarea>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-[#7B1F34] text-white rounded-xl text-xs font-bold hover:bg-[#541525] shadow-md flex items-center justify-center gap-2 cursor-pointer"
              >
                <Send className="w-4 h-4" /> Send Ticket Directly to Kitchen (KDS)
              </button>
            </form>
          </div>
        </div>
      )}

      {/* VIEW SESSION BILL MODAL */}
      {viewSessionModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 border border-[#F0E6DE] shadow-2xl space-y-5">
            <div className="flex justify-between items-center border-b border-[#F4EDE8] pb-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#7A6E71]">Dining Session Bill</span>
                <h3 className="font-serif text-2xl font-bold text-[#4A1525]">
                  Table T0{viewSessionModal.tableNumber}
                </h3>
              </div>
              <button
                onClick={() => setViewSessionModal(null)}
                className="p-2 rounded-xl bg-[#FAF6F2] text-[#7A6E71] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between">
                <span className="text-[#7A6E71]">Session ID:</span>
                <span className="font-mono font-bold text-[#2D2528]">#{viewSessionModal.sessionId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#7A6E71]">Guest Name:</span>
                <span className="font-bold text-[#2D2528]">{viewSessionModal.guestName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#7A6E71]">Seated At:</span>
                <span className="text-[#2D2528]">{viewSessionModal.checkInTime || '19:15'}</span>
              </div>

              <div className="pt-3 border-t border-[#F4EDE8] space-y-1.5">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span className="font-mono font-bold">{formatCurrency(viewSessionModal.subtotal || 0)}</span>
                </div>
                <div className="flex justify-between text-[#7A6E71]">
                  <span>Tax (9%):</span>
                  <span className="font-mono">{formatCurrency(viewSessionModal.tax || 0)}</span>
                </div>
                <div className="flex justify-between text-[#7A6E71]">
                  <span>Service Charge (10%):</span>
                  <span className="font-mono">{formatCurrency(viewSessionModal.serviceCharge || 0)}</span>
                </div>
                <div className="flex justify-between font-serif text-base font-bold text-[#2D2528] pt-2 border-t border-[#F4EDE8]">
                  <span>Total Due:</span>
                  <span className="text-[#7B1F34] font-bold">{formatCurrency(viewSessionModal.total || 0)}</span>
                </div>
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => alert(`Printing check for Table T0${viewSessionModal.tableNumber}...`)}
                className="flex-1 py-2 border border-[#D9C8BF] rounded-xl text-xs font-bold text-[#4A1525] hover:bg-[#FAF5F0] flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-4 h-4" /> Print Check
              </button>
              <button
                onClick={() => setViewSessionModal(null)}
                className="flex-1 py-2 bg-[#7B1F34] text-white rounded-xl text-xs font-bold hover:bg-[#541525] cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VIEW ORDER DETAILS MODAL */}
      {selectedOrderDetails && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 border border-[#F0E6DE] shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b border-[#F4EDE8] pb-3">
              <div>
                <span className="font-mono text-xs font-bold text-[#7B1F34]">{selectedOrderDetails.id}</span>
                <h3 className="font-serif text-xl font-bold text-[#2D2528]">
                  Table {selectedOrderDetails.tableNo} Order Details
                </h3>
              </div>
              <button
                onClick={() => setSelectedOrderDetails(null)}
                className="p-1.5 rounded-lg bg-[#FAF6F2] text-[#7A6E71] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[#7A6E71]">Status:</span>
                <span className="font-bold text-[#7B1F34]">{selectedOrderDetails.status}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#7A6E71]">Time:</span>
                <span className="text-[#2D2528]">{selectedOrderDetails.time}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#7A6E71]">Items:</span>
                <span className="font-bold text-[#2D2528]">{selectedOrderDetails.items}</span>
              </div>
            </div>

            <div className="pt-3 border-t border-[#F4EDE8] flex gap-2">
              <button
                onClick={() => setSelectedOrderDetails(null)}
                className="w-full py-2 bg-[#FAF6F2] text-[#2D2528] rounded-xl text-xs font-bold hover:bg-[#F0E6DE] cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VIEW MY ORDER DETAILS MODAL */}
      {selectedViewOrder && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 border border-[#EFE5DE] shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto no-scrollbar [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            
            {/* Modal Header */}
            <div className="flex justify-between items-start border-b border-[#F4EDE8] pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-sm font-bold text-[#541525] bg-[#FAF5F0] px-2.5 py-0.5 rounded-lg border border-[#EFE5DE]">
                    {selectedViewOrder.id}
                  </span>
                  <span className="text-xs font-bold text-[#541525] bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                    Table {selectedViewOrder.tableNo}
                  </span>
                  <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${
                    getOrderPriority(selectedViewOrder) === 'Urgent' ? 'bg-[#FEE2E2] text-[#B91C1C] border-[#FECACA]' :
                    getOrderPriority(selectedViewOrder) === 'High' ? 'bg-[#FFEDD5] text-[#C2410C] border-[#FED7AA]' :
                    getOrderPriority(selectedViewOrder) === 'Medium' ? 'bg-[#FEF3C7] text-[#B45309] border-[#FDE68A]' :
                    'bg-[#F3F4F6] text-[#4B5563] border-[#E5E7EB]'
                  }`}>
                    {getOrderPriority(selectedViewOrder)} Priority
                  </span>
                  <span className="text-xs font-medium px-2.5 py-0.5 rounded-lg bg-[#FAF5F0] text-[#541525] border border-[#EFE5DE]">
                    {getOrderStation(selectedViewOrder)}
                  </span>
                </div>
                <h3 className="font-serif text-2xl font-bold text-[#2D2528] mt-1.5">
                  {selectedViewOrder.customerName}
                </h3>
                <p className="text-xs text-[#7A6E71] flex items-center gap-2 mt-0.5">
                  <span>Placed: {selectedViewOrder.orderTime}</span>
                  <span>•</span>
                  <span>{selectedViewOrder.orderType}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedViewOrder(null)}
                className="p-1.5 rounded-xl bg-[#FAF7F5] text-[#7A6E71] hover:bg-[#EFE5DE] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Status Updater */}
            <div className="bg-[#FAF7F5] p-3.5 rounded-xl border border-[#EFE5DE] space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-[#7A6E71] font-semibold">Current Status:</span>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                  selectedViewOrder.status === 'Preparing' ? 'bg-[#FFEDD5] text-[#C2410C]' :
                  selectedViewOrder.status === 'Ready' ? 'bg-[#EDE9FE] text-[#6D28D9]' :
                  selectedViewOrder.status === 'Served' ? 'bg-[#DCFCE7] text-[#15803D]' :
                  'bg-[#FEE2E2] text-[#B91C1C]'
                }`}>
                  {selectedViewOrder.status}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="text-[11px] text-[#7A6E71] font-medium mr-1">Update to:</span>
                {['Pending', 'Preparing', 'Ready', 'Served'].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => handleUpdateMyOrderStatus(selectedViewOrder.id, st)}
                    className={`px-3 py-1 rounded-full text-xs font-bold transition-all cursor-pointer ${
                      selectedViewOrder.status === st
                        ? 'bg-[#541525] text-white shadow-xs'
                        : 'bg-white text-[#7A6E71] border border-[#EFE5DE] hover:bg-[#FAF5F0]'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {/* Ordered Dishes */}
            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-[#7A6E71]">
                Ordered Dishes
              </p>
              <div className="divide-y divide-[#F4EDE8] border border-[#EFE5DE] rounded-xl overflow-hidden">
                {selectedViewOrder.itemDetails && selectedViewOrder.itemDetails.length > 0 ? (
                  selectedViewOrder.itemDetails.map((it, idx) => (
                    <div key={idx} className="p-3 bg-white flex justify-between items-center text-xs">
                      <div>
                        <p className="font-bold text-[#2D2528]">{it.qty || 1} × {it.name}</p>
                        {it.notes && (
                          <p className="text-[11px] text-amber-700 italic mt-0.5">Note: {it.notes}</p>
                        )}
                      </div>
                      <span className="font-bold font-mono text-[#541525]">
                        ₹{it.price * (it.qty || 1)}
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="p-3 bg-white flex justify-between items-center text-xs">
                    <span className="font-medium text-[#2D2528]">{selectedViewOrder.items}</span>
                    <span className="font-bold font-mono text-[#541525]">₹{selectedViewOrder.totalAmount}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Notes / Special Requests */}
            {selectedViewOrder.notes && (
              <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 text-xs">
                <span className="font-bold text-amber-900 block mb-0.5">Kitchen / Guest Notes:</span>
                <p className="text-amber-800">{selectedViewOrder.notes}</p>
              </div>
            )}

            {/* Bill Total & Actions */}
            <div className="pt-3 border-t border-[#F4EDE8] flex items-center justify-between">
              <div>
                <span className="text-xs text-[#7A6E71] block">Total Amount</span>
                <span className="text-xl font-bold font-mono text-[#2D2528]">
                  ₹{selectedViewOrder.totalAmount}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    alert(`Printing Kitchen Order Ticket for ${selectedViewOrder.id} (Table ${selectedViewOrder.tableNo})...`);
                  }}
                  className="px-4 py-2 bg-white border border-[#541525] text-[#541525] rounded-xl text-xs font-bold hover:bg-[#FAF5F0] transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print KOT</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedViewOrder(null)}
                  className="px-5 py-2 bg-[#541525] text-white rounded-xl text-xs font-bold hover:bg-[#43101D] transition-colors shadow-xs cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* VIEW BILL MODAL (Matching Reference Image 1) */}
      {selectedBillModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 border border-[#EFE5DE] shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="flex justify-between items-start border-b border-[#F4EDE8] pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm font-bold text-[#541525] bg-[#FAF5F0] px-2.5 py-0.5 rounded-lg border border-[#EFE5DE]">
                    {selectedBillModal.billNo}
                  </span>
                  <span className="text-xs font-bold text-[#541525] bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                    Table {selectedBillModal.tableNo}
                  </span>
                  <span className="text-xs font-mono text-[#7A6E71] bg-gray-100 px-2 py-0.5 rounded">
                    {selectedBillModal.orderId}
                  </span>
                </div>
                <h3 className="font-serif text-2xl font-bold text-[#2D2528] mt-1.5">
                  {selectedBillModal.customerName}
                </h3>
                <p className="text-xs text-[#7A6E71] mt-0.5">
                  Generated at {selectedBillModal.billTime} • Payment via {selectedBillModal.paymentMethod}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBillModal(null)}
                className="p-1.5 rounded-xl bg-[#FAF7F5] text-[#7A6E71] hover:bg-[#EFE5DE] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Payment Status Quick Update */}
            <div className="bg-[#FAF7F5] p-3.5 rounded-xl border border-[#EFE5DE] space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-[#7A6E71] font-semibold">Current Payment Status:</span>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                  selectedBillModal.paymentStatus === 'Paid' ? 'bg-[#DCFCE7] text-[#15803D]' :
                  selectedBillModal.paymentStatus === 'Pending' ? 'bg-[#FFEDD5] text-[#C2410C]' :
                  'bg-[#EDE9FE] text-[#6D28D9]'
                }`}>
                  {selectedBillModal.paymentStatus}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="text-[11px] text-[#7A6E71] font-medium mr-1">Change to:</span>
                {['Paid', 'Pending', 'Open'].map(st => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => handleUpdateBillStatus(selectedBillModal.billNo, st)}
                    className={`px-3 py-1 rounded-full text-xs font-bold transition-all cursor-pointer ${
                      selectedBillModal.paymentStatus === st
                        ? 'bg-[#541525] text-white shadow-xs'
                        : 'bg-white text-[#7A6E71] border border-[#EFE5DE] hover:bg-[#FAF5F0]'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {/* Items Breakdown */}
            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-[#7A6E71]">
                Billed Items
              </p>
              <div className="divide-y divide-[#F4EDE8] border border-[#EFE5DE] rounded-xl overflow-hidden">
                {selectedBillModal.items && selectedBillModal.items.length > 0 ? (
                  selectedBillModal.items.map((it, idx) => (
                    <div key={idx} className="p-3 bg-white flex justify-between items-center text-xs">
                      <div>
                        <p className="font-bold text-[#2D2528]">{it.qty || 1} × {it.name}</p>
                      </div>
                      <span className="font-bold font-mono text-[#541525]">
                        ₹{it.price * (it.qty || 1)}
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="p-3 bg-white flex justify-between items-center text-xs">
                    <span className="font-medium text-[#2D2528]">Dining Order Service</span>
                    <span className="font-bold font-mono text-[#541525]">₹{selectedBillModal.totalAmount}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Summary calculation */}
            <div className="p-3.5 bg-[#FAF7F5] rounded-xl border border-[#EFE5DE] space-y-1.5 text-xs">
              <div className="flex justify-between text-[#7A6E71]">
                <span>Items Subtotal:</span>
                <span className="font-mono">₹{selectedBillModal.subtotal || (selectedBillModal.totalAmount * 0.95).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-[#7A6E71]">
                <span>Taxes & GST (5%):</span>
                <span className="font-mono">₹{selectedBillModal.tax || (selectedBillModal.totalAmount * 0.05).toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-serif text-base font-bold text-[#2D2528] pt-2 border-t border-[#EFE5DE]">
                <span>Grand Total:</span>
                <span className="text-[#541525]">₹{selectedBillModal.totalAmount}</span>
              </div>
            </div>

            {/* Actions */}
            <div className="pt-3 border-t border-[#F4EDE8] flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  alert(`Printing Official Tax Receipt for Bill ${selectedBillModal.billNo}...`);
                }}
                className="px-4 py-2 bg-white border border-[#541525] text-[#541525] rounded-xl text-xs font-bold hover:bg-[#FAF5F0] transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Bill</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedBillModal(null)}
                className="px-5 py-2 bg-[#541525] text-white rounded-xl text-xs font-bold hover:bg-[#43101D] transition-colors shadow-xs cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ADD NEW ORDER MODAL (Matching My Orders Table Columns Exactly) */}
      {newOrderModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-5 sm:p-6 border border-[#EFE5DE] shadow-2xl space-y-3.5 max-h-[92vh] overflow-y-auto no-scrollbar [scrollbar-width:none] [&::-webkit-scrollbar]:hidden animate-fade-in">
            <div className="flex justify-between items-center border-b border-[#F4EDE8] pb-3">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#7A6E71]">Floor POS Ticket</span>
                <h3 className="font-serif text-2xl font-bold text-[#541525]">Add New Order</h3>
              </div>
              <button
                type="button"
                onClick={() => setNewOrderModalOpen(false)}
                className="p-1.5 rounded-xl bg-[#FAF7F5] text-[#7A6E71] hover:bg-[#EFE5DE] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateNewOrder} className="space-y-3">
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
                    placeholder="e.g. ORD-T01-0745"
                    value={newOrderFormData.orderId || ''}
                    className="w-full py-2 px-3 rounded-xl border border-[#EFE5DE] text-xs font-mono font-bold text-[#541525] bg-[#FAF7F5] cursor-default focus:outline-none select-all"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold uppercase text-[#7A6E71] block mb-1">Table No.</label>
                  <select
                    value={newOrderFormData.tableNo}
                    onChange={(e) => {
                      const newTable = e.target.value;
                      const newOrderId = generateOrderIdFromDetails(newTable, newOrderFormData.orderTime, myOrdersList);
                      setNewOrderFormData(prev => ({
                        ...prev,
                        tableNo: newTable,
                        orderId: newOrderId
                      }));
                    }}
                    className="w-full py-2 px-3 rounded-xl border border-[#EFE5DE] text-xs font-bold text-[#2D2528] focus:ring-2 focus:ring-[#541525]"
                  >
                    {['T01', 'T02', 'T03', 'T04', 'T05', 'T06', 'T07', 'T08', 'T09'].map(tbl => (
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
                    value={newOrderFormData.orderType}
                    onChange={(e) => setNewOrderFormData({ ...newOrderFormData, orderType: e.target.value })}
                    className="w-full py-2 px-3 rounded-xl border border-[#EFE5DE] text-xs font-semibold focus:ring-2 focus:ring-[#541525]"
                  >
                    <option value="Waiter Added">Waiter Added</option>
                    <option value="Customer Online">Customer Online</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold uppercase text-[#7A6E71] block mb-1">Customer Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Sophia Montgomery"
                    value={newOrderFormData.customerName}
                    onChange={(e) => setNewOrderFormData({ ...newOrderFormData, customerName: e.target.value })}
                    className="w-full py-2 px-3 rounded-xl border border-[#EFE5DE] text-xs focus:ring-2 focus:ring-[#541525]"
                  />
                </div>
              </div>

              {/* Row 3: Ordered Items */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold uppercase text-[#7A6E71]">Ordered Items (Comma-separated)</label>
                  {newOrderFormData.items.trim() && (
                    <span className="text-[10px] font-semibold text-[#8B1E3F] bg-[#FAF5F0] px-2 py-0.5 rounded-full border border-[#EFE5DE]">
                      {newOrderFormData.items.split(',').filter(s => s.trim().length > 0).length} {newOrderFormData.items.split(',').filter(s => s.trim().length > 0).length === 1 ? 'Item' : 'Items'}
                    </span>
                  )}
                </div>
                <input
                  type="text"
                  required
                  placeholder="e.g. Pizza, Burger, Cold Drink"
                  value={newOrderFormData.items}
                  onChange={(e) => setNewOrderFormData({ ...newOrderFormData, items: e.target.value })}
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
                    placeholder="e.g. 07:45 PM"
                    value={newOrderFormData.orderTime}
                    onChange={(e) => {
                      const newTime = e.target.value;
                      const newOrderId = generateOrderIdFromDetails(newOrderFormData.tableNo, newTime, myOrdersList);
                      setNewOrderFormData(prev => ({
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
                    value={newOrderFormData.status}
                    onChange={(e) => setNewOrderFormData({ ...newOrderFormData, status: e.target.value })}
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
                    value={newOrderFormData.priority || 'Normal'}
                    onChange={(e) => setNewOrderFormData({ ...newOrderFormData, priority: e.target.value })}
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
                    value={newOrderFormData.station || 'Main Kitchen'}
                    onChange={(e) => setNewOrderFormData({ ...newOrderFormData, station: e.target.value })}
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
                  value={newOrderFormData.totalAmount}
                  onChange={(e) => setNewOrderFormData({ ...newOrderFormData, totalAmount: e.target.value })}
                  className="w-full py-2 px-3 rounded-xl border border-[#EFE5DE] text-xs font-bold text-[#2D2528] focus:ring-2 focus:ring-[#541525]"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2.5 border-t border-[#F4EDE8]">
                <button
                  type="button"
                  onClick={() => setNewOrderModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[#EFE5DE] text-xs font-semibold text-[#7A6E71] hover:bg-[#FAF6F2] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-[#541525] hover:bg-[#3D0F1B] text-white rounded-xl text-xs font-bold shadow-md flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>Create & Add Order</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD NEW BILL MODAL */}
      {newBillModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 border border-[#EFE5DE] shadow-2xl space-y-5">
            <div className="flex justify-between items-center border-b border-[#F4EDE8] pb-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#7A6E71]">New Bill Generation</span>
                <h3 className="font-serif text-2xl font-bold text-[#541525]">Add New Bill</h3>
              </div>
              <button
                type="button"
                onClick={() => setNewBillModalOpen(false)}
                className="p-1.5 rounded-xl bg-[#FAF7F5] text-[#7A6E71] hover:bg-[#EFE5DE] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateNewBill} className="space-y-4">
              <div>
                <label className="text-xs font-bold uppercase text-[#7A6E71] block mb-1">Target Table</label>
                <select
                  value={newBillData.tableNo}
                  onChange={(e) => setNewBillData({ ...newBillData, tableNo: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-[#EFE5DE] text-xs font-bold text-[#2D2528] focus:ring-2 focus:ring-[#541525]"
                >
                  {['T01', 'T02', 'T03', 'T04', 'T05', 'T06', 'T07', 'T08'].map(tbl => (
                    <option key={tbl} value={tbl}>Table {tbl}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold uppercase text-[#7A6E71] block mb-1">Customer / Guest Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. John Doe"
                  value={newBillData.customerName}
                  onChange={(e) => setNewBillData({ ...newBillData, customerName: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-[#EFE5DE] text-xs focus:ring-2 focus:ring-[#541525]"
                />
              </div>

              <div>
                <label className="text-xs font-bold uppercase text-[#7A6E71] block mb-1">Total Bill Amount (₹)</label>
                <input
                  type="number"
                  required
                  placeholder="e.g. 750"
                  value={newBillData.amount}
                  onChange={(e) => setNewBillData({ ...newBillData, amount: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-[#EFE5DE] text-xs font-bold text-[#2D2528] focus:ring-2 focus:ring-[#541525]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold uppercase text-[#7A6E71] block mb-1">Payment Status</label>
                  <select
                    value={newBillData.paymentStatus}
                    onChange={(e) => setNewBillData({ ...newBillData, paymentStatus: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-[#EFE5DE] text-xs font-semibold focus:ring-2 focus:ring-[#541525]"
                  >
                    <option value="Paid">Paid</option>
                    <option value="Pending">Pending</option>
                    <option value="Open">Open</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold uppercase text-[#7A6E71] block mb-1">Payment Method</label>
                  <select
                    value={newBillData.paymentMethod}
                    onChange={(e) => setNewBillData({ ...newBillData, paymentMethod: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-[#EFE5DE] text-xs font-semibold focus:ring-2 focus:ring-[#541525]"
                  >
                    <option value="UPI / QR">UPI / QR</option>
                    <option value="Credit Card">Credit Card</option>
                    <option value="Cash">Cash</option>
                    <option value="Customer Online">Customer Online</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-[#541525] hover:bg-[#43101D] text-white rounded-xl text-xs font-bold shadow-md flex items-center justify-center gap-2 cursor-pointer transition-colors mt-2"
              >
                <Plus className="w-4 h-4" /> Generate & Record Bill
              </button>
            </form>
          </div>
        </div>
      )}

      {/* PHOTO MANAGEMENT MODAL (Upload / Change / Delete Avatar) */}
      <input 
        type="file" 
        ref={fileInputRef} 
        accept="image/*" 
        onChange={handlePhotoUpload} 
        className="hidden" 
      />

      {photoModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 border border-[#F0E6DE] shadow-2xl space-y-5 animate-fade-in">
            {/* Header */}
            <div className="flex justify-between items-center border-b border-[#F4EDE8] pb-3">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#7A6E71]">Profile Picture</span>
                <h3 className="font-serif text-2xl font-bold text-[#541525]">
                  Manage Photo
                </h3>
              </div>
              <button
                onClick={() => {
                  setPhotoModalOpen(false);
                  setPhotoSuccessMsg('');
                }}
                className="p-2 rounded-xl bg-[#FAF6F2] text-[#7A6E71] hover:bg-[#F0E6DE] cursor-pointer transition-colors"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Avatar Preview */}
            <div className="flex flex-col items-center justify-center py-2 text-center">
              <div className="relative group">
                <img
                  src={profileData.avatar}
                  alt={profileData.name}
                  onError={(e) => { e.target.src = FALLBACK_AVATAR; }}
                  className="w-28 h-28 sm:w-32 sm:h-32 rounded-full object-cover border-4 border-[#FAF5F0] shadow-md transition-transform group-hover:scale-102"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute inset-0 rounded-full bg-black/40 text-white flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                  title="Click to choose a file"
                >
                  <Camera className="w-6 h-6 mb-1" />
                  <span className="text-[11px] font-semibold">Change Photo</span>
                </button>
              </div>

              <h4 className="mt-3 text-base font-bold text-[#1F191B]">
                {profileData.name}
              </h4>
              <p className="text-xs text-[#7A6E71]">
                {profileData.role} • {profileData.department}
              </p>

              {photoSuccessMsg && (
                <div className="mt-2.5 text-xs font-semibold text-emerald-800 bg-emerald-50 px-3.5 py-1 rounded-full border border-emerald-200 flex items-center gap-1.5 shadow-2xs">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>{photoSuccessMsg}</span>
                </div>
              )}
            </div>

            {/* Actions: Upload New & Delete/Remove */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-2.5 px-4 bg-[#541525] hover:bg-[#3D0F1B] text-white rounded-xl text-xs font-bold shadow-xs flex items-center justify-center gap-2 cursor-pointer transition-colors active:scale-98"
              >
                <Upload className="w-4 h-4" />
                <span>Upload New</span>
              </button>

              <button
                type="button"
                onClick={handleDeletePhoto}
                className="w-full py-2.5 px-4 bg-white hover:bg-red-50 text-red-600 border border-red-200 rounded-xl text-xs font-bold shadow-xs flex items-center justify-center gap-2 cursor-pointer transition-colors active:scale-98"
              >
                <Trash2 className="w-4 h-4" />
                <span>Remove Photo</span>
              </button>
            </div>

            {/* Quick Preset Avatars */}
            <div className="pt-3 border-t border-[#F4EDE8] space-y-2.5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-[#7A6E71] uppercase tracking-wider">
                  Or Pick a Preset Avatar:
                </p>
                <span className="text-[10px] text-[#A89A95]">Click to apply</span>
              </div>
              <div className="grid grid-cols-6 gap-2 pt-1">
                {PRESET_AVATARS.map((av) => (
                  <button
                    key={av.id}
                    type="button"
                    onClick={() => updateProfileAvatar(av.url)}
                    title={av.label}
                    className={`p-1 rounded-full border-2 transition-all cursor-pointer hover:scale-105 active:scale-95 ${
                      profileData.avatar === av.url
                        ? 'border-[#541525] shadow-md ring-2 ring-[#541525]/20 bg-[#FAF5F0]'
                        : 'border-transparent hover:border-[#D1C2BA]'
                    }`}
                  >
                    <img
                      src={av.url}
                      alt={av.label}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Footer Done */}
            <div className="pt-3 border-t border-[#F4EDE8] flex items-center justify-between">
              <span className="text-[11px] text-[#A89A95]">
                PNG, JPG or WEBP up to 5MB
              </span>
              <button
                type="button"
                onClick={() => {
                  setPhotoModalOpen(false);
                  setPhotoSuccessMsg('');
                }}
                className="px-5 py-2 bg-[#541525] hover:bg-[#3D0F1B] text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EDIT PROFILE MODAL */}
      {editProfileModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 border border-[#F0E6DE] shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-[#F4EDE8] pb-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#7A6E71]">Profile Settings</span>
                <h3 className="font-serif text-2xl font-bold text-[#541525]">
                  Edit Profile
                </h3>
              </div>
              <button
                onClick={() => setEditProfileModalOpen(false)}
                className="p-2 rounded-xl bg-[#FAF6F2] text-[#7A6E71] hover:bg-[#F0E6DE] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div>
                <label className="text-xs font-bold uppercase text-[#7A6E71] block mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={editProfileForm.name}
                  onChange={(e) => setEditProfileForm({ ...editProfileForm, name: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-[#EFE5DE] text-xs font-semibold focus:ring-2 focus:ring-[#541525]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold uppercase text-[#7A6E71] block mb-1">Phone Number</label>
                  <input
                    type="text"
                    required
                    value={editProfileForm.phone}
                    onChange={(e) => setEditProfileForm({ ...editProfileForm, phone: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-[#EFE5DE] text-xs font-semibold focus:ring-2 focus:ring-[#541525]"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase text-[#7A6E71] block mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    value={editProfileForm.email}
                    onChange={(e) => setEditProfileForm({ ...editProfileForm, email: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-[#EFE5DE] text-xs font-semibold focus:ring-2 focus:ring-[#541525]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold uppercase text-[#7A6E71] block mb-1">Location / City</label>
                  <input
                    type="text"
                    required
                    value={editProfileForm.location}
                    onChange={(e) => setEditProfileForm({ ...editProfileForm, location: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-[#EFE5DE] text-xs font-semibold focus:ring-2 focus:ring-[#541525]"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase text-[#7A6E71] block mb-1">Gender</label>
                  <select
                    value={editProfileForm.gender}
                    onChange={(e) => setEditProfileForm({ ...editProfileForm, gender: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-[#EFE5DE] text-xs font-semibold focus:ring-2 focus:ring-[#541525]"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold uppercase text-[#7A6E71] block mb-1">Date of Birth</label>
                  <input
                    type="text"
                    placeholder="e.g. 15 Apr 1998"
                    value={editProfileForm.dob}
                    onChange={(e) => setEditProfileForm({ ...editProfileForm, dob: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-[#EFE5DE] text-xs font-semibold focus:ring-2 focus:ring-[#541525]"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase text-[#7A6E71] block mb-1">Avatar Image URL</label>
                  <input
                    type="text"
                    value={editProfileForm.avatar}
                    onChange={(e) => setEditProfileForm({ ...editProfileForm, avatar: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-[#EFE5DE] text-xs font-semibold focus:ring-2 focus:ring-[#541525]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#F4EDE8]">
                <button
                  type="button"
                  onClick={() => setEditProfileModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-[#EFE5DE] text-xs font-semibold text-[#7A6E71] hover:bg-[#FAF6F2] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[#541525] hover:bg-[#3D0F1B] text-white rounded-xl text-xs font-bold shadow-md cursor-pointer transition-colors"
                >
                  Save Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default WaiterPortal;
