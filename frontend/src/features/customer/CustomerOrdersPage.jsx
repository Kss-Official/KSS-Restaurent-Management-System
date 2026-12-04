import React, { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import CustomerNavTabs from '../../components/layout/CustomerNavTabs';
import OrderPaymentModal from '../../components/common/OrderPaymentModal';
import FoodTypeSymbol, { resolveDishIsVeg } from '../../components/common/FoodTypeSymbol';
import { useAppStore } from '../../store/store';
import {
  readVerifiedQrSession,
  readOrderStage,
  writeOrderStage,
  readPaymentReceipt,
  writePaymentReceipt,
  normalizeTableCode,
  QR_ORDER_ID_KEY
} from '../../utils/orderFlowStorage';
import {
  Calendar,
  Clock,
  Utensils,
  UtensilsCrossed,
  CreditCard,
  X,
  Info,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  AlertTriangle,
  ChefHat,
  CheckCircle2,
  Trash2,
  Users,
  MapPin,
  CalendarCheck,
  ExternalLink
} from 'lucide-react';

// Exact baseline orders and bookings matching Reference Image
const REFERENCE_ORDERS = [
  {
    id: "REF-1",
    dateTime: "Nov 22, 2026 • 09:30 AM",
    type: "dining",
    details: "Grilled Herb Chicken (Round 1)",
    qty: 1,
    amount: 46.00,
    period: "today"
  },
  {
    id: "REF-2",
    dateTime: "Nov 22, 2026 • 10:15 AM",
    type: "booking",
    details: "Table T01 • 2 People",
    qty: "-",
    amount: 0.00,
    period: "today"
  },
  {
    id: "REF-3",
    dateTime: "Nov 22, 2026 • 12:30 PM",
    type: "dining",
    details: "Dry-Aged Mocha Ribeye (Round 2)",
    qty: 2,
    amount: 96.00,
    period: "today"
  },
  {
    id: "REF-4",
    dateTime: "Nov 21, 2026 • 07:45 PM",
    type: "dining",
    details: "Classic Caesar Salad",
    qty: 1,
    amount: 18.00,
    period: "today"
  },
  {
    id: "REF-5",
    dateTime: "Nov 20, 2026 • 08:20 PM",
    type: "dining",
    details: "Grilled Herb Chicken (Round 3)",
    qty: 1,
    amount: 46.00,
    period: "today"
  },
  {
    id: "REF-6",
    dateTime: "Nov 19, 2026 • 01:15 PM",
    type: "booking",
    details: "Table T02 • 4 People",
    qty: "-",
    amount: 0.00,
    period: "previous"
  },
  {
    id: "REF-7",
    dateTime: "Nov 18, 2026 • 08:10 PM",
    type: "dining",
    details: "Margherita Pizza",
    qty: 1,
    amount: 36.00,
    period: "previous"
  },
  {
    id: "REF-8",
    dateTime: "Nov 15, 2026 • 07:30 PM",
    type: "dining",
    details: "Pasta Alfredo",
    qty: 1,
    amount: 42.00,
    period: "previous"
  },
  {
    id: "REF-9",
    dateTime: "Nov 14, 2026 • 09:00 AM",
    type: "booking",
    details: "Table T03 • 2 People",
    qty: "-",
    amount: 0.00,
    period: "previous"
  },
  {
    id: "REF-10",
    dateTime: "Nov 12, 2026 • 08:45 PM",
    type: "dining",
    details: "Chocolate Lava Cake",
    qty: 1,
    amount: 52.00,
    period: "previous"
  },
  {
    id: "REF-11",
    dateTime: "Nov 10, 2026 • 08:00 PM",
    type: "cancelled",
    details: "Table T06 • 6 People (Cancelled)",
    qty: "-",
    amount: 0.00,
    period: "previous"
  }
];

// Swipeable table row component (Swipe LHS <-> RHS triggers delete; delete icon removed per Req 1)
const SwipeableOrderRow = ({ item, onInitiateDelete, renderOrderTypeBadge }) => {
  const [startX, setStartX] = useState(0);
  const [offsetX, setOffsetX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  // Touch event handlers for mobile
  const handleTouchStart = (e) => {
    setStartX(e.touches[0].clientX);
    setIsDragging(true);
  };

  const handleTouchMove = (e) => {
    if (!isDragging) return;
    const diff = e.touches[0].clientX - startX;
    if (Math.abs(diff) < 130) {
      setOffsetX(diff);
    }
  };

  const handleTouchEnd = () => {
    if (!isDragging) return;
    setIsDragging(false);
    if (Math.abs(offsetX) > 60) {
      onInitiateDelete(item);
    }
    setOffsetX(0);
  };

  // Mouse drag handlers for desktop / trackpad
  const handleMouseDown = (e) => {
    if (e.button !== 0) return; // Only main left click
    setStartX(e.clientX);
    setIsDragging(true);
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    const diff = e.clientX - startX;
    if (Math.abs(diff) < 130) {
      setOffsetX(diff);
    }
  };

  const handleMouseUp = () => {
    if (!isDragging) return;
    setIsDragging(false);
    if (Math.abs(offsetX) > 60) {
      onInitiateDelete(item);
    }
    setOffsetX(0);
  };

  const handleMouseLeave = () => {
    if (isDragging) {
      setIsDragging(false);
      setOffsetX(0);
    }
  };

  return (
    <tr
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseLeave}
      className={`group relative transition-all duration-150 select-none ${
        item.isPending
          ? 'bg-[#FFFBEB]/70 hover:bg-[#FEF3C7]/80'
          : 'hover:bg-[#FAF5F2]'
      } ${Math.abs(offsetX) > 40 ? 'bg-[#FEECEB] border-l-4 border-r-4 border-[#DC2626]' : ''}`}
      style={{
        transform: offsetX !== 0 ? `translateX(${offsetX}px)` : 'none',
        transition: isDragging ? 'none' : 'transform 0.22s ease, background-color 0.2s ease',
      }}
    >
      {/* Date & Time */}
      <td className="py-4 px-4 text-[#2D2224] whitespace-nowrap font-medium">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-[#D84E5F] shrink-0" />
          <span>{item.dateTime}</span>
          {item.isPending && (
            <span className="text-[10px] bg-[#FABE24] text-[#4A0D1B] font-extrabold px-1.5 py-0.5 rounded-md uppercase tracking-wider animate-pulse">
              New
            </span>
          )}
        </div>
      </td>

      {/* Order Type */}
      <td className="py-4 px-4 whitespace-nowrap">
        {renderOrderTypeBadge(item.type)}
      </td>

      {/* Order Details */}
      <td className="py-4 px-4 text-[#2D2224] font-medium">
        <div className="flex items-center gap-2">
          {item.type !== 'booking' && !String(item.details || '').toLowerCase().startsWith('table ') && (
            <FoodTypeSymbol isVeg={resolveDishIsVeg(item.details, item.veg)} size="sm" />
          )}
          <span>{item.details}</span>
        </div>
      </td>

      {/* Qty */}
      <td className="py-4 px-4 text-center text-[#2D2224] font-medium">
        {item.qty}
      </td>

      {/* Amount (Delete icon removed per Req 1) */}
      <td className="py-4 px-4 text-right pr-6 font-bold text-[#2D2224]">
        ₹{Number(item.amount || 0).toFixed(2)}
      </td>
    </tr>
  );
};

// Swipeable mobile card component (Swipe left/right or tap Trash triggers delete confirmation)
const SwipeableMobileOrderCard = ({ item, onInitiateDelete, renderOrderTypeBadge }) => {
  const [startX, setStartX] = useState(0);
  const [startY, setStartY] = useState(0);
  const [offsetX, setOffsetX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isHorizontalLocked, setIsHorizontalLocked] = useState(false);

  const resetDrag = () => {
    setIsDragging(false);
    setIsHorizontalLocked(false);
    setOffsetX(0);
  };

  const finalizeDrag = () => {
    if (!isDragging) return;
    const triggered = Math.abs(offsetX) > 55;
    resetDrag();
    if (triggered) {
      onInitiateDelete(item);
    }
  };

  const handleTouchStart = (e) => {
    if (e.target.closest('button')) return;
    setStartX(e.touches[0].clientX);
    setStartY(e.touches[0].clientY);
    setIsDragging(true);
    setIsHorizontalLocked(false);
  };

  const handleTouchMove = (e) => {
    if (!isDragging) return;
    const diffX = e.touches[0].clientX - startX;
    const diffY = e.touches[0].clientY - startY;

    if (!isHorizontalLocked) {
      if (Math.abs(diffY) > 10 && Math.abs(diffY) > Math.abs(diffX)) {
        resetDrag();
        return;
      }
      if (Math.abs(diffX) > 8) {
        setIsHorizontalLocked(true);
      } else {
        return;
      }
    }

    const clamped = Math.max(-130, Math.min(130, diffX));
    setOffsetX(clamped);
  };

  const handleMouseDown = (e) => {
    if (e.button !== 0 || e.target.closest('button')) return;
    setStartX(e.clientX);
    setStartY(e.clientY);
    setIsDragging(true);
    setIsHorizontalLocked(true);
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    const diffX = e.clientX - startX;
    setOffsetX(Math.max(-130, Math.min(130, diffX)));
  };

  const isDeleteThreshold = Math.abs(offsetX) > 40;

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={finalizeDrag}
      onTouchCancel={resetDrag}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={finalizeDrag}
      onMouseLeave={() => { if (isDragging) finalizeDrag(); }}
      className={`rounded-2xl border p-3.5 space-y-2 select-none touch-pan-y ${
        isDeleteThreshold
          ? 'bg-[#FEECEB] border-[#DC2626]'
          : item.isPending
          ? 'bg-[#FFFBEB]/70 border-[#FDE68A]'
          : 'bg-[#FFFCFA] border-[#EFE6DE]'
      }`}
      style={{
        transform: offsetX !== 0 ? `translateX(${offsetX}px)` : 'none',
        transition: isDragging ? 'none' : 'transform 0.22s ease, background-color 0.2s ease',
      }}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            {item.type !== 'booking' && !String(item.details || '').toLowerCase().startsWith('table ') && (
              <FoodTypeSymbol isVeg={resolveDishIsVeg(item.details, item.veg)} size="sm" />
            )}
            <p className="font-semibold text-sm text-[#2D2224] leading-snug">
              {item.details}
            </p>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-[#796B6E] mt-1">
            <Calendar className="w-3 h-3 text-[#D84E5F] shrink-0" />
            <span className="truncate">{item.dateTime}</span>
          </div>
        </div>
        <div className="text-right shrink-0">
          <span className="font-bold text-sm text-[#5B1121]">
            ₹{Number(item.amount || 0).toFixed(2)}
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-[#F5EDE8]">
        <div className="flex items-center gap-2 flex-wrap">
          {renderOrderTypeBadge(item.type)}
          <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#FAF0EB] text-[#5B1121]">
            Qty: {item.qty}
          </span>
          {isDeleteThreshold && (
            <span className="text-[10px] font-bold text-[#DC2626] uppercase tracking-wide">
              Release to Delete
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => onInitiateDelete(item)}
          aria-label={`Remove ${item.details}`}
          className="p-1.5 rounded-full text-[#9E7C76] hover:text-[#DC2626] hover:bg-[#FEECEB] transition-colors cursor-pointer"
          title="Remove item"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

// Comprehensive menu lookup to guarantee 100% synchronization between MenuPage and CustomerOrdersPage
const MENU_PRICE_LOOKUP = {
  'truffle risotto': { name: 'Truffle Risotto', price: 420.00 },
  'slow-cooked osso buco': { name: 'Slow-Cooked Osso Buco', price: 560.00 },
  'fettuccine alfredo': { name: 'Fettuccine Alfredo', price: 380.00 },
  'spaghetti carbonara': { name: 'Spaghetti Carbonara', price: 360.00 },
  'lasagna bolognese': { name: 'Lasagna Bolognese', price: 400.00 },
  'chicken milanese': { name: 'Chicken Milanese', price: 380.00 },
  'seafood risotto': { name: 'Seafood Risotto', price: 480.00 },
  'grilled salmon': { name: 'Grilled Salmon', price: 520.00 },
  'eggplant parmigiana': { name: 'Eggplant Parmigiana', price: 340.00 },
  'margherita pizza': { name: 'Margherita Pizza', price: 320.00 },
  'truffle pizza': { name: 'Truffle Pizza', price: 480.00 },
  'prosciutto pizza': { name: 'Prosciutto Pizza', price: 420.00 },
  'quattro formaggi': { name: 'Quattro Formaggi', price: 390.00 },
  'diavola pizza': { name: 'Diavola Pizza', price: 410.00 },
  'vegetariana pizza': { name: 'Vegetariana Pizza', price: 350.00 },
  'caprese salad': { name: 'Caprese Salad', price: 240.00 },
  'mediterranean salad': { name: 'Mediterranean Salad', price: 260.00 },
  'vegetable risotto': { name: 'Vegetable Risotto', price: 380.00 },
  'garden fresh pasta': { name: 'Garden Fresh Pasta', price: 320.00 },
  'stuffed mushrooms': { name: 'Stuffed Mushrooms', price: 280.00 },
  'grilled vegetables platter': { name: 'Grilled Vegetables Platter', price: 310.00 },
  'classic tiramisu': { name: 'Classic Tiramisu', price: 260.00 },
  'panna cotta al limone': { name: 'Panna Cotta al Limone', price: 240.00 },
  'torta al cioccolato': { name: 'Torta al Cioccolato', price: 290.00 },
  'cannoli siciliani': { name: 'Cannoli Siciliani', price: 250.00 },
  'affogato al caffè': { name: 'Affogato al Caffè', price: 220.00 },
  'chianti classico riserva': { name: 'Chianti Classico Riserva', price: 650.00 },
  'barolo docg': { name: 'Barolo DOCG', price: 850.00 },
  'pinot grigio delle venezie': { name: 'Pinot Grigio delle Venezie', price: 520.00 },
  'prosecco superiore': { name: 'Prosecco Superiore', price: 480.00 },
  'aperol spritz': { name: 'Aperol Spritz', price: 380.00 },
  'negroni classico': { name: 'Negroni Classico', price: 420.00 },
  'limoncello digestivo': { name: 'Limoncello Digestivo', price: 260.00 },
  'espresso romano': { name: 'Espresso Romano', price: 140.00 }
};

export const CustomerOrdersPage = () => {
  const { currentUser } = useAuth();
  const {
    orders,
    sessions,
    bookings,
    startTableSession,
    placeOrder,
    updateOrderItems,
    deleteOrder,
    settleSessionPayment
  } = useAppStore();

  const verifiedQr = readVerifiedQrSession();
  const [orderStage, setOrderStage] = useState(() => readOrderStage(verifiedQr));
  const [paymentReceipt, setPaymentReceipt] = useState(() => readPaymentReceipt(verifiedQr));
  const [paymentModalGroup, setPaymentModalGroup] = useState(null);

  // Header filter toggle: 'today' | 'previous'
  const [periodFilter, setPeriodFilter] = useState('today');

  // Category tab filter: 'all' | 'dining' | 'booking' | 'cancelled'
  const [activeTab, setActiveTab] = useState('all');

  // Requirement 3: Compact professional English warning card
  const [dishToDelete, setDishToDelete] = useState(null);
  const [deletedItemIds, setDeletedItemIds] = useState(new Set());
  const [deleteSuccessToast, setDeleteSuccessToast] = useState('');

  // Collapsed state map for individual request cards
  const [collapsedCardIds, setCollapsedCardIds] = useState(new Set());

  const toggleCard = (cardId) => {
    setCollapsedCardIds(prev => {
      const next = new Set(prev);
      if (next.has(cardId)) {
        next.delete(cardId);
      } else {
        next.add(cardId);
      }
      return next;
    });
  };

  // Pending dishes and direct orders
  const [pendingDishes, setPendingDishes] = useState(() => {
    try {
      const stored = localStorage.getItem('lunar_pending_dishes');
      return stored ? JSON.parse(stored) : [];
    } catch (e) {
      return [];
    }
  });
  const [kitchenOrderSuccess, setKitchenOrderSuccess] = useState(false);

  // Synchronize pendingDishes with localStorage on mount & when storage updates
  useEffect(() => {
    const syncPending = () => {
      try {
        const stored = localStorage.getItem('lunar_pending_dishes');
        setPendingDishes(stored ? JSON.parse(stored) : []);
      } catch (e) {
        setPendingDishes([]);
      }
    };

    syncPending();
    window.addEventListener('storage', syncPending);
    return () => window.removeEventListener('storage', syncPending);
  }, []);

  const activeTable = sessionStorage.getItem('lunar_active_table');

  // Active session
  const userSession = sessions.find(s =>
    s.status === 'Active' && (
      (currentUser?.name && s.guestName?.toLowerCase() === currentUser.name.toLowerCase()) ||
      (activeTable && (s.tableNumber === activeTable || s.tableId === activeTable || String(s.tableNumber) === activeTable.replace(/^T0?/, '')))
    )
  ) || sessions.find(s => s.status === 'Active') || sessions[0];

  // Filter store orders for current customer
  const customerOrders = useMemo(() => {
    return orders.filter(o => {
      if (o.placedBy && currentUser?.name && o.placedBy.toLowerCase().includes(currentUser.name.toLowerCase())) {
        return true;
      }
      if (userSession && o.sessionId === userSession.sessionId) {
        return true;
      }
      if (activeTable && (o.tableNumber === activeTable || String(o.tableNumber) === activeTable.replace(/^T0?/, ''))) {
        return true;
      }
      return o.placedBy?.toLowerCase().includes('customer') || o.placedBy?.toLowerCase().includes('waiter');
    });
  }, [orders, currentUser, userSession, activeTable]);

  // Group all orders and bookings by Request/Session (Separate Card per Request)
  const requestGroups = useMemo(() => {
    // 1. Identify active table and active booking
    const cleanActiveTable = String(activeTable || 'T08').replace(/^Table\s*/i, '').trim();

    // Find active booking in store or fallback to confirmed booking matching Image 2
    const currentActiveBooking = bookings?.find(b =>
      b.status !== 'Cancelled' && (
        (b.tableNo && b.tableNo.replace(/^Table\s*/i, '').trim() === cleanActiveTable) ||
        (b.id === 'BK-22481')
      )
    ) || bookings?.find(b => b.status === 'Confirmed' && b.tableNo) || {
      id: "BK-22481",
      tableNo: cleanActiveTable,
      date: "Nov 24, 2026",
      time: "07:30 PM",
      guests: "4 People",
      diningArea: "East Archway Salon",
      status: "Confirmed"
    };

    const currentBookingTable = String(currentActiveBooking.tableNo || cleanActiveTable).replace(/^Table\s*/i, '').trim();

    // 2. Active Request items (for Today) - Grouped and deduplicated by dish name
    const activeDishesMap = new Map();

    // Map dishes selected in MenuPage for this active session
    pendingDishes.forEach((p, idx) => {
      const pTable = p.tableNo ? String(p.tableNo).replace(/^Table\s*/i, '').trim() : cleanActiveTable;
      if (!p.tableNo || pTable === cleanActiveTable || pTable === currentBookingTable) {
        const dishKey = (p.name || '').toLowerCase().trim();
        if (!dishKey) return;
        const qty = Number(p.qty) || 1;
        const price = Number(p.price) || 0;

        if (activeDishesMap.has(dishKey)) {
          const existing = activeDishesMap.get(dishKey);
          existing.qty = Math.max(existing.qty, qty);
          existing.amount = Number((existing.price * existing.qty).toFixed(2));
        } else {
          activeDishesMap.set(dishKey, {
            id: p.id || `pending-${idx}`,
            dateTime: p.time || 'Nov 22, 2026 • Just now',
            type: 'dining',
            details: p.name,
            qty: qty,
            price: price,
            veg: resolveDishIsVeg(p.name, p.veg),
            amount: Number((price * qty).toFixed(2)),
            period: 'today',
            isNew: true,
            originalPending: p
          });
        }
      }
    });

    // Also link any store live orders placed for this table without duplicating rows
    customerOrders.forEach(order => {
      const orderTable = String(order.tableNumber || '').replace(/^Table\s*/i, '').trim();
      if (orderTable === currentBookingTable || orderTable === cleanActiveTable) {
        const isCancelled = order.status === 'Cancelled' || order.status === 'Rejected';
        const orderDateStr = order.time?.includes('2026') ? order.time : `Nov 22, 2026 • ${order.time || 'Just now'}`;
        (order.items || []).forEach((item, idx) => {
          const dishKey = (item.name || '').toLowerCase().trim();
          if (!dishKey) return;
          const qty = Number(item.qty) || 1;
          const price = Number(item.price) || 0;

          if (activeDishesMap.has(dishKey)) {
            const existing = activeDishesMap.get(dishKey);
            if (!existing.rawOrderId) {
              existing.rawOrderId = order.id;
              existing.originalOrder = order;
            }
            if (typeof existing.veg !== 'boolean') {
              existing.veg = resolveDishIsVeg(item.name, item.veg);
            }
          } else {
            activeDishesMap.set(dishKey, {
              id: `${order.id}-${idx}`,
              rawOrderId: order.id,
              dateTime: orderDateStr,
              type: isCancelled ? 'cancelled' : 'dining',
              details: item.name,
              qty: qty,
              price: price,
              veg: resolveDishIsVeg(item.name, item.veg),
              amount: Number((price * qty).toFixed(2)),
              period: 'today',
              originalOrder: order,
              isNew: true
            });
          }
        });
      }
    });

    // 3. Ensure every dish selected in MenuPage (from lunar_ordered_dishes_${cleanActiveTable}) is included!
    try {
      const activeTableKey = `lunar_ordered_dishes_${cleanActiveTable}`;
      const selectedStored = localStorage.getItem(activeTableKey);
      if (selectedStored) {
        const selectedNames = JSON.parse(selectedStored);
        if (Array.isArray(selectedNames)) {
          selectedNames.forEach(rawName => {
            const dishKey = String(rawName).toLowerCase().trim();
            if (dishKey && !activeDishesMap.has(dishKey)) {
              const menuDish = MENU_PRICE_LOOKUP[dishKey] || {
                name: dishKey.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '),
                price: 380.00
              };
              activeDishesMap.set(dishKey, {
                id: `ordered-${dishKey}`,
                dateTime: 'Nov 22, 2026 • Just now',
                type: 'dining',
                details: menuDish.name,
                qty: 1,
                price: menuDish.price,
                veg: resolveDishIsVeg(menuDish.name),
                amount: menuDish.price,
                period: 'today',
                isNew: true
              });
            }
          });
        }
      }
    } catch (e) {
      console.warn('Error reading ordered dishes:', e);
    }

    const activeItems = Array.from(activeDishesMap.values());

    const activeGroup = {
      id: `active-${currentActiveBooking.id}`,
      tableNumber: currentBookingTable,
      bookingId: currentActiveBooking.id,
      title: "Orders & Dining Ledger",
      area: currentActiveBooking.diningArea || "East Archway Salon",
      guests: currentActiveBooking.guests || "4 People",
      date: currentActiveBooking.date || "Nov 24, 2026",
      time: currentActiveBooking.time || "07:30 PM",
      status: "Active Request",
      period: "today",
      items: activeItems.filter(i => !deletedItemIds.has(i.id)),
      bookingDetails: currentActiveBooking
    };

    // 3. Previous Request Groups (Past bookings & orders)
    // Group 1: Table T02 Session (Nov 18 - Nov 21)
    const prevT02Items = [
      {
        id: "REF-4",
        dateTime: "Nov 21, 2026 • 07:45 PM",
        type: "dining",
        details: "Classic Caesar Salad",
        qty: 1,
        amount: 18.00,
        period: "previous"
      },
      {
        id: "REF-5",
        dateTime: "Nov 20, 2026 • 08:20 PM",
        type: "dining",
        details: "Grilled Herb Chicken (Round 3)",
        qty: 1,
        amount: 46.00,
        period: "previous"
      },
      {
        id: "REF-7",
        dateTime: "Nov 18, 2026 • 08:10 PM",
        type: "dining",
        details: "Margherita Pizza",
        qty: 1,
        amount: 36.00,
        period: "previous"
      }
    ].filter(i => !deletedItemIds.has(i.id));

    const prevT02Group = {
      id: "prev-T02-BK09876",
      tableNumber: "T02",
      bookingId: "BK-09876",
      title: "Orders & Dining Ledger",
      area: "Garden Courtyard",
      guests: "4 People",
      date: "Nov 21, 2026",
      time: "07:45 PM",
      status: "Completed",
      period: "previous",
      items: prevT02Items
    };

    // Group 2: Table T01 Session (Nov 22 Morning visit)
    const prevT01Items = [
      {
        id: "REF-1",
        dateTime: "Nov 22, 2026 • 09:30 AM",
        type: "dining",
        details: "Grilled Herb Chicken (Round 1)",
        qty: 1,
        amount: 46.00,
        period: "previous"
      },
      {
        id: "REF-3",
        dateTime: "Nov 22, 2026 • 12:30 PM",
        type: "dining",
        details: "Dry-Aged Mocha Ribeye (Round 2)",
        qty: 2,
        amount: 96.00,
        period: "previous"
      }
    ].filter(i => !deletedItemIds.has(i.id));

    const prevT01Group = {
      id: "prev-T01-BK95586",
      tableNumber: "T01",
      bookingId: "BK-95586",
      title: "Orders & Dining Ledger",
      area: "Main Dining",
      guests: "2 People",
      date: "Nov 22, 2026",
      time: "09:30 AM",
      status: "Completed",
      period: "previous",
      items: prevT01Items
    };

    // Group 3: Table T03 Session (Nov 12 - Nov 15)
    const prevT03Items = [
      {
        id: "REF-8",
        dateTime: "Nov 15, 2026 • 07:30 PM",
        type: "dining",
        details: "Pasta Alfredo",
        qty: 1,
        amount: 42.00,
        period: "previous"
      },
      {
        id: "REF-10",
        dateTime: "Nov 12, 2026 • 08:45 PM",
        type: "dining",
        details: "Chocolate Lava Cake",
        qty: 1,
        amount: 52.00,
        period: "previous"
      }
    ].filter(i => !deletedItemIds.has(i.id));

    const prevT03Group = {
      id: "prev-T03-BK17027",
      tableNumber: "T03",
      bookingId: "BK-17027",
      title: "Orders & Dining Ledger",
      area: "Main Dining",
      guests: "2 People",
      date: "Nov 15, 2026",
      time: "07:30 PM",
      status: "Completed",
      period: "previous",
      items: prevT03Items
    };

    // Group 4: Table T06 Cancelled Reservation (Nov 10)
    const prevT06Items = [
      {
        id: "REF-11",
        dateTime: "Nov 10, 2026 • 08:00 PM",
        type: "cancelled",
        details: "Table T06 • 6 People (Outdoor Terrace - Cancelled)",
        qty: "-",
        amount: 0.00,
        period: "previous"
      }
    ].filter(i => !deletedItemIds.has(i.id));

    const prevT06Group = {
      id: "prev-T06-BK10234",
      tableNumber: "T06",
      bookingId: "BK-10234",
      title: "Table Reservation Request",
      area: "Outdoor Terrace",
      guests: "6 People",
      date: "Nov 10, 2026",
      time: "08:00 PM",
      status: "Cancelled",
      period: "previous",
      items: prevT06Items
    };

    // Include any dynamic user bookings created in BookTablePage
    const dynamicPreviousGroups = (bookings || [])
      .filter(b => b.id !== currentActiveBooking.id && !['BK-09876', 'BK-95586', 'BK-17027', 'BK-10234', 'BK-22481'].includes(b.id))
      .map(b => {
        const bTable = String(b.tableNo || b.table || 'T05').replace(/^Table\s*/i, '').trim();
        const matchingOrders = (orders || []).filter(o =>
          (o.tableNumber && String(o.tableNumber).replace(/^Table\s*/i, '').trim() === bTable) ||
          (o.sessionId && o.sessionId === b.sessionId)
        );

        const bItems = [];
        matchingOrders.forEach(o => {
          (o.items || []).forEach((it, idx) => {
            bItems.push({
              id: `${o.id}-${idx}`,
              dateTime: o.time || `${b.date} • ${b.time}`,
              type: o.status === 'Cancelled' ? 'cancelled' : 'dining',
              details: it.name,
              qty: it.qty || 1,
              amount: Number(((it.price || 0) * (it.qty || 1)).toFixed(2)),
              period: 'previous'
            });
          });
        });

        return {
          id: `prev-${b.id}`,
          tableNumber: bTable,
          bookingId: b.id,
          title: "Orders & Dining Ledger",
          area: b.diningArea || b.diningPreference || "Main Dining",
          guests: b.guests || "2 People",
          date: b.date || "Recent Visit",
          time: b.time || "07:30 PM",
          status: b.status === 'Cancelled' ? 'Cancelled' : 'Completed',
          period: "previous",
          items: bItems.filter(i => !deletedItemIds.has(i.id)),
          bookingDetails: b
        };
      });

    return {
      today: [activeGroup],
      previous: [prevT02Group, prevT01Group, prevT03Group, ...dynamicPreviousGroups, prevT06Group]
    };
  }, [activeTable, bookings, currentUser, pendingDishes, customerOrders, orders, deletedItemIds]);

  // Current period groups: either 'today' or 'previous'
  const currentPeriodGroups = useMemo(() => {
    return periodFilter === 'today' ? requestGroups.today : requestGroups.previous;
  }, [requestGroups, periodFilter]);

  // All items across current period groups for tab counts
  const currentPeriodItems = useMemo(() => {
    return currentPeriodGroups.flatMap(g => g.items);
  }, [currentPeriodGroups]);

  // Accurate Tab counts based on current period view
  const tabCounts = useMemo(() => {
    const diningCount = currentPeriodItems.filter(i => i.type === 'dining').length;
    const cancelledCount = currentPeriodGroups.filter(g => g.status === 'Cancelled' || g.items.some(i => i.type === 'cancelled')).length;
    const bookingCount = currentPeriodGroups.filter(g => !!g.bookingId).length;
    return {
      all: diningCount,
      dining: diningCount,
      booking: bookingCount,
      cancelled: cancelledCount
    };
  }, [currentPeriodItems, currentPeriodGroups]);

  // Helper to filter items within a group based on activeTab
  const filterGroupItems = (items) => {
    return items.filter(item => {
      if (activeTab === 'dining') return item.type === 'dining';
      if (activeTab === 'cancelled') return item.type === 'cancelled';
      if (activeTab === 'all') return item.type === 'dining';
      return true;
    });
  };

  // Groups that have items matching activeTab OR if activeTab === 'booking', groups that have a booking
  const visibleGroups = useMemo(() => {
    return currentPeriodGroups.filter(g => {
      if (activeTab === 'booking') return !!g.bookingId;
      if (activeTab === 'cancelled') {
        return g.status === 'Cancelled' || g.items.some(i => i.type === 'cancelled');
      }
      return filterGroupItems(g.items).length > 0;
    });
  }, [currentPeriodGroups, activeTab]);

  // Delete confirmation action (English only)
  const handleDeleteConfirm = () => {
    if (!dishToDelete) return;

    // 1. If it's a pending dish
    if (dishToDelete.isPending || dishToDelete.originalPending) {
      const updated = pendingDishes.filter(p => p.id !== dishToDelete.id && p.id !== dishToDelete.originalPending?.id);
      setPendingDishes(updated);
      localStorage.setItem('lunar_pending_dishes', JSON.stringify(updated));
    }

    // 2. If it has a store order ID, remove only this dish (or delete order if empty)
    if (dishToDelete.rawOrderId) {
      const targetOrd = orders?.find(o => o.id === dishToDelete.rawOrderId);
      const targetName = (dishToDelete.details || '').toLowerCase();
      if (targetOrd && Array.isArray(targetOrd.items) && targetOrd.items.length > 1 && updateOrderItems) {
        const remaining = targetOrd.items.filter(it => (it.name || '').toLowerCase() !== targetName);
        if (remaining.length > 0) {
          updateOrderItems(targetOrd.id, remaining);
        } else if (deleteOrder) {
          deleteOrder(targetOrd.id);
        }
      } else if (deleteOrder) {
        deleteOrder(dishToDelete.rawOrderId);
      }
    }

    // Keep MenuPage QR selection synced if a dish is explicitly removed from My Orders
    try {
      const qrRaw = sessionStorage.getItem('lunar_qr_selected_dishes');
      if (qrRaw) {
        const parsed = JSON.parse(qrRaw);
        if (parsed && Array.isArray(parsed.items)) {
          parsed.items = parsed.items.filter(
            it => (it.name || '').toLowerCase() !== (dishToDelete.details || '').toLowerCase()
          );
          sessionStorage.setItem('lunar_qr_selected_dishes', JSON.stringify(parsed));
        }
      }
    } catch (e) {}

    // Also remove from table ordered dishes if present
    try {
      const cleanTable = String(activeTable || 'T08').replace(/^Table\s*/i, '').trim();
      const activeTableKey = `lunar_ordered_dishes_${cleanTable}`;
      const stored = localStorage.getItem(activeTableKey);
      if (stored) {
        const selectedNames = JSON.parse(stored);
        const filtered = selectedNames.filter(n => n.toLowerCase() !== (dishToDelete.details || '').toLowerCase());
        localStorage.setItem(activeTableKey, JSON.stringify(filtered));
      }
    } catch (e) {}

    // 3. Add to deleted IDs set to instantly hide from UI
    setDeletedItemIds(prev => new Set([...prev, dishToDelete.id]));

    const deletedName = dishToDelete.details || 'Dish';
    setDishToDelete(null);
    setDeleteSuccessToast(`"${deletedName}" removed from your order.`);
    setTimeout(() => setDeleteSuccessToast(''), 3500);
  };

  const getGroupScope = (group) =>
    verifiedQr || {
      userId: currentUser?.id || null,
      bookingId: group?.bookingId || null,
      tableNo: normalizeTableCode(group?.tableNumber) || null
    };

  const handleOrdersPlace = (group) => {
    const scope = getGroupScope(group);
    const cleanTable = normalizeTableCode(group?.tableNumber) || normalizeTableCode(activeTable) || 'T08';
    const groupItems = filterGroupItems(group?.items || []);

    if (cleanTable && groupItems.length > 0 && placeOrder) {
      const activeSession =
        sessions?.find(
          (s) =>
            s.status === 'Active' &&
            (normalizeTableCode(s.tableNumber) === cleanTable ||
              normalizeTableCode(s.tableId) === cleanTable)
        ) || null;

      const sessionId = activeSession
        ? activeSession.sessionId
        : startTableSession?.({
            tableNumber: cleanTable,
            guestName: currentUser?.name || group?.bookingDetails?.customerName || 'Guest',
            guestPhone: currentUser?.phone || group?.bookingDetails?.contactNumber || '',
            partySize: parseInt(group?.guests || group?.bookingDetails?.guests, 10) || 2,
            reservationId: group?.bookingId || null,
            advancePaid: Number(group?.bookingDetails?.paidAmount || group?.bookingDetails?.bookingDepositAmount || 0)
          });

      const orderItems = groupItems.map((it, idx) => {
        const qty = Number(it.qty) || 1;
        const unitPrice = Number(it.price) || (qty > 0 ? Number(it.amount) / qty : 0) || 0;
        return {
          id: `dish-${(it.details || 'item').toLowerCase().replace(/[^a-z0-9]/g, '-')}-${idx}`,
          name: it.details,
          price: unitPrice,
          qty,
          veg: resolveDishIsVeg(it.details, it.veg),
          notes: `Customer QR Order for Table ${cleanTable}`
        };
      });

      const existingOrderId = sessionStorage.getItem(QR_ORDER_ID_KEY);
      const existingOrder = existingOrderId ? orders?.find((o) => o.id === existingOrderId) : null;

      if (existingOrder && updateOrderItems) {
        updateOrderItems(existingOrder.id, orderItems);
      } else if (sessionId) {
        const newOrderId = placeOrder({
          sessionId,
          tableNumber: cleanTable,
          items: orderItems,
          placedBy: currentUser?.name ? `Customer (${currentUser.name})` : 'Customer',
          waiter: activeSession?.waiter || 'Julian Vance'
        });
        try {
          if (newOrderId) sessionStorage.setItem(QR_ORDER_ID_KEY, newOrderId);
        } catch (e) {}
      }
    }

    setOrderStage('placed');
    writeOrderStage(scope, 'placed');
  };

  const handleOrdersComplete = (group) => {
    const scope = getGroupScope(group);
    setOrderStage('completed');
    writeOrderStage(scope, 'completed');
  };

  const handleOrdersProceedToPayment = (group, groupItems, groupTotal) => {
    setPaymentModalGroup({
      group,
      items: groupItems,
      total: groupTotal
    });
  };

  const handleOrdersPaymentSuccess = (receipt) => {
    if (userSession?.sessionId && settleSessionPayment) {
      settleSessionPayment(userSession.sessionId, receipt.paymentMethod, 0);
    }
    const scope = getGroupScope(paymentModalGroup?.group);
    setPaymentReceipt(receipt);
    setOrderStage('paid');
    writePaymentReceipt(scope, receipt);
    writeOrderStage(scope, 'paid');
  };

  // Render Badge helper
  const renderOrderTypeBadge = (type) => {
    if (type === 'pending') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A] animate-pulse">
          <ChefHat className="w-3.5 h-3.5 text-[#D97706]" />
          <span>Pending Confirm</span>
        </span>
      );
    }
    if (type === 'dining') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#FEECEC] text-[#D84E5F] border border-[#FCD6D6]/60">
          <Utensils className="w-3.5 h-3.5 text-[#D84E5F]" />
          <span>Dining Order</span>
        </span>
      );
    }
    if (type === 'booking') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#F3EFFD] text-[#7E57C2] border border-[#E3D9F8]/60">
          <svg className="w-3.5 h-3.5 text-[#7E57C2]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 8h18" /><path d="M5 8v10" /><path d="M19 8v10" />
          </svg>
          <span>Table Booking</span>
        </span>
      );
    }
    if (type === 'cancelled') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#FEECEB] text-[#DC2626] border border-[#FBC5C2]/60">
          <X className="w-3.5 h-3.5 text-[#DC2626]" />
          <span>Cancelled</span>
        </span>
      );
    }
    return null;
  };

  return (
    <div className="bg-[#FAF7F2] min-h-screen pb-20 font-hanken">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 sm:pt-8 space-y-5 sm:space-y-7">

        {/* Navigation tabs for Customer Portal */}
        <CustomerNavTabs
          rightElement={
            <Link
              to="/menu"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-[#671628] hover:bg-[#521120] text-white text-xs font-semibold shadow-xs transition-all hover:scale-105 active:scale-95 cursor-pointer"
              title="Browse Food Menu"
            >
              <UtensilsCrossed className="w-3.5 h-3.5 text-[#FABE24]" />
              <span>Explore Food Menu</span>
            </Link>
          }
        />

        {/* Header matching Reference Image */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3.5 sm:gap-4 pt-1">
          <div>
            <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#671628] block mb-1">
              YOUR ACCOUNT
            </span>
            <h1 className="font-serif text-2xl sm:text-4xl font-bold text-[#5B1121] tracking-tight leading-tight">
              My Orders & Table Dining
            </h1>
            <p className="text-[#6E6466] text-xs sm:text-[15px] mt-1 font-sans">
              View your past orders and table reservations.
            </p>
          </div>

          {/* Top Right Toggle Pills: Today vs Previous */}
          <div className="grid grid-cols-2 sm:flex items-center gap-2 w-full sm:w-auto sm:self-auto">
            <button
              onClick={() => setPeriodFilter('today')}
              className={`px-4 sm:px-5 py-2 rounded-full text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition cursor-pointer ${periodFilter === 'today'
                  ? 'bg-[#671628] text-white shadow-xs'
                  : 'bg-white border border-[#E5DDD9] text-[#4A3B32] hover:bg-[#FAF7F2]'
                }`}
            >
              <Calendar className="w-4 h-4" />
              <span>Today</span>
            </button>

            <button
              onClick={() => setPeriodFilter('previous')}
              className={`px-4 sm:px-5 py-2 rounded-full text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition cursor-pointer ${periodFilter === 'previous'
                  ? 'bg-[#671628] text-white shadow-xs'
                  : 'bg-white border border-[#E5DDD9] text-[#4A3B32] hover:bg-[#FAF7F2]'
                }`}
            >
              <Clock className="w-4 h-4" />
              <span>Previous</span>
            </button>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="grid grid-cols-2 sm:flex items-center gap-2 sm:gap-3 sm:flex-wrap">
          {/* All Orders */}
          <button
            onClick={() => setActiveTab('all')}
            className={`px-3 sm:px-5 py-2 rounded-full text-xs sm:text-sm font-medium flex items-center justify-center gap-1.5 sm:gap-2 whitespace-nowrap transition cursor-pointer ${activeTab === 'all'
                ? 'bg-[#671628] text-white shadow-xs'
                : 'bg-white border border-[#671628]/35 text-[#671628] hover:bg-[#671628]/5'
              }`}
          >
            <Utensils className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span>All Orders ({tabCounts.all})</span>
          </button>

          {/* Dining Orders */}
          <button
            onClick={() => setActiveTab('dining')}
            className={`px-3 sm:px-5 py-2 rounded-full text-xs sm:text-sm font-medium flex items-center justify-center gap-1.5 sm:gap-2 whitespace-nowrap transition cursor-pointer ${activeTab === 'dining'
                ? 'bg-[#671628] text-white shadow-xs'
                : 'bg-white border border-[#671628]/35 text-[#671628] hover:bg-[#671628]/5'
              }`}
          >
            <Utensils className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span>Dining Orders ({tabCounts.dining})</span>
          </button>

          {/* Table Bookings */}
          <button
            onClick={() => setActiveTab('booking')}
            className={`px-3 sm:px-5 py-2 rounded-full text-xs sm:text-sm font-medium flex items-center justify-center gap-1.5 sm:gap-2 whitespace-nowrap transition cursor-pointer ${activeTab === 'booking'
                ? 'bg-[#671628] text-white shadow-xs'
                : 'bg-white border border-[#671628]/35 text-[#671628] hover:bg-[#671628]/5'
              }`}
          >
            <Calendar className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span>Table Bookings ({tabCounts.booking})</span>
          </button>

          {/* Cancelled */}
          <button
            onClick={() => setActiveTab('cancelled')}
            className={`px-3 sm:px-5 py-2 rounded-full text-xs sm:text-sm font-medium flex items-center justify-center gap-1.5 sm:gap-2 whitespace-nowrap transition cursor-pointer ${activeTab === 'cancelled'
                ? 'bg-[#671628] text-white shadow-xs'
                : 'bg-white border border-[#671628]/35 text-[#671628] hover:bg-[#671628]/5'
              }`}
          >
            <X className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span>Cancelled ({tabCounts.cancelled})</span>
          </button>
        </div>

        {/* Success Toast when dish is deleted */}
        {deleteSuccessToast && (
          <div className="bg-[#FEF2F2] border border-[#FECACA] p-3 rounded-2xl flex items-center justify-between gap-3 text-xs text-[#991B1B] animate-in fade-in">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#DC2626] shrink-0" />
              <span>{deleteSuccessToast}</span>
            </div>
            <button
              onClick={() => setDeleteSuccessToast('')}
              className="text-[#991B1B] p-1 rounded-full cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Render separate cards per Request / Booking Session */}
        <div className="space-y-6">
          {visibleGroups.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-[#EFE7E4] shadow-xs space-y-3">
              <Utensils className="w-10 h-10 text-[#D84E5F] mx-auto opacity-50" />
              <h3 className="font-serif text-lg font-bold text-[#2D2224]">No Orders Found</h3>
              <p className="text-xs text-[#796B6E]">
                There are no orders or reservations found in this section.
              </p>
            </div>
          ) : (
            visibleGroups.map((group) => {
              const isCardOpen = !collapsedCardIds.has(group.id);
              const groupItems = filterGroupItems(group.items);
              const groupTotal = groupItems.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);

              return (
                <div
                  key={group.id}
                  className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-7 shadow-[0_4px_24px_rgba(0,0,0,0.03)] border border-[#EFE7E4] space-y-3.5 sm:space-y-4"
                >
                  {/* Card Top Header */}
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 pb-3 border-b border-[#FAF0EB]">
                    <div className="flex flex-col gap-2 sm:gap-1.5">
                      <div className="flex items-center gap-2 sm:gap-2.5 flex-wrap">
                        <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${group.status === 'Cancelled' ? 'bg-[#DC2626]' : 'bg-[#671628]'}`} />
                        <h3 className="font-serif font-bold text-base sm:text-lg text-[#2D2224]">
                          {group.title}
                        </h3>
                        <span className="text-[11px] sm:text-xs bg-[#FAF0EB] text-[#671628] font-bold px-2.5 py-0.5 rounded-full border border-[#671628]/15">
                          Table {group.tableNumber}
                        </span>
                        <span className="text-[11px] sm:text-xs bg-[#F5EFEB] text-[#553E42] font-semibold px-2 py-0.5 rounded-md">
                          Booking #{group.bookingId}
                        </span>
                        {group.status === 'Active Request' ? (
                          <span className="text-[11px] sm:text-xs bg-[#ECFDF5] text-[#065F46] font-bold px-2.5 py-0.5 rounded-full border border-[#A7F3D0] flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse" />
                            <span>Active Request</span>
                          </span>
                        ) : group.status === 'Cancelled' ? (
                          <span className="text-[11px] sm:text-xs bg-[#FEECEB] text-[#DC2626] font-semibold px-2.5 py-0.5 rounded-full border border-[#FCD6D6]">
                            Cancelled
                          </span>
                        ) : (
                          <span className="text-[11px] sm:text-xs bg-[#F4F0EC] text-[#7A6B6E] font-semibold px-2.5 py-0.5 rounded-full">
                            Completed
                          </span>
                        )}
                      </div>

                      {/* Booking Reservation Details Subtitle */}
                      <div className="flex items-center gap-x-3 gap-y-1.5 text-[11px] sm:text-xs text-[#796B6E] flex-wrap font-sans">
                        {group.date && (
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-[#671628] shrink-0" />
                            <span>{group.date}</span>
                          </span>
                        )}
                        {group.time && (
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-[#671628] shrink-0" />
                            <span>{group.time}</span>
                          </span>
                        )}
                        {group.guests && (
                          <span className="flex items-center gap-1">
                            <Users className="w-3.5 h-3.5 text-[#671628] shrink-0" />
                            <span>{group.guests}</span>
                          </span>
                        )}
                        {group.area && (
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-[#671628] shrink-0" />
                            <span>{group.area}</span>
                          </span>
                        )}
                      </div>
                    </div>

                    {/* RHS Action Buttons */}
                    <div className="flex items-center gap-2 w-full sm:w-auto sm:self-auto flex-wrap">
                      {group.period === 'today' ? (
                        <div className={`w-full sm:w-auto inline-flex items-center justify-between sm:justify-start rounded-full text-white shadow-xs overflow-hidden border ${
                          orderStage === 'paid'
                            ? 'bg-emerald-600 border-emerald-700'
                            : orderStage === 'placed'
                            ? 'bg-[#D97706] border-[#B45309]'
                            : orderStage === 'selecting'
                            ? 'bg-[#10B981] border-[#059669]'
                            : 'bg-[#671628] border-[#521120]'
                        }`}>
                          {orderStage === 'selecting' && (
                            <button
                              type="button"
                              onClick={() => handleOrdersPlace(group)}
                              disabled={groupItems.length === 0}
                              className="flex-1 sm:flex-initial inline-flex items-center justify-center sm:justify-start gap-2 pl-4 sm:pl-5 pr-2.5 py-2 text-xs sm:text-sm font-semibold hover:bg-black/10 disabled:opacity-50 transition-colors cursor-pointer"
                            >
                              <CheckCircle2 className="w-4 h-4 text-white" />
                              <span>Place Order</span>
                            </button>
                          )}

                          {orderStage === 'placed' && (
                            <button
                              type="button"
                              onClick={() => handleOrdersComplete(group)}
                              className="flex-1 sm:flex-initial inline-flex items-center justify-center sm:justify-start gap-2 pl-4 sm:pl-5 pr-2.5 py-2 text-xs sm:text-sm font-semibold hover:bg-black/10 transition-colors cursor-pointer"
                            >
                              <CheckCircle2 className="w-4 h-4 text-white" />
                              <span>Complete Order</span>
                            </button>
                          )}

                          {orderStage === 'completed' && (
                            <button
                              type="button"
                              onClick={() => handleOrdersProceedToPayment(group, groupItems, groupTotal)}
                              className="flex-1 sm:flex-initial inline-flex items-center justify-center sm:justify-start gap-2 pl-4 sm:pl-5 pr-2.5 py-2 text-xs sm:text-sm font-semibold hover:bg-black/10 transition-colors cursor-pointer"
                            >
                              <CreditCard className="w-4 h-4 text-[#FABE24]" />
                              <span>Proceed to Payment</span>
                            </button>
                          )}

                          {orderStage === 'paid' && (
                            <button
                              type="button"
                              onClick={() => handleOrdersProceedToPayment(group, groupItems, groupTotal)}
                              className="flex-1 sm:flex-initial inline-flex items-center justify-center sm:justify-start gap-2 pl-4 sm:pl-5 pr-2.5 py-2 text-xs sm:text-sm font-semibold hover:bg-black/10 transition-colors cursor-pointer"
                            >
                              <CheckCircle2 className="w-4 h-4 text-white" />
                              <span>Payment Confirmation</span>
                            </button>
                          )}

                          <div className="w-[1px] h-4 bg-white/25" />
                          <button
                            type="button"
                            onClick={() => toggleCard(group.id)}
                            className="inline-flex items-center justify-center pl-2.5 pr-3.5 py-2 hover:bg-black/10 transition-colors text-white cursor-pointer"
                            title={isCardOpen ? "Hide Table" : "Show Table"}
                          >
                            <ChevronDown className={`w-4 h-4 text-white transition-transform duration-200 ${isCardOpen ? 'rotate-180' : ''}`} />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between sm:justify-start gap-2 w-full sm:w-auto">
                          <Link
                            to={`/customer/invoice?table=${group.tableNumber}&booking=${group.bookingId}`}
                            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#671628]/30 bg-white hover:bg-[#FAF0EB] text-[#671628] text-xs font-semibold transition-all shadow-2xs"
                            title="View Receipt & Invoice"
                          >
                            <CreditCard className="w-3.5 h-3.5 text-[#671628]" />
                            <span>Invoice</span>
                          </Link>
                          <button
                            type="button"
                            onClick={() => toggleCard(group.id)}
                            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#671628] hover:bg-[#521120] text-white text-xs font-semibold shadow-xs transition-all cursor-pointer"
                          >
                            <span>{isCardOpen ? "Hide Table" : "Show Table"}</span>
                            <ChevronDown className={`w-3.5 h-3.5 text-[#FABE24] transition-transform duration-200 ${isCardOpen ? 'rotate-180' : ''}`} />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Card Body: Table Bookings Tab vs Food Orders */}
                  {activeTab === 'booking' ? (
                    <div className="bg-[#FAF0EB]/60 rounded-2xl p-4 sm:p-5 border border-[#671628]/15 space-y-3">
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <div className="flex items-center gap-2">
                          <CalendarCheck className="w-5 h-5 text-[#671628]" />
                          <span className="font-serif font-bold text-sm sm:text-base text-[#5B1121]">Confirmed Table Reservation</span>
                        </div>
                        <Link
                          to="/customer/bookings"
                          className="text-xs font-semibold text-[#671628] hover:underline flex items-center gap-1"
                        >
                          <span>View Table Booking History</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3 text-xs pt-1">
                        <div className="bg-white p-3 rounded-xl border border-[#EFE7E4]">
                          <span className="text-[#796B6E] block mb-1">Date & Time</span>
                          <span className="font-bold text-[#2D2224]">{group.date} • {group.time}</span>
                        </div>
                        <div className="bg-white p-3 rounded-xl border border-[#EFE7E4]">
                          <span className="text-[#796B6E] block mb-1">Table & Seating</span>
                          <span className="font-bold text-[#2D2224]">Table {group.tableNumber} ({group.guests})</span>
                        </div>
                        <div className="bg-white p-3 rounded-xl border border-[#EFE7E4]">
                          <span className="text-[#796B6E] block mb-1">Dining Area</span>
                          <span className="font-bold text-[#2D2224]">{group.area}</span>
                        </div>
                        <div className="bg-white p-3 rounded-xl border border-[#EFE7E4]">
                          <span className="text-[#796B6E] block mb-1">Reservation Status</span>
                          <span className={`font-bold ${group.status === 'Cancelled' ? 'text-[#DC2626]' : 'text-[#065F46]'}`}>{group.status}</span>
                        </div>
                      </div>
                    </div>
                  ) : isCardOpen ? (
                    <div className="space-y-3.5 sm:space-y-4 animate-in fade-in slide-in-from-top-2 duration-200">
                      {/* Mobile Order Items Cards (< md) - Swipe left/right or tap Trash to remove */}
                      <div className="md:hidden overflow-hidden space-y-2.5">
                        {groupItems.length === 0 ? (
                          <div className="bg-[#FAF5F2] rounded-2xl p-5 border border-[#EFE6DE] text-center space-y-2 text-[#75696B]">
                            <Utensils className="w-6 h-6 text-[#671628]/40 mx-auto" />
                            <p className="text-xs font-medium">
                              No dishes ordered yet for Table {group.tableNumber}.
                            </p>
                            {group.period === 'today' && (
                              <Link
                                to={`/qr?table=${group.tableNumber}`}
                                className="inline-block text-xs text-[#671628] font-bold underline hover:text-[#521120]"
                              >
                                Scan Table QR to Order Dishes
                              </Link>
                            )}
                          </div>
                        ) : (
                          groupItems.map((item) => (
                            <SwipeableMobileOrderCard
                              key={item.id}
                              item={item}
                              onInitiateDelete={(dish) => setDishToDelete(dish)}
                              renderOrderTypeBadge={renderOrderTypeBadge}
                            />
                          ))
                        )}
                      </div>

                      {/* Desktop Orders Table (md+) - Unchanged */}
                      <div className="hidden md:block overflow-x-auto">
                        <table className="w-full text-left border-collapse min-w-[780px]">
                          <thead>
                            <tr className="bg-[#FAF0EB] text-[#4A2D33] text-xs sm:text-sm font-semibold">
                              <th className="py-3.5 px-4 rounded-l-2xl w-60">Date & Time</th>
                              <th className="py-3.5 px-4 w-44">Order Type</th>
                              <th className="py-3.5 px-4">Order Details</th>
                              <th className="py-3.5 px-4 text-center w-24">Qty</th>
                              <th className="py-3.5 px-4 text-right rounded-r-2xl pr-6 w-36">Amount</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#F5EDE8] text-xs sm:text-sm font-hanken">
                            {groupItems.length === 0 ? (
                              <tr>
                                <td colSpan="5" className="py-8 text-center text-[#75696B]">
                                  <div className="flex flex-col items-center justify-center gap-2">
                                    <Utensils className="w-6 h-6 text-[#671628]/40" />
                                    <span className="font-medium">No dishes ordered yet for Table {group.tableNumber}.</span>
                                    {group.period === 'today' && (
                                      <Link
                                        to={`/qr?table=${group.tableNumber}`}
                                        className="text-xs text-[#671628] font-bold underline hover:text-[#521120]"
                                      >
                                        Scan Table QR to Order Dishes
                                      </Link>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            ) : (
                              groupItems.map((item) => (
                                <SwipeableOrderRow
                                  key={item.id}
                                  item={item}
                                  onInitiateDelete={(dish) => setDishToDelete(dish)}
                                  renderOrderTypeBadge={renderOrderTypeBadge}
                                />
                              ))
                            )}
                          </tbody>
                        </table>
                      </div>

                      {/* Footer */}
                      <div className="flex flex-row flex-wrap sm:flex-nowrap items-center justify-between gap-3 pt-3 border-t border-[#F5EDE8]">
                        <div className="flex items-center gap-1.5 text-xs text-[#796B6E]">
                          <Info className="w-4 h-4 text-[#796B6E] shrink-0" />
                          <span>
                            {groupItems.length} {groupItems.length === 1 ? 'order item' : 'order items'} recorded for Table {group.tableNumber}
                          </span>
                        </div>

                        <div className="flex items-center gap-2.5 sm:gap-3 ml-auto">
                          <span className="text-xs sm:text-sm font-medium text-[#796B6E]">Total Spent</span>
                          <div className="bg-[#FAF0EB] text-[#5B1121] px-3.5 sm:px-4 py-1.5 rounded-2xl font-bold text-sm sm:text-lg">
                            ₹{groupTotal.toFixed(2)}
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div
                      onClick={() => toggleCard(group.id)}
                      className="py-3 px-3.5 sm:py-3.5 sm:px-4 rounded-2xl bg-[#FAF0EB]/60 hover:bg-[#FAF0EB] text-[#671628] flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm cursor-pointer transition-all border border-[#671628]/10 group"
                      title="Click to expand orders table"
                    >
                      <div className="flex items-center gap-2 flex-wrap">
                        <Utensils className="w-4 h-4 text-[#D84E5F] shrink-0" />
                        <span className="font-semibold text-[#5B1121]">
                          {groupItems.length} orders recorded
                        </span>
                        <span className="text-[#796B6E]">
                          • Total Spent: <strong className="text-[#5B1121]">₹{groupTotal.toFixed(2)}</strong>
                        </span>
                      </div>
                      <span className="text-xs font-semibold text-[#671628] group-hover:underline flex items-center gap-1.5 ml-auto">
                        <span>View Orders Table</span>
                        <ChevronDown className="w-3.5 h-3.5 text-[#671628]" />
                      </span>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Requirement 3: Compact, Small Warning Card with Professional English (Image 3) */}
        {dishToDelete && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-sm w-full p-5 sm:p-6 border border-[#FCD6D6] shadow-xl space-y-3.5 animate-in fade-in zoom-in-95 text-center">
              <div className="w-11 h-11 rounded-full bg-[#FEECEB] text-[#DC2626] flex items-center justify-center mx-auto border-2 border-[#FEE2E2]">
                <AlertTriangle className="w-5 h-5" />
              </div>

              <div className="space-y-1">
                <h3 className="font-serif text-lg font-bold text-[#2D2528]">
                  Remove Dish from Order?
                </h3>
                <p className="text-xs text-[#5E5052] leading-relaxed">
                  Are you sure you want to remove <span className="font-semibold text-[#8B1D2C]">"{dishToDelete.details}"</span> from your order?
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-2">
                <button
                  onClick={() => setDishToDelete(null)}
                  className="px-3.5 py-2 rounded-full border border-[#E5DDD9] text-[#554749] hover:bg-[#FAF7F2] font-semibold text-xs transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeleteConfirm}
                  className="px-3.5 py-2 rounded-full bg-[#DC2626] hover:bg-[#B91C1C] text-white font-semibold text-xs shadow-xs transition-all cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Remove Dish</span>
                </button>
              </div>
            </div>
          </div>
        )}

        <OrderPaymentModal
          isOpen={Boolean(paymentModalGroup)}
          onClose={() => setPaymentModalGroup(null)}
          tableNumber={paymentModalGroup?.group?.tableNumber || activeTable || 'T01'}
          bookingId={paymentModalGroup?.group?.bookingId || ''}
          orderId={sessionStorage.getItem(QR_ORDER_ID_KEY) || ''}
          items={paymentModalGroup?.items || []}
          totalAmount={paymentModalGroup?.total || 0}
          customerName={currentUser?.name || 'Guest'}
          customerEmail={currentUser?.email || ''}
          customerPhone={currentUser?.phone || ''}
          initialReceipt={orderStage === 'paid' ? paymentReceipt : null}
          onPaymentSuccess={handleOrdersPaymentSuccess}
        />

      </div>
    </div>
  );
};

export default CustomerOrdersPage;
