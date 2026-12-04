import React, { useState, useRef, useEffect } from 'react';
import AdminSidebar from './components/AdminSidebar';
import { useAuth } from '../../hooks/useAuth';
import { useAppStore } from '../../store/store';
import { formatCurrency, formatDate } from '../../utils/helpers';
import { 
  Menu, 
  Bell, 
  Calendar, 
  User, 
  ShoppingBag, 
  Users, 
  Box, 
  BarChart3, 
  CalendarDays,
  CheckCircle2,
  Clock,
  Search,
  Filter,
  ShieldCheck,
  TrendingUp,
  CreditCard,
  Mail,
  Phone,
  Briefcase,
  ChevronDown,
  LogOut,
  X
} from 'lucide-react';

import AdminDashboard from './tabs/AdminDashboard';
import OrderManagementAdmin from './tabs/OrderManagementAdmin';
import OrderHistoryAdmin from './tabs/OrderHistoryAdmin';
import ReservationManagementAdmin from './tabs/ReservationManagementAdmin';
import ReservationHistoryAdmin from './tabs/ReservationHistoryAdmin';
import FoodItemsAdmin from './tabs/FoodItemsAdmin';
import CategoriesAdmin from './tabs/CategoriesAdmin';
import FoodMenuManagement from './tabs/FoodMenuManagement';
import TableManagementAdmin from './tabs/TableManagementAdmin';
import TablesAdmin from './tabs/TablesAdmin';
import TableSectionsAdmin from './tabs/TableSectionsAdmin';
import StaffDirectoryAdmin from './tabs/StaffDirectoryAdmin';
import RolesPermissionsAdmin from './tabs/RolesPermissionsAdmin';
import SalesReportsAdmin from './tabs/SalesReportsAdmin';
import OrderReportsAdmin from './tabs/OrderReportsAdmin';
import AdminProfileTab, {
  getInitialAdminProfile,
  FALLBACK_ADMIN_AVATAR
} from './tabs/AdminProfileTab';

export const AdminPortal = ({ basePath = '/admin', portalRoleLabel = 'Admin' } = {}) => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [activeSubTab, setActiveSubTab] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { currentUser, logout } = useAuth();
  const { orders = [], bookings = [], sessions = [] } = useAppStore();
  const [adminProfile, setAdminProfile] = useState(() => getInitialAdminProfile(currentUser));

  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [dateDropdownOpen, setDateDropdownOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const profileDropdownRef = useRef(null);
  const dateDropdownRef = useRef(null);
  const notifDropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileDropdownRef.current && !profileDropdownRef.current.contains(e.target)) {
        setProfileDropdownOpen(false);
      }
      if (dateDropdownRef.current && !dateDropdownRef.current.contains(e.target)) {
        setDateDropdownOpen(false);
      }
      if (notifDropdownRef.current && !notifDropdownRef.current.contains(e.target)) {
        setNotificationsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, []);

  const handleSelectTab = (tabId, subTabId) => {
    setActiveTab(tabId);
    setActiveSubTab(subTabId || '');
  };

  const getHeaderTitle = () => {
    switch (activeTab) {
      case 'dashboard': return 'Dashboard';
      case 'orders': return 'Orders';
      case 'reservations': return 'Reservation';
      case 'food-menu': 
        return 'Menu Management';
      case 'table-mgmt': 
        return 'Table Management';
      case 'staff-mgmt': 
        return 'Staff Management';
      case 'reports':
        return 'Reports';
      case 'my-profile': return 'Super Administrator Profile';
      default: return 'LUNAR Admin Portal';
    }
  };

  return (
    <div className="h-screen bg-[#FAF4F0] flex font-hanken overflow-hidden">
      {/* 
        ========================================================
        ADMIN SIDEBAR (MATCHING EXACT REFERENCE IMAGE 1 & 2)
        - Lunar Leaf Branding + Burgundy Curved Card Header
        - Clean Ivory/Cream background
        - Active Dashboard Burgundy Pill
        - Expandable Accordion Menu with Sub-Items
        - Settings & My Profile at bottom
        ======================================================== 
      */}
      <AdminSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        activeTab={activeTab}
        activeSubTab={activeSubTab}
        onSelectTab={handleSelectTab}
        basePath={basePath}
      />

      {/* Main Content Area - Fixed height viewport with scrollable main body */}
      <div className="flex-1 lg:pl-64 flex flex-col h-screen overflow-hidden bg-[#FAF4F0] min-w-0">
        
        {/* Top Header - Fixed at top, never scrolls */}
        <header className="h-14 sm:h-16 shrink-0 bg-[#FAF4F0] border-b border-[#EFE6DE] px-3.5 sm:px-8 flex items-center justify-between gap-2 sticky top-0 z-30 shadow-2xs">
          <div className="flex items-center gap-2 sm:gap-4 min-w-0">
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-1.5 -ml-1 rounded-lg text-[#5B1123] hover:bg-[#FDF2F4] transition-colors cursor-pointer shrink-0"
              aria-label="Open sidebar"
            >
              <Menu size={21} className="text-[#5B1123]" strokeWidth={2.4} />
            </button>
            <div className="min-w-0">
              <h2 className="font-hanken text-base sm:text-2xl font-bold text-[#5B1123] tracking-tight leading-none truncate">
                {activeTab === 'dashboard' ? 'Dashboard' : getHeaderTitle()}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            {/* Date Range Pill */}
            <div className="relative" ref={dateDropdownRef}>
              <button
                type="button"
                onClick={() => setDateDropdownOpen(!dateDropdownOpen)}
                className="flex items-center gap-1.5 sm:gap-2.5 px-2.5 sm:px-4 py-1.5 rounded-full bg-white border border-[#EFE6DE] text-[11px] sm:text-xs font-medium text-[#33151C] shadow-2xs hover:border-[#5B1123]/30 transition-colors cursor-pointer select-none whitespace-nowrap"
              >
                <Calendar size={14} className="text-[#6C5A59] shrink-0" />
                <span className="sm:hidden">Nov 24</span>
                <span className="hidden sm:inline">Today, Nov 24, 2026</span>
                <ChevronDown size={13} className="text-[#6C5A59] shrink-0" />
              </button>
              {dateDropdownOpen && (
                <div className="absolute right-0 top-full mt-2 w-52 max-w-[calc(100vw-1.5rem)] bg-white border border-[#EFE6DE] rounded-2xl shadow-xl z-50 p-3.5 text-xs text-[#33151C] animate-in fade-in duration-150">
                  <p className="font-bold text-[#33151C] mb-1">Calendar Range</p>
                  <p className="text-[11px] text-[#6C5A59]">Viewing live restaurant metrics for today.</p>
                </div>
              )}
            </div>

            {/* Notification Bell */}
            <div className="relative" ref={notifDropdownRef}>
              <button 
                type="button"
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white hover:bg-[#FDF2F4] border border-[#EFE6DE] flex items-center justify-center text-[#5B1123] transition-colors cursor-pointer shadow-2xs"
                aria-label="Notifications"
              >
                <Bell size={16} strokeWidth={2} />
              </button>
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#941B3B] text-white text-[10px] font-bold flex items-center justify-center border-2 border-white">
                1
              </span>
              {notificationsOpen && (
                <div className="fixed left-3 right-3 top-16 sm:absolute sm:left-auto sm:right-0 sm:top-full sm:mt-2 sm:w-72 bg-white border border-[#EFE6DE] rounded-2xl shadow-xl z-50 p-4 text-xs text-[#33151C] space-y-2 animate-in fade-in duration-150">
                  <div className="flex items-center justify-between pb-2 border-b border-[#EFE6DE]">
                    <span className="font-bold text-sm text-[#33151C]">Notifications</span>
                    <span className="text-[11px] font-bold text-[#5B1123]">1 New</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#FDF2F4] border border-[#EFE6DE] flex items-start gap-2.5">
                    <span className="w-2 h-2 rounded-full bg-[#5B1123] mt-1 shrink-0" />
                    <div>
                      <p className="font-bold text-[#33151C]">Peak Hour Alert</p>
                      <p className="text-[11px] text-[#6C5A59] mt-0.5">Dinner rush active: 28/40 tables occupied.</p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Administrator Profile Pill */}
            <div className="relative" ref={profileDropdownRef}>
              <button
                type="button"
                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                className="flex items-center gap-2 sm:gap-2.5 sm:pl-1 cursor-pointer text-left hover:opacity-90 transition-opacity select-none shrink-0"
                aria-label="Profile menu"
              >
                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#5B1123] text-white flex items-center justify-center font-bold text-xs shadow-xs shrink-0 overflow-hidden border border-[#E8DDD8]">
                  {adminProfile.avatar ? (
                    <img
                      src={adminProfile.avatar}
                      alt={adminProfile.name}
                      onError={(e) => {
                        e.target.src = FALLBACK_ADMIN_AVATAR;
                      }}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    'KM'
                  )}
                </div>
                <div className="hidden sm:block text-left whitespace-nowrap">
                  <p className="text-xs font-bold text-[#33151C] leading-none">
                    Kuruva Mahesh
                  </p>
                  <p className="text-[10px] font-medium text-[#8A7A78] leading-none mt-1">
                    {portalRoleLabel}
                  </p>
                </div>
                <ChevronDown size={14} className="hidden sm:block text-[#6C5A59] shrink-0" />
              </button>
              {profileDropdownOpen && (
                <div className="absolute right-0 top-full mt-2 w-52 sm:w-48 max-w-[calc(100vw-1.5rem)] bg-white border border-[#EFE6DE] rounded-2xl shadow-xl z-50 py-2 text-xs text-[#33151C] animate-in fade-in duration-150">
                  <div className="px-4 py-2 border-b border-[#EFE6DE]">
                    <p className="font-bold text-xs text-[#33151C] truncate">Kuruva Mahesh</p>
                    <p className="text-[11px] text-[#6C5A59] truncate">
                      {portalRoleLabel === 'Manager' ? 'Manager' : 'Super Administrator'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => { handleSelectTab('my-profile'); setProfileDropdownOpen(false); }}
                    className="w-full text-left px-4 py-2.5 sm:py-2 hover:bg-[#FDF2F4] hover:text-[#5B1123] font-medium flex items-center gap-2 cursor-pointer"
                  >
                    <User size={14} className="shrink-0" />
                    <span>My Profile</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => { if (logout) logout(); window.location.href = '/login'; }}
                    className="w-full text-left px-4 py-2.5 sm:py-2 hover:bg-rose-50 text-rose-600 font-medium flex items-center gap-2 border-t border-[#EFE6DE] cursor-pointer"
                  >
                    <LogOut size={14} className="shrink-0" />
                    <span>Logout</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Dynamic Page Tab Rendering - Scrollable viewport, navbar stays fixed */}
        <main className="px-3.5 sm:px-8 pb-8 pt-3 flex-1 overflow-y-auto overflow-x-hidden">
          {/* 1. Dashboard */}
          {activeTab === 'dashboard' && (
            <AdminDashboard onNavigateTab={handleSelectTab} />
          )}

          {/* 2. Orders Tab - Matching Image 1 exactly */}
          {activeTab === 'orders' && (
            activeSubTab === 'order-history' ? (
              <OrderHistoryAdmin />
            ) : (
              <OrderManagementAdmin />
            )
          )}

          {/* 3. Reservations Tab */}
          {activeTab === 'reservations' && (
            activeSubTab === 'reservation-history' ? (
              <ReservationHistoryAdmin />
            ) : (
              <ReservationManagementAdmin />
            )
          )}

          {/* 4. Menu Management Tab */}
          {activeTab === 'food-menu' && (
            activeSubTab === 'categories' ? (
              <CategoriesAdmin />
            ) : (
              <FoodItemsAdmin />
            )
          )}

          {/* 5. Table Management Tab */}
          {activeTab === 'table-mgmt' && (
            activeSubTab === 'table-sections' ? (
              <TableSectionsAdmin />
            ) : (
              <TablesAdmin />
            )
          )}

          {/* 7. Staff Management Tab */}
          {activeTab === 'staff-mgmt' && (
            activeSubTab === 'roles-permissions' ? (
              <RolesPermissionsAdmin />
            ) : (
              <StaffDirectoryAdmin activeSubTab={activeSubTab} key={activeSubTab} />
            )
          )}

          {/* 8. Reports Tab */}
          {activeTab === 'reports' && (
            activeSubTab === 'order-reports' ? (
              <OrderReportsAdmin />
            ) : (
              <SalesReportsAdmin />
            )
          )}

          {/* 11. My Profile Tab */}
          {activeTab === 'my-profile' && (
            <AdminProfileTab
              currentUser={currentUser}
              profileData={adminProfile}
              onProfileChange={setAdminProfile}
              onLogout={() => {
                if (logout) logout();
                window.location.href = '/login';
              }}
            />
          )}
        </main>

      </div>
    </div>
  );
};

export default AdminPortal;
