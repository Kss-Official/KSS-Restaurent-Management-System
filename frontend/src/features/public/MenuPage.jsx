import React, { useState, useEffect, useRef } from 'react';
import { useAppStore } from '../../store/store';
import { useAuth } from '../../hooks/useAuth';
import { formatCurrency } from '../../utils/helpers';
import Button from '../../components/common/Button';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { 
  Search, 
  Sparkles, 
  Calendar, 
  Star, 
  Heart, 
  ShoppingBag, 
  Check, 
  Utensils,
  UtensilsCrossed,
  LayoutGrid,
  Leaf,
  Wine,
  Pizza,
  Flame,
  Fish,
  Soup,
  Cake,
  Boxes,
  BadgePercent,
  X,
  ArrowRight,
  IndianRupee,
  ChevronLeft,
  ChevronRight,
  QrCode,
  Lock,
  LogIn,
  CheckCircle2
} from 'lucide-react';

export const MenuPage = () => {
  const { currentUser, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const { menuItems, cart, addToCart, wishlist, toggleWishlist, bookings, sessions, placeOrder, orders, deleteOrder } = useAppStore();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [addedItemName, setAddedItemName] = useState(null);
  const [addedToast, setAddedToast] = useState(null);
  const [requirementModal, setRequirementModal] = useState(null); // 'need_login' | 'need_booking' | 'need_scan'

  // Table binding from QR Code (?table=T14)
  const [searchParams] = useSearchParams();
  const tableParam = searchParams.get('table');

  useEffect(() => {
    if (tableParam) {
      sessionStorage.setItem('lunar_active_table', tableParam);
    }
  }, [tableParam]);

  const activeTable = tableParam || sessionStorage.getItem('lunar_active_table');

  // Track ordered dishes for this table so green ticks display on selected dishes
  const [orderedDishNames, setOrderedDishNames] = useState(() => {
    try {
      const cleanTable = String(tableParam || sessionStorage.getItem('lunar_active_table') || 'T01').replace(/^Table\s*/i, '').trim();
      const stored = localStorage.getItem(`lunar_ordered_dishes_${cleanTable}`);
      return stored ? new Set(JSON.parse(stored)) : new Set();
    } catch (e) {
      return new Set();
    }
  });

  // Check if a dish is currently ordered/selected
  const isDishOrdered = (dishName) => {
    if (!dishName) return false;
    return orderedDishNames.has(dishName.toLowerCase());
  };

  // Check if current user has an active/confirmed table booking
  const userBooking = bookings?.find(b => 
    (b.userId === currentUser?.id || 
     (currentUser?.name && b.customerName?.toLowerCase() === currentUser.name.toLowerCase())) &&
    b.status !== 'Cancelled'
  );

  const hasBookedTable = Boolean(userBooking);
  const hasScannedTable = Boolean(activeTable);
  const canOrder = isAuthenticated && hasBookedTable && hasScannedTable;

  const categoryScrollRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const checkScroll = () => {
    if (categoryScrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = categoryScrollRef.current;
      setCanScrollLeft(scrollLeft > 6);
      setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 6);
    }
  };

  useEffect(() => {
    checkScroll();
    window.addEventListener('resize', checkScroll);
    return () => window.removeEventListener('resize', checkScroll);
  }, []);

  const handleScroll = (direction) => {
    if (categoryScrollRef.current) {
      const scrollAmount = direction === 'left' ? -220 : 220;
      categoryScrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
      setTimeout(checkScroll, 320);
    }
  };
  const categories = [
    { id: 'All', label: 'All', icon: LayoutGrid },
    { id: 'Main Course', label: 'Main Course', icon: Utensils },
    { id: 'Vegetarian', label: 'Vegetarian', icon: Leaf },
    { id: 'Beverages', label: 'Beverages', icon: Wine },
    { id: 'Italian', label: 'Italian', icon: Pizza },
    { id: 'American', label: 'American', icon: Flame },
    { id: 'Japanese', label: 'Japanese', icon: Fish },
    { id: 'Chinese', label: 'Chinese', icon: Soup },
    { id: 'Desserts', label: 'Desserts', icon: Cake },
    { id: 'Combo', label: 'Combo', icon: Boxes },
    { id: 'Promo', label: 'Promo', icon: BadgePercent },
  ];

  // ========================================================
  // DIV 3: CURATED CATEGORY CARDS (All cards visible on 'All', Appetizers Removed)
  // All prices in Indian Rupee (₹)
  // ========================================================
  const curatedSections = [
    {
      id: 'main-course',
      categoryType: 'Main Course',
      title: 'Main Course',
      subtitle: 'A selection of our signature Italian mains crafted to perfection.',
      itemCount: '10 Items',
      icon: Utensils,
      image: '/menu-cat-mains.jpg',
      imagePosition: 'left', // Alternating layout
      columns: [
        [
          { name: 'Truffle Risotto', price: '₹420.00', priceNum: 420.00, veg: true },
          { name: 'Slow-Cooked Osso Buco', price: '₹560.00', priceNum: 560.00, veg: false },
          { name: 'Fettuccine Alfredo', price: '₹380.00', priceNum: 380.00, veg: true },
          { name: 'Spaghetti Carbonara', price: '₹360.00', priceNum: 360.00, veg: false },
          { name: 'Lasagna Bolognese', price: '₹400.00', priceNum: 400.00, veg: false },
        ],
        [
          { name: 'Chicken Milanese', price: '₹380.00', priceNum: 380.00, veg: false },
          { name: 'Seafood Risotto', price: '₹480.00', priceNum: 480.00, veg: false },
          { name: 'Grilled Salmon', price: '₹520.00', priceNum: 520.00, veg: false },
          { name: 'Eggplant Parmigiana', price: '₹340.00', priceNum: 340.00, veg: true },
          { name: 'Margherita Pizza', price: '₹320.00', priceNum: 320.00, veg: true },
        ]
      ]
    },
    {
      id: 'vegetarian',
      categoryType: 'Vegetarian',
      title: 'Vegetarian',
      subtitle: 'Fresh, vibrant and flavorful plant-based culinary creations.',
      itemCount: '6 Items',
      icon: Leaf,
      image: '/menu-cat-vegetarian.jpg',
      imagePosition: 'right', // Alternating layout
      columns: [
        [
          { name: 'Caprese Salad', price: '₹240.00', priceNum: 240.00, veg: true },
          { name: 'Mediterranean Salad', price: '₹260.00', priceNum: 260.00, veg: true },
          { name: 'Vegetable Risotto', price: '₹380.00', priceNum: 380.00, veg: true },
        ],
        [
          { name: 'Garden Fresh Pasta', price: '₹320.00', priceNum: 320.00, veg: true },
          { name: 'Stuffed Mushrooms', price: '₹280.00', priceNum: 280.00, veg: true },
          { name: 'Grilled Vegetables Platter', price: '₹310.00', priceNum: 310.00, veg: true },
        ]
      ]
    },
    {
      id: 'italian',
      categoryType: 'Italian',
      title: 'Italian',
      subtitle: 'Traditional wood-fired stone-baked Italian artisanal pizzas.',
      itemCount: '6 Items',
      icon: Pizza,
      image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=800&q=80',
      imagePosition: 'left', // Alternating layout
      columns: [
        [
          { name: 'Margherita Pizza', price: '₹320.00', priceNum: 320.00, veg: true },
          { name: 'Truffle Pizza', price: '₹480.00', priceNum: 480.00, veg: true },
          { name: 'Prosciutto Pizza', price: '₹420.00', priceNum: 420.00, veg: false },
        ],
        [
          { name: 'Quattro Formaggi', price: '₹390.00', priceNum: 390.00, veg: true },
          { name: 'Diavola Pizza', price: '₹410.00', priceNum: 410.00, veg: false },
          { name: 'Vegetariana Pizza', price: '₹350.00', priceNum: 350.00, veg: true },
        ]
      ]
    },
    {
      id: 'desserts',
      categoryType: 'Desserts',
      title: 'Desserts',
      subtitle: 'End your meal on a sweet note.',
      itemCount: '5 Items',
      icon: Cake,
      image: '/menu-cat-desserts.jpg',
      imagePosition: 'right', // Alternating layout
      columns: [
        [
          { name: 'Tiramisu alla Lunar', price: '₹280.00', priceNum: 280.00, veg: true },
          { name: 'Panna Cotta', price: '₹240.00', priceNum: 240.00, veg: true },
          { name: 'Chocolate Fondant', price: '₹290.00', priceNum: 290.00, veg: true },
        ],
        [
          { name: 'Affogato', price: '₹190.00', priceNum: 190.00, veg: true },
          { name: 'Gelato (Assorted)', price: '₹160.00', priceNum: 160.00, veg: true },
        ]
      ]
    },
    {
      id: 'wine-beverages',
      categoryType: 'Wine & Beverages',
      title: 'Wine & Beverages',
      subtitle: 'A curated selection to perfectly complement your meal.',
      itemCount: '8 Items',
      icon: Wine,
      image: '/menu-cat-wine.jpg',
      imagePosition: 'left', // Alternating layout
      columns: [
        [
          { name: 'Chianti Classico', price: '₹650.00', priceNum: 650.00, veg: true },
          { name: 'Pinot Grigio', price: '₹580.00', priceNum: 580.00, veg: true },
          { name: 'Prosecco', price: '₹520.00', priceNum: 520.00, veg: true },
          { name: 'Sangiovese', price: '₹610.00', priceNum: 610.00, veg: true },
        ],
        [
          { name: 'Merlot', price: '₹590.00', priceNum: 590.00, veg: true },
          { name: 'Chardonnay', price: '₹570.00', priceNum: 570.00, veg: true },
          { name: 'Espresso', price: '₹120.00', priceNum: 120.00, veg: true },
          { name: 'Cappuccino', price: '₹150.00', priceNum: 150.00, veg: true },
        ]
      ]
    },
    {
      id: 'combo',
      categoryType: 'Combo',
      title: 'Combo',
      subtitle: 'Value-packed meal pairings, burgers, pizzas and sharing combo feasts.',
      itemCount: '6 Items',
      icon: Boxes,
      image: 'https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?auto=format&fit=crop&w=800&q=80',
      imagePosition: 'right', // Alternating layout
      columns: [
        [
          { name: 'Pizza & Pasta Combo', price: '₹449.00', priceNum: 449.00, veg: true },
          { name: 'Burger & Fries Combo', price: '₹349.00', priceNum: 349.00, veg: false },
          { name: 'Pasta & Drink Combo', price: '₹329.00', priceNum: 329.00, veg: true },
        ],
        [
          { name: 'Pizza & Drink Combo', price: '₹399.00', priceNum: 399.00, veg: true },
          { name: 'Family Feast Combo', price: '₹899.00', priceNum: 899.00, veg: false },
          { name: "Chef's Special Combo", price: '₹749.00', priceNum: 749.00, veg: false },
        ]
      ]
    },
    {
      id: 'promo',
      categoryType: 'Promo',
      title: 'Promo',
      subtitle: 'Exclusive seasonal specials, tasting flights, and limited-time offers.',
      itemCount: '6 Items',
      icon: BadgePercent,
      image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80',
      imagePosition: 'left', // Alternating layout
      columns: [
        [
          { name: 'Lunch Special Combo', price: '₹399.00', priceNum: 399.00, veg: true },
          { name: 'Dinner Delight Combo', price: '₹599.00', priceNum: 599.00, veg: false },
          { name: 'Family Feast Combo', price: '₹999.00', priceNum: 999.00, veg: false },
        ],
        [
          { name: 'Weekend Brunch Offer', price: '₹449.00', priceNum: 449.00, veg: true },
          { name: 'Couple Special Combo', price: '₹799.00', priceNum: 799.00, veg: false },
          { name: 'Celebration Combo', price: '₹1299.00', priceNum: 1299.00, veg: false },
        ]
      ]
    },
    {
      id: 'american',
      categoryType: 'American',
      title: 'American',
      subtitle: 'USDA Prime dry-aged steaks, artisan burgers, and smoked cutlets.',
      itemCount: '4 Items',
      icon: Flame,
      image: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80',
      imagePosition: 'right', // Alternating layout
      columns: [
        [
          { name: 'Prime Espresso Dry-Aged Ribeye', price: '₹850.00', priceNum: 850.00, veg: false },
          { name: 'Lunar Double Wagyu Smash Burger', price: '₹450.00', priceNum: 450.00, veg: false },
        ],
        [
          { name: 'Rosemary Glazed Colorado Lamb', price: '₹690.00', priceNum: 690.00, veg: false },
          { name: 'Truffle Parmesan Hand-Cut Fries', price: '₹220.00', priceNum: 220.00, veg: true },
        ]
      ]
    },
    {
      id: 'japanese',
      categoryType: 'Japanese',
      title: 'Japanese',
      subtitle: 'Mastercrafted sushi rolls and umami-rich Robata specialties.',
      itemCount: '4 Items',
      icon: Fish,
      image: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=800&q=80',
      imagePosition: 'left', // Alternating layout
      columns: [
        [
          { name: 'Hokkaido Truffle Salmon Aburi Roll', price: '₹490.00', priceNum: 490.00, veg: false },
          { name: 'Miso Glazed Chilean Sea Bass', price: '₹680.00', priceNum: 680.00, veg: false },
        ],
        [
          { name: 'Crispy Wagyu Beef Tataki', price: '₹550.00', priceNum: 550.00, veg: false },
          { name: 'Edomae Unagi & Ikura Don', price: '₹580.00', priceNum: 580.00, veg: false },
        ]
      ]
    },
    {
      id: 'chinese',
      categoryType: 'Chinese',
      title: 'Chinese',
      subtitle: 'Artisan dumplings, handmade noodles, and slow-roasted duck.',
      itemCount: '4 Items',
      icon: Soup,
      image: 'https://images.unsplash.com/photo-1541696432-82c6da8ce7bf?auto=format&fit=crop&w=800&q=80',
      imagePosition: 'right', // Alternating layout
      columns: [
        [
          { name: 'Artisan Truffle Xiao Long Bao', price: '₹360.00', priceNum: 360.00, veg: false },
          { name: 'Crispy Szechuan Chili Duck Bao', price: '₹480.00', priceNum: 480.00, veg: false },
        ],
        [
          { name: 'Imperial Steamed Prawn Dumplings', price: '₹340.00', priceNum: 340.00, veg: false },
          { name: 'Wok-Tossed Wagyu in Black Pepper', price: '₹640.00', priceNum: 640.00, veg: false },
        ]
      ]
    }
  ];

  const handleRemoveDish = (dish) => {
    const cleanTable = String(activeTable || userBooking?.tableNo || 'T01').replace(/^Table\s*/i, '').trim();
    const dishKey = dish.name.toLowerCase();

    // 1. Remove from orderedDishNames state & localStorage
    setOrderedDishNames(prev => {
      const next = new Set(prev);
      next.delete(dishKey);
      try {
        localStorage.setItem(`lunar_ordered_dishes_${cleanTable}`, JSON.stringify([...next]));
      } catch (e) {}
      return next;
    });

    // 2. Remove from lunar_pending_dishes
    try {
      const stored = localStorage.getItem('lunar_pending_dishes');
      if (stored) {
        const pending = JSON.parse(stored);
        const filtered = pending.filter(p => p.name.toLowerCase() !== dishKey);
        localStorage.setItem('lunar_pending_dishes', JSON.stringify(filtered));
      }
    } catch (e) {}

    // 3. Remove store orders for this dish on this table
    if (orders && deleteOrder) {
      const matchingOrders = orders.filter(o =>
        (o.tableNumber === cleanTable || String(o.tableNumber) === cleanTable.replace(/^T0?/, '')) &&
        (o.items || []).some(i => i.name?.toLowerCase() === dishKey)
      );
      matchingOrders.forEach(o => {
        deleteOrder(o.id);
      });
    }

    // 4. Toast notification for removal
    setAddedToast({
      name: dish.name,
      price: dish.price,
      table: cleanTable,
      action: 'removed'
    });
    setTimeout(() => setAddedToast(null), 3000);
  };

  const handleAddDish = (dish) => {
    // 1. Must be logged in
    if (!isAuthenticated) {
      setRequirementModal('need_login');
      return;
    }

    // 2. Must have booked a table
    if (!hasBookedTable && !hasScannedTable) {
      setRequirementModal('need_booking');
      return;
    }

    // 3. Must have scanned table QR code
    if (!hasScannedTable) {
      setRequirementModal('need_scan');
      return;
    }

    // Toggle behavior: If dish is already selected, clicking again or double-clicking deselects it!
    if (isDishOrdered(dish.name)) {
      handleRemoveDish(dish);
      return;
    }

    // All conditions satisfied: add dish directly to table orders ledger and display green tick
    const cleanTable = String(activeTable || userBooking?.tableNo || 'T01').replace(/^Table\s*/i, '').trim();
    const priceVal = dish.priceNum || parseFloat(String(dish.price).replace(/[^0-9.]/g, '')) || 250;

    // Direct dispatch into active session store orders
    const activeSession = sessions?.find(s =>
      s.status === 'Active' && (
        s.tableNumber === cleanTable ||
        s.tableId === cleanTable ||
        String(s.tableNumber) === cleanTable.replace(/^T0?/, '')
      )
    ) || sessions?.find(s => s.status === 'Active') || { sessionId: '000001', waiter: 'Julian Vance' };

    placeOrder({
      sessionId: activeSession.sessionId || '000001',
      tableNumber: cleanTable,
      items: [
        {
          id: `dish-${dish.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}-${Date.now()}`,
          name: dish.name,
          price: priceVal,
          qty: 1,
          notes: `Customer Order for Table ${cleanTable}`
        }
      ],
      placedBy: currentUser?.name ? `Customer (${currentUser.name})` : 'Customer (Sophia Montgomery)',
      waiter: activeSession.waiter || 'Julian Vance'
    });

    // Also persist into lunar_pending_dishes so My Orders ledger directly displays the row
    let pending = [];
    try {
      const stored = localStorage.getItem('lunar_pending_dishes');
      if (stored) pending = JSON.parse(stored);
    } catch (e) {
      pending = [];
    }

    const existingIdx = pending.findIndex(p => p.name.toLowerCase() === dish.name.toLowerCase());
    if (existingIdx >= 0) {
      pending[existingIdx].qty = (pending[existingIdx].qty || 1) + 1;
    } else {
      pending.push({
        id: `order-${dish.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}-${Date.now()}`,
        name: dish.name,
        price: priceVal,
        qty: 1,
        tableNo: cleanTable,
        time: 'Just now',
        status: 'Dining Order'
      });
    }

    localStorage.setItem('lunar_pending_dishes', JSON.stringify(pending));
    sessionStorage.setItem('lunar_active_table', cleanTable);

    // Update ordered dish names so green tick appears immediately
    setOrderedDishNames(prev => {
      const next = new Set(prev);
      next.add(dish.name.toLowerCase());
      try {
        localStorage.setItem(`lunar_ordered_dishes_${cleanTable}`, JSON.stringify([...next]));
      } catch (e) {}
      return next;
    });

    // Display animated toast without navigating away
    setAddedToast({
      name: dish.name,
      price: priceVal,
      table: cleanTable
    });
    setTimeout(() => setAddedToast(null), 3500);
  };

  // Determine which sections to render based on user category tab and search query
  const getVisibleSections = () => {
    let list = [];
    if (selectedCategory === 'All') {
      list = curatedSections; // All cards are visible!
    } else if (selectedCategory === 'Main Course') {
      list = curatedSections.filter(s => s.id === 'main-course');
    } else if (selectedCategory === 'Vegetarian') {
      list = curatedSections.filter(s => s.id === 'vegetarian');
    } else if (selectedCategory === 'Italian') {
      list = curatedSections.filter(s => s.id === 'italian');
    } else if (selectedCategory === 'Combo') {
      list = curatedSections.filter(s => s.id === 'combo');
    } else if (selectedCategory === 'Promo') {
      list = curatedSections.filter(s => s.id === 'promo');
    } else if (selectedCategory === 'Beverages') {
      list = curatedSections.filter(s => s.id === 'wine-beverages');
    } else if (selectedCategory === 'Desserts') {
      list = curatedSections.filter(s => s.id === 'desserts');
    } else if (selectedCategory === 'American') {
      list = curatedSections.filter(s => s.id === 'american');
    } else if (selectedCategory === 'Japanese') {
      list = curatedSections.filter(s => s.id === 'japanese');
    } else if (selectedCategory === 'Chinese') {
      list = curatedSections.filter(s => s.id === 'chinese');
    } else {
      list = curatedSections;
    }

    // Apply search filter if query is typed
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      list = list.map(sec => ({
        ...sec,
        columns: sec.columns.map(col => 
          col.filter(d => d.name.toLowerCase().includes(q))
        )
      })).filter(sec => sec.columns.some(col => col.length > 0));
    }

    return list;
  };

  const visibleSections = getVisibleSections();

  return (
    <div className="bg-[#FAF7F2] text-[#38231F] w-full pb-0 font-hanken">
      {/* ========================================================
          1. Menu Page Hero Section (Refined Compact Height)
          - Full-bleed deep burgundy #4C1824 background starting at y=0
          - Left: Gold "OUR MENU", bold "Our Menu" title, descriptive text
          - Right: Circular Italian Pasta dish in dark ring frame
         ======================================================== */}
      <section className="relative w-full bg-[#4C1824] pt-24 sm:pt-26 md:pt-28 pb-8 sm:pb-10 md:pb-12 overflow-hidden text-white">
        <div className="w-full px-5 sm:px-8 md:px-12 lg:px-16 xl:px-20 max-w-[1720px] mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 xl:gap-12 items-center">
            
            {/* Left Column: Heading & Narrative Details */}
            <div className="lg:col-span-7 space-y-3 sm:space-y-4 text-left">
              {/* Gold Eyebrow Tag */}
              <p className="font-hanken font-bold text-xs sm:text-[12.5px] uppercase tracking-[0.22em] text-[#FABE24] select-none">
                OUR MENU
              </p>

              {/* Main Heading */}
              <h1 className="font-hanken text-3xl sm:text-4xl md:text-[44px] lg:text-[48px] font-bold text-white tracking-tight leading-[1.15]">
                Our Menu
              </h1>

              {/* Narrative Subtitle */}
              <p className="font-hanken text-xs sm:text-sm md:text-[14.5px] font-normal leading-relaxed text-[#E0AEB9] max-w-lg">
                Explore our wide range of Italian dishes, from classic favourites to chef's specials — freshly prepared and served with authentic flavours.
              </p>
            </div>

            {/* Right Column: Circular Food Photo Frame (Balanced & Compact) */}
            <div className="lg:col-span-5 flex items-center justify-center lg:justify-end">
              <div className="relative w-[220px] sm:w-[260px] md:w-[320px] lg:w-[350px] xl:w-[380px] aspect-square rounded-full overflow-hidden border-[6px] sm:border-[8px] border-[#5B3228]/85 shadow-2xl bg-[#2A0E15] group">
                <img
                  src="/menu-hero-bowl-sq.jpg"
                  alt="Our Menu Featured Italian Pasta"
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ========================================================
          2. DIV 2: CATEGORY FILTER PILLS & SEARCH BAR
          (Exact Match to User Reference Image: All, Vegetarian,
           Beverages, Italian, American, Japanese, Chinese, Desserts, Combo, Promo)
         ======================================================== */}
      <section className="w-full px-4 sm:px-6 md:px-10 lg:px-14 xl:px-20 max-w-[1720px] mx-auto pt-4 sm:pt-6 space-y-5">
        
        {/* Horizontal Category Pill Row with Left/Right Scroll Guards to Prevent Cutting */}
        <div className="relative w-full flex items-center">
          {canScrollLeft && (
            <button
              onClick={() => handleScroll('left')}
              className="absolute -left-2 sm:left-0 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-white text-[#4C1824] border border-[#E8DACB] shadow-md flex items-center justify-center hover:bg-[#FAF3EB] active:scale-95 transition-all cursor-pointer"
              aria-label="Scroll left categories"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          )}

          <div
            ref={categoryScrollRef}
            onScroll={checkScroll}
            className="w-full overflow-x-auto no-scrollbar scroll-smooth py-2 px-3 sm:px-4"
          >
            <div className="flex items-center gap-2 sm:gap-2.5 w-max mx-auto px-4">
              {categories.map((cat) => {
                const IconComp = cat.icon;
                const isActive = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`flex-shrink-0 inline-flex items-center gap-2 px-4 sm:px-4.5 py-2 sm:py-2.5 rounded-full text-xs sm:text-[13px] font-medium font-hanken whitespace-nowrap transition-all duration-200 cursor-pointer ${
                      isActive
                        ? 'bg-[#5B1A28] text-white shadow-md shadow-[#5B1A28]/25 border border-[#5B1A28]'
                        : 'bg-[#FAF3EB] hover:bg-[#F0E4D5] text-[#4C1824] border border-[#E8DACB] hover:border-[#DFCBB8] active:scale-95'
                    }`}
                  >
                    <IconComp className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${isActive ? 'text-white' : 'text-[#5B1A28]'}`} />
                    <span>{cat.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {canScrollRight && (
            <button
              onClick={() => handleScroll('right')}
              className="absolute -right-2 sm:right-0 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-white text-[#4C1824] border border-[#E8DACB] shadow-md flex items-center justify-center hover:bg-[#FAF3EB] active:scale-95 transition-all cursor-pointer"
              aria-label="Scroll right categories"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Compact Search & Meta Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-2">
          <div className="flex items-center gap-2 flex-wrap text-xs sm:text-sm text-[#754D45] font-hanken">
            <p>
              Viewing <span className="font-semibold text-[#4C1824]">{selectedCategory}</span> Menu &bull;
            </p>
            {canOrder ? (
              <div className="flex items-center gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Seated at Table {activeTable} • Tap any dish to order directly
                </span>
                {orderedDishNames.size > 0 && (
                  <Link
                    to="/customer/orders"
                    className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#10B981] hover:bg-[#059669] text-white text-xs font-bold transition-all hover:scale-105 active:scale-95 shadow-xs"
                    title="View your ordered dishes in My Orders ledger"
                  >
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                    <span>{orderedDishNames.size} Selected • View in My Orders &rarr;</span>
                  </Link>
                )}
              </div>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-xs font-medium">
                <Lock className="w-3 h-3 text-amber-600" />
                Login, book table & scan QR to order
              </span>
            )}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-[#754D45] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search dishes or ingredients..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-9 py-2 text-xs sm:text-sm rounded-full border border-[#E8DACB] bg-[#FAF3EB] focus:outline-none focus:ring-2 focus:ring-[#5B1A28] text-[#38151E] placeholder:text-[#A07B72] font-hanken shadow-2xs"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#754D45] hover:text-[#38151E] p-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Green Tick / Removed Toast Notification - Stays on Menu Page */}
      {addedToast && (
        <div className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3.5 backdrop-blur-md animate-in fade-in slide-in-from-bottom-3 ${
          addedToast.action === 'removed'
            ? 'bg-[#2E1419] border border-[#DC2626]/40'
            : 'bg-[#143021] border border-[#10B981]/40'
        }`}>
          <div className={`w-7 h-7 rounded-full text-white flex items-center justify-center shadow-xs shrink-0 ${
            addedToast.action === 'removed' ? 'bg-[#DC2626]' : 'bg-[#10B981]'
          }`}>
            {addedToast.action === 'removed' ? (
              <X className="w-4 h-4 stroke-[2.5]" />
            ) : (
              <Check className="w-4 h-4 stroke-[3]" />
            )}
          </div>
          <div className="text-xs sm:text-sm font-hanken">
            {addedToast.action === 'removed' ? (
              <>
                <span className="font-bold text-[#FCA5A5]">"{addedToast.name}"</span> removed from Table {addedToast.table}!
              </>
            ) : (
              <>
                <span className="font-bold text-[#A7F3D0]">"{addedToast.name}"</span> ordered directly to Table {addedToast.table}!
              </>
            )}
          </div>
          <Link
            to="/customer/orders"
            className="ml-2 px-3.5 py-1.5 rounded-full bg-[#FABE24] hover:bg-[#E5AC18] text-[#3D0A14] font-bold text-xs transition-transform hover:scale-105 active:scale-95 whitespace-nowrap shadow-xs"
          >
            View Orders Table &rarr;
          </Link>
        </div>
      )}

      {/* ========================================================
          3. DIV 3: EXACT 4 ITALIAN CURATED CATEGORY CARDS
          Matching User's Reference Image (media_1794919240317_e640d0c4.png):
          - Card 1: Appetizers (6 items, LHS image, RHS 2-column dishes)
          - Card 2: Main Course (10 items, LHS 2-column dishes, RHS image)
          - Card 3: Desserts (5 items, LHS image, RHS 2-column dishes)
          - Card 4: Wine & Beverages (8 items, LHS 2-column dishes, RHS image)
         ======================================================== */}
      <section className="w-full px-4 sm:px-6 md:px-10 lg:px-14 xl:px-20 max-w-[1720px] mx-auto space-y-6 sm:space-y-8">
        {visibleSections.length === 0 ? (
          <div className="text-center py-16 bg-[#FAF3EB]/70 rounded-3xl border border-dashed border-[#D0ADA0] max-w-xl mx-auto space-y-3">
            <p className="font-hanken text-lg text-[#5B1A28] font-bold">No culinary items match your search.</p>
            <p className="text-xs sm:text-sm text-[#754D45]">Try searching for other ingredients or reset the filter.</p>
            <button
              onClick={() => { setSelectedCategory('All'); setSearchQuery(''); }}
              className="mt-2 px-5 py-2 text-xs sm:text-sm font-semibold bg-[#5B1A28] text-white rounded-full shadow-sm hover:bg-[#45121E] transition-all cursor-pointer"
            >
              Reset to All Dishes
            </button>
          </div>
        ) : (
          visibleSections.map((section) => {
            const SectionIcon = section.icon;
            const isLeftImage = section.imagePosition === 'left';

            return (
              <div
                key={section.id}
                className="bg-[#FAF4EE] rounded-[24px] sm:rounded-[32px] border border-[#EADBCC] p-5 sm:p-7 md:p-8 lg:p-9 shadow-xs hover:shadow-md transition-shadow duration-300"
              >
                {/* Section Header matching Reference Image */}
                <div className="flex items-start sm:items-center justify-between gap-4 pb-5 sm:pb-6 border-b border-[#F0E4D5]">
                  <div className="flex items-center gap-3 sm:gap-3.5">
                    {/* Squircle Icon Badge */}
                    <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-[#EFE5DB] flex items-center justify-center text-[#5B1A28] border border-[#E4D5C7]/70 shadow-xs flex-shrink-0">
                      <SectionIcon className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="font-serif text-xl sm:text-2xl lg:text-[26px] font-bold text-[#4C1824] leading-tight">
                        {section.title}
                      </h2>
                      <p className="font-hanken text-xs sm:text-[13px] text-[#7A5B53] mt-0.5">
                        {section.subtitle}
                      </p>
                    </div>
                  </div>

                  {/* Count Pill */}
                  <span className="flex-shrink-0 px-3.5 py-1 rounded-full text-xs font-semibold bg-[#EFE5DB] text-[#5B1A28] border border-[#E4D5C7]/70">
                    {section.itemCount}
                  </span>
                </div>

                {/* Section Content: Alternating Layout */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 xl:gap-10 items-center pt-5 sm:pt-6">
                  {isLeftImage ? (
                    <>
                      {/* Left: Image Container */}
                      <div className="lg:col-span-5 w-full">
                        <div className="relative aspect-[16/11] w-full rounded-2xl sm:rounded-3xl overflow-hidden shadow-sm bg-[#EFE5DB] group">
                          <img
                            src={section.image}
                            alt={section.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            loading="lazy"
                          />
                        </div>
                      </div>

                      {/* Right: 2 Sub-Columns of Dishes */}
                      <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-x-8 lg:gap-x-10 gap-y-1">
                        {/* Sub-Column 1 */}
                        <div className="space-y-0.5">
                          {section.columns[0]?.map((dish) => {
                            const isOrdered = isDishOrdered(dish.name);
                            return (
                              <div
                                key={dish.name}
                                onClick={() => handleAddDish(dish)}
                                onDoubleClick={() => handleRemoveDish(dish)}
                                className={`py-2.5 sm:py-3 flex items-center justify-between px-2.5 sm:px-3 rounded-xl transition-all cursor-pointer group select-none ${
                                  isOrdered
                                    ? 'bg-[#ECFDF5] border border-[#A7F3D0] shadow-xs hover:bg-[#D1FAE5]'
                                    : 'hover:bg-white/60'
                                }`}
                                title={isOrdered ? `"${dish.name}" is selected! Click again or double-click to remove.` : "Click to select and order this dish"}
                              >
                                <div className="flex items-center gap-2 pr-2">
                                  {isOrdered ? (
                                    <span className="w-5 h-5 rounded-full bg-[#10B981] text-white flex items-center justify-center shrink-0 shadow-2xs animate-in zoom-in-75">
                                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                                    </span>
                                  ) : (
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#FABE24] opacity-0 group-hover:opacity-100 transition-opacity" />
                                  )}
                                  <span className={`font-hanken text-[13.5px] sm:text-[14.5px] leading-snug transition-colors ${
                                    isOrdered ? 'text-[#065F46] font-bold' : 'font-medium text-[#2B181C] group-hover:text-[#5B1A28]'
                                  }`}>
                                    {dish.name}
                                  </span>
                                </div>
                                <div className="flex items-center gap-2 flex-shrink-0">
                                  <span className={`font-hanken font-bold text-[13.5px] sm:text-[14.5px] flex items-center ${
                                    isOrdered ? 'text-[#059669]' : 'text-[#8A1E31]'
                                  }`}>
                                    <IndianRupee className="w-3.5 h-3.5 inline mr-0.5" />
                                    <span>{String(dish.price).replace(/[$₹]/g, '').trim()}</span>
                                  </span>
                                  {isOrdered ? (
                                    <span className="p-1 rounded-full bg-[#10B981] text-white shadow-xs flex items-center justify-center">
                                      <Check className="w-3 h-3 stroke-[3]" />
                                    </span>
                                  ) : (
                                    <span className="opacity-0 group-hover:opacity-100 p-1 rounded-full bg-[#5B1A28] text-white transition-opacity shadow-xs">
                                      <ShoppingBag className="w-3 h-3" />
                                    </span>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        {/* Sub-Column 2 */}
                        <div className="space-y-0.5">
                          {section.columns[1]?.map((dish) => {
                            const isOrdered = isDishOrdered(dish.name);
                            return (
                              <div
                                key={dish.name}
                                onClick={() => handleAddDish(dish)}
                                onDoubleClick={() => handleRemoveDish(dish)}
                                className={`py-2.5 sm:py-3 flex items-center justify-between px-2.5 sm:px-3 rounded-xl transition-all cursor-pointer group select-none ${
                                  isOrdered
                                    ? 'bg-[#ECFDF5] border border-[#A7F3D0] shadow-xs hover:bg-[#D1FAE5]'
                                    : 'hover:bg-white/60'
                                }`}
                                title={isOrdered ? `"${dish.name}" is selected! Click again or double-click to remove.` : "Click to select and order this dish"}
                              >
                                <div className="flex items-center gap-2 pr-2">
                                  {isOrdered ? (
                                    <span className="w-5 h-5 rounded-full bg-[#10B981] text-white flex items-center justify-center shrink-0 shadow-2xs animate-in zoom-in-75">
                                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                                    </span>
                                  ) : (
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#FABE24] opacity-0 group-hover:opacity-100 transition-opacity" />
                                  )}
                                  <span className={`font-hanken text-[13.5px] sm:text-[14.5px] leading-snug transition-colors ${
                                    isOrdered ? 'text-[#065F46] font-bold' : 'font-medium text-[#2B181C] group-hover:text-[#5B1A28]'
                                  }`}>
                                    {dish.name}
                                  </span>
                                </div>
                                <div className="flex items-center gap-2 flex-shrink-0">
                                  <span className={`font-hanken font-bold text-[13.5px] sm:text-[14.5px] flex items-center ${
                                    isOrdered ? 'text-[#059669]' : 'text-[#8A1E31]'
                                  }`}>
                                    <IndianRupee className="w-3.5 h-3.5 inline mr-0.5" />
                                    <span>{String(dish.price).replace(/[$₹]/g, '').trim()}</span>
                                  </span>
                                  {isOrdered ? (
                                    <span className="p-1 rounded-full bg-[#10B981] text-white shadow-xs flex items-center justify-center">
                                      <Check className="w-3 h-3 stroke-[3]" />
                                    </span>
                                  ) : (
                                    <span className="opacity-0 group-hover:opacity-100 p-1 rounded-full bg-[#5B1A28] text-white transition-opacity shadow-xs">
                                      <ShoppingBag className="w-3 h-3" />
                                    </span>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      {/* Left: 2 Sub-Columns of Dishes (Reversed layout) */}
                      <div className="lg:col-span-7 order-2 lg:order-1 grid grid-cols-1 sm:grid-cols-2 gap-x-8 lg:gap-x-10 gap-y-1">
                        {/* Sub-Column 1 */}
                        <div className="space-y-0.5">
                          {section.columns[0]?.map((dish) => {
                            const isOrdered = isDishOrdered(dish.name);
                            return (
                              <div
                                key={dish.name}
                                onClick={() => handleAddDish(dish)}
                                onDoubleClick={() => handleRemoveDish(dish)}
                                className={`py-2.5 sm:py-3 flex items-center justify-between px-2.5 sm:px-3 rounded-xl transition-all cursor-pointer group select-none ${
                                  isOrdered
                                    ? 'bg-[#ECFDF5] border border-[#A7F3D0] shadow-xs hover:bg-[#D1FAE5]'
                                    : 'hover:bg-white/60'
                                }`}
                                title={isOrdered ? `"${dish.name}" is selected! Click again or double-click to remove.` : "Click to select and order this dish"}
                              >
                                <div className="flex items-center gap-2 pr-2">
                                  {isOrdered ? (
                                    <span className="w-5 h-5 rounded-full bg-[#10B981] text-white flex items-center justify-center shrink-0 shadow-2xs animate-in zoom-in-75">
                                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                                    </span>
                                  ) : (
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#FABE24] opacity-0 group-hover:opacity-100 transition-opacity" />
                                  )}
                                  <span className={`font-hanken text-[13.5px] sm:text-[14.5px] leading-snug transition-colors ${
                                    isOrdered ? 'text-[#065F46] font-bold' : 'font-medium text-[#2B181C] group-hover:text-[#5B1A28]'
                                  }`}>
                                    {dish.name}
                                  </span>
                                </div>
                                <div className="flex items-center gap-2 flex-shrink-0">
                                  <span className={`font-hanken font-bold text-[13.5px] sm:text-[14.5px] flex items-center ${
                                    isOrdered ? 'text-[#059669]' : 'text-[#8A1E31]'
                                  }`}>
                                    <IndianRupee className="w-3.5 h-3.5 inline mr-0.5" />
                                    <span>{String(dish.price).replace(/[$₹]/g, '').trim()}</span>
                                  </span>
                                  {isOrdered ? (
                                    <span className="p-1 rounded-full bg-[#10B981] text-white shadow-xs flex items-center justify-center">
                                      <Check className="w-3 h-3 stroke-[3]" />
                                    </span>
                                  ) : (
                                    <span className="opacity-0 group-hover:opacity-100 p-1 rounded-full bg-[#5B1A28] text-white transition-opacity shadow-xs">
                                      <ShoppingBag className="w-3 h-3" />
                                    </span>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        {/* Sub-Column 2 */}
                        <div className="space-y-0.5">
                          {section.columns[1]?.map((dish) => {
                            const isOrdered = isDishOrdered(dish.name);
                            return (
                              <div
                                key={dish.name}
                                onClick={() => handleAddDish(dish)}
                                onDoubleClick={() => handleRemoveDish(dish)}
                                className={`py-2.5 sm:py-3 flex items-center justify-between px-2.5 sm:px-3 rounded-xl transition-all cursor-pointer group select-none ${
                                  isOrdered
                                    ? 'bg-[#ECFDF5] border border-[#A7F3D0] shadow-xs hover:bg-[#D1FAE5]'
                                    : 'hover:bg-white/60'
                                }`}
                                title={isOrdered ? `"${dish.name}" is selected! Click again or double-click to remove.` : "Click to select and order this dish"}
                              >
                                <div className="flex items-center gap-2 pr-2">
                                  {isOrdered ? (
                                    <span className="w-5 h-5 rounded-full bg-[#10B981] text-white flex items-center justify-center shrink-0 shadow-2xs animate-in zoom-in-75">
                                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                                    </span>
                                  ) : (
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#FABE24] opacity-0 group-hover:opacity-100 transition-opacity" />
                                  )}
                                  <span className={`font-hanken text-[13.5px] sm:text-[14.5px] leading-snug transition-colors ${
                                    isOrdered ? 'text-[#065F46] font-bold' : 'font-medium text-[#2B181C] group-hover:text-[#5B1A28]'
                                  }`}>
                                    {dish.name}
                                  </span>
                                </div>
                                <div className="flex items-center gap-2 flex-shrink-0">
                                  <span className={`font-hanken font-bold text-[13.5px] sm:text-[14.5px] flex items-center ${
                                    isOrdered ? 'text-[#059669]' : 'text-[#8A1E31]'
                                  }`}>
                                    <IndianRupee className="w-3.5 h-3.5 inline mr-0.5" />
                                    <span>{String(dish.price).replace(/[$₹]/g, '').trim()}</span>
                                  </span>
                                  {isOrdered ? (
                                    <span className="p-1 rounded-full bg-[#10B981] text-white shadow-xs flex items-center justify-center">
                                      <Check className="w-3 h-3 stroke-[3]" />
                                    </span>
                                  ) : (
                                    <span className="opacity-0 group-hover:opacity-100 p-1 rounded-full bg-[#5B1A28] text-white transition-opacity shadow-xs">
                                      <ShoppingBag className="w-3 h-3" />
                                    </span>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Right: Image Container (Reversed layout) */}
                      <div className="lg:col-span-5 order-1 lg:order-2 w-full">
                        <div className="relative aspect-[16/11] w-full rounded-2xl sm:rounded-3xl overflow-hidden shadow-sm bg-[#EFE5DB] group">
                          <img
                            src={section.image}
                            alt={section.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            loading="lazy"
                          />
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            );
          })
        )}
      </section>

      {/* ========================================================
          4. DIV 4: SPECIAL DINING RESERVATION CTA BANNER
          (Exact Match to User Reference Image media_1794920022171_622f298d.png)
          - Deep burgundy card container with large rounded corners
          - Centered Gold Eyebrow: "RESERVE YOUR TABLE"
          - Heading: "Planning a Special Dining Experience?"
          - Subtitle: "Book your table now and let us take care of the perfect Italian dining experience for you."
          - White Pill Button: "Reserve Now →"
         ======================================================== */}
      <section className="w-full px-4 sm:px-6 md:px-10 lg:px-14 xl:px-20 max-w-[1720px] mx-auto pt-6 sm:pt-8 pb-2 sm:pb-4">
        <div className="relative w-full rounded-[28px] sm:rounded-[36px] md:rounded-[44px] overflow-hidden bg-gradient-to-br from-[#4A0E1B] via-[#350711] to-[#24040A] py-12 sm:py-16 md:py-18 px-6 sm:px-12 md:px-16 text-center text-white shadow-xl shadow-[#350711]/20 border border-white/10">
          
          {/* Subtle warm ambient glow behind heading */}
          <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-48 bg-[#FABE24]/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 max-w-2xl mx-auto space-y-4 sm:space-y-5">
            {/* Gold Eyebrow Tag */}
            <p className="font-hanken font-bold text-xs sm:text-[13px] uppercase tracking-[0.24em] text-[#FABE24] select-none">
              RESERVE YOUR TABLE
            </p>

            {/* Main Heading */}
            <h2 className="font-hanken text-3xl sm:text-4xl md:text-5xl lg:text-[46px] font-bold text-white tracking-tight leading-[1.18]">
              Planning a Special Dining Experience?
            </h2>

            {/* Subtitle Paragraph */}
            <p className="font-hanken text-sm sm:text-base font-normal leading-relaxed text-[#E0AEB9] max-w-xl mx-auto">
              Book your table now and let us take care of the perfect Italian dining experience for you.
            </p>

            {/* White Pill Button with Right Arrow */}
            <div className="pt-2 sm:pt-3">
              <Link
                to="/book-table"
                className="inline-flex items-center gap-2 px-7 sm:px-8 py-3 sm:py-3.5 rounded-full bg-white hover:bg-[#FAF5EF] text-[#4C1824] font-hanken font-semibold text-sm sm:text-[15px] shadow-lg shadow-black/25 hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer group"
              >
                <span>Reserve Now</span>
                <ArrowRight className="w-4 h-4 text-[#4C1824] group-hover:translate-x-1 transition-transform duration-200" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================
          Prerequisite Ordering Flow Modals
         ======================================================== */}
      {requirementModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 border border-[#EADBCC] shadow-2xl text-center space-y-4 relative animate-in fade-in zoom-in-95">
            <button
              onClick={() => setRequirementModal(null)}
              className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-[#FAF4EE] text-[#7A5B53] cursor-pointer transition-colors"
              aria-label="Close dialog"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Need Login */}
            {requirementModal === 'need_login' && (
              <>
                <div className="w-14 h-14 rounded-full bg-[#FAF3EB] border border-[#E8DACB] text-[#5B1A28] flex items-center justify-center mx-auto shadow-xs">
                  <LogIn className="w-7 h-7 text-[#5B1A28]" />
                </div>
                <div className="space-y-1.5">
                  <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#2B181C]">
                    Login Required
                  </h3>
                  <p className="text-xs sm:text-sm text-[#7A5B53] leading-relaxed">
                    You must be logged in with your account and seated at your reserved table to place food orders.
                  </p>
                </div>
                <div className="pt-2">
                  <Link
                    to="/login?redirect=/menu"
                    className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#5B1A28] hover:bg-[#43121D] text-white text-xs sm:text-sm font-semibold transition-all shadow-md cursor-pointer hover:scale-105 active:scale-95"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>Login to Continue</span>
                  </Link>
                </div>
              </>
            )}

            {/* Need Booking */}
            {requirementModal === 'need_booking' && (
              <>
                <div className="w-14 h-14 rounded-full bg-[#FAF3EB] border border-[#E8DACB] text-[#5B1A28] flex items-center justify-center mx-auto shadow-xs">
                  <Calendar className="w-7 h-7 text-[#5B1A28]" />
                </div>
                <div className="space-y-1.5">
                  <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#2B181C]">
                    Table Reservation Required
                  </h3>
                  <p className="text-xs sm:text-sm text-[#7A5B53] leading-relaxed">
                    You need an active table booking before ordering. Please book a table first and scan your table QR code when you arrive.
                  </p>
                </div>
                <div className="pt-2 space-y-2">
                  <Link
                    to="/book-table"
                    className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#5B1A28] hover:bg-[#43121D] text-white text-xs sm:text-sm font-semibold transition-all shadow-md cursor-pointer hover:scale-105 active:scale-95"
                  >
                    <Calendar className="w-4 h-4" />
                    <span>Book a Table Now</span>
                  </Link>
                  <Link
                    to="/qr"
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full border border-[#E8DACB] text-[#5B1A28] hover:bg-[#FAF3EB] text-xs font-semibold transition-all cursor-pointer"
                  >
                    <QrCode className="w-4 h-4" />
                    <span>View Table QR Codes</span>
                  </Link>
                </div>
              </>
            )}

            {/* Need Scan */}
            {requirementModal === 'need_scan' && (
              <>
                <div className="w-14 h-14 rounded-full bg-[#FAF3EB] border border-[#E8DACB] text-[#5B1A28] flex items-center justify-center mx-auto shadow-xs">
                  <QrCode className="w-7 h-7 text-[#5B1A28]" />
                </div>
                <div className="space-y-1.5">
                  <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#2B181C]">
                    Scan Table QR Code
                  </h3>
                  <p className="text-xs sm:text-sm text-[#7A5B53] leading-relaxed">
                    You have a reserved table ({userBooking?.tableNo || 'Table'}). Please scan the physical QR code on your table to unlock live ordering.
                  </p>
                </div>
                <div className="pt-2 space-y-2">
                  <Link
                    to="/qr"
                    className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#5B1A28] hover:bg-[#43121D] text-white text-xs sm:text-sm font-semibold transition-all shadow-md cursor-pointer hover:scale-105 active:scale-95"
                  >
                    <QrCode className="w-4 h-4" />
                    <span>Open Table QR Scanner</span>
                  </Link>

                  {userBooking && (
                    <button
                      onClick={() => {
                        const cleanT = String(userBooking.tableNo || 'T01').replace(/^Table\s*/i, '').trim();
                        sessionStorage.setItem('lunar_active_table', cleanT);
                        setRequirementModal(null);
                      }}
                      className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full border border-[#5B1A28] text-[#5B1A28] hover:bg-[#FAF3EB] text-xs font-semibold transition-all cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
                      <span>Simulate Seated at Table {userBooking.tableNo}</span>
                    </button>
                  )}
                </div>
              </>
            )}

          </div>
        </div>
      )}
    </div>
  );
};

export default MenuPage;