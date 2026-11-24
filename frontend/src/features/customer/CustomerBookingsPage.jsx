import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import CustomerNavTabs from '../../components/layout/CustomerNavTabs';
import { useAppStore } from '../../store/store';
import Button from '../../components/common/Button';
import { 
  Calendar, 
  CalendarCheck,
  Clock, 
  MapPin, 
  Users, 
  FileText, 
  CheckCircle2, 
  XCircle, 
  Eye, 
  X,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Info,
  Plus
} from 'lucide-react';

// Baseline reference bookings matching the exact design specification
const REFERENCE_DEMO_BOOKINGS = [
  {
    id: "BK-95586",
    userId: "cust-1",
    customerName: "Sophia Montgomery",
    contactNumber: "+1 (555) 392-8819",
    location: "Manhattan Flagship (Downtown 5th Ave)",
    date: "2026-11-22",
    time: "09:30 AM",
    guests: "2 People",
    tableNo: "T01",
    diningArea: "Main Dining",
    specialRequests: "Window booth requested for morning coffee & breakfast tasting.",
    status: "Confirmed",
    sessionId: "000001",
    advancePaid: 50.00
  },
  {
    id: "BK-17027",
    userId: "cust-1",
    customerName: "Sophia Montgomery",
    contactNumber: "+1 (555) 392-8819",
    location: "Manhattan Flagship (Downtown 5th Ave)",
    date: "2026-11-14",
    time: "07:00 PM",
    guests: "4 People",
    tableNo: "T04",
    diningArea: "Main Dining",
    specialRequests: "Anniversary celebration, romantic booth setup.",
    status: "Completed",
    sessionId: "000002",
    advancePaid: 50.00
  },
  {
    id: "BK-10234",
    userId: "cust-1",
    customerName: "Sophia Montgomery",
    contactNumber: "+1 (555) 392-8819",
    location: "Manhattan Flagship (Downtown 5th Ave)",
    date: "2026-11-10",
    time: "08:00 PM",
    guests: "6 People",
    tableNo: "T06",
    diningArea: "Outdoor Area",
    specialRequests: "Outdoor terrace seating with heaters.",
    status: "Cancelled",
    sessionId: "000003",
    advancePaid: 0.00
  },
  {
    id: "BK-09876",
    userId: "cust-1",
    customerName: "Sophia Montgomery",
    contactNumber: "+1 (555) 392-8819",
    location: "Manhattan Flagship (Downtown 5th Ave)",
    date: "2026-11-05",
    time: "07:30 PM",
    guests: "2 People",
    tableNo: "T02",
    diningArea: "Garden Area",
    specialRequests: "Garden courtyard seating with floral arrangement.",
    status: "Confirmed",
    sessionId: "000004",
    advancePaid: 50.00
  },
  {
    id: "BK-07654",
    userId: "cust-1",
    customerName: "Sophia Montgomery",
    contactNumber: "+1 (555) 392-8819",
    location: "Manhattan Flagship (Downtown 5th Ave)",
    date: "2026-10-28",
    time: "08:15 PM",
    guests: "5 People",
    tableNo: "T05",
    diningArea: "Main Dining",
    specialRequests: "Executive family dining booth.",
    status: "Completed",
    sessionId: "000005",
    advancePaid: 50.00
  }
];

export const CustomerBookingsPage = () => {
  const { currentUser } = useAuth();
  const { bookings, cancelBooking } = useAppStore();
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [activeFilter, setActiveFilter] = useState('all'); // 'all' | 'upcoming' | 'completed' | 'cancelled'
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  // Format date helper: "Nov 22, 2026"
  const formatBookingDate = (dateStr) => {
    if (!dateStr) return '';
    if (/^[A-Za-z]{3}\s+\d{1,2},\s+\d{4}$/.test(dateStr)) return dateStr;
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const month = months[d.getMonth()];
      const day = String(d.getDate()).padStart(2, '0');
      const year = d.getFullYear();
      return `${month} ${day}, ${year}`;
    } catch {
      return dateStr;
    }
  };

  // Format table identifier helper: "T01", "T04", "T06"
  const formatTableNo = (booking) => {
    const raw = booking.tableNo || booking.table || 'T01';
    const clean = String(raw).replace(/^Table\s*/i, '').replace('-', '').trim();
    if (/^\d+$/.test(clean)) {
      return `T${clean.padStart(2, '0')}`;
    }
    return clean || 'T01';
  };

  // Get Dining Area helper
  const getDiningArea = (booking) => {
    if (booking.diningArea) return booking.diningArea;
    if (booking.tableDetails?.area) return booking.tableDetails.area;
    if (booking.diningPreference) {
      if (booking.diningPreference.includes('Outdoor')) return 'Outdoor Area';
      if (booking.diningPreference.includes('Garden')) return 'Garden Area';
      return 'Main Dining';
    }
    if (booking.location) {
      const loc = booking.location.toLowerCase();
      if (loc.includes('outdoor') || loc.includes('terrace')) return 'Outdoor Area';
      if (loc.includes('garden')) return 'Garden Area';
      return 'Main Dining';
    }
    return 'Main Dining';
  };

  // Format guests helper: "2 People"
  const formatGuests = (booking) => {
    if (!booking.guests) return '2 People';
    const g = String(booking.guests);
    if (/people|guests|person/i.test(g)) return g;
    return `${g} People`;
  };

  // Merge store bookings with reference baseline demo entries
  const allBookings = useMemo(() => {
    const userStoreBookings = bookings.filter(
      b => b.userId === currentUser?.id || !b.userId || b.userId === 'cust-1'
    );

    // Merge in reference items if not already present
    const combined = [...userStoreBookings];
    REFERENCE_DEMO_BOOKINGS.forEach(ref => {
      if (!combined.some(b => b.id === ref.id)) {
        combined.push(ref);
      }
    });

    return combined;
  }, [bookings, currentUser]);

  // Apply tab / dropdown filter
  const filteredBookings = useMemo(() => {
    return allBookings.filter(booking => {
      const status = (booking.status || '').toLowerCase();
      if (activeFilter === 'upcoming') {
        return status === 'confirmed' || status === 'checked-in';
      }
      if (activeFilter === 'completed') {
        return status === 'completed';
      }
      if (activeFilter === 'cancelled') {
        return status === 'cancelled';
      }
      return true; // 'all'
    });
  }, [allBookings, activeFilter]);

  // Pagination calculation
  const totalPages = Math.ceil(filteredBookings.length / pageSize) || 1;
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, filteredBookings.length);
  const currentBookings = filteredBookings.slice(startIndex, endIndex);

  // Status Badge Component
  const renderStatusBadge = (status) => {
    const s = (status || '').toLowerCase();
    if (s === 'confirmed' || s === 'checked-in') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#E8F8EE] text-[#16A34A] border border-[#BFF0D2]/60">
          <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A]" />
          Confirmed
        </span>
      );
    }
    if (s === 'completed') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#FFF4E5] text-[#D97706] border border-[#FDE1BF]/60">
          <Clock className="w-3.5 h-3.5 text-[#D97706]" />
          Completed
        </span>
      );
    }
    if (s === 'cancelled') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#FEECEB] text-[#DC2626] border border-[#FBC5C2]/60">
          <XCircle className="w-3.5 h-3.5 text-[#DC2626]" />
          Cancelled
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#F5F2F0] text-[#75696B] border border-[#E5DDD9]">
        {status}
      </span>
    );
  };

  const handleCancel = (bookingId) => {
    if (window.confirm(`Are you sure you wish to cancel reservation ${bookingId}?`)) {
      cancelBooking(bookingId);
      if (selectedBooking && selectedBooking.id === bookingId) {
        setSelectedBooking(prev => ({ ...prev, status: 'Cancelled' }));
      }
    }
  };

  const dropdownLabels = {
    all: 'All Bookings',
    upcoming: 'Upcoming',
    completed: 'Completed',
    cancelled: 'Cancelled'
  };

  return (
    <div className="bg-[#FAF7F2] min-h-screen pb-20 font-hanken">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-7">
        
        {/* Navigation tabs for Customer Portal */}
        <CustomerNavTabs
          rightElement={
            <Link to="/book-table">
              <Button variant="primary" size="sm" icon={Plus}>
                Book New Table
              </Button>
            </Link>
          }
        />

        {/* Header matching Reference Image */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-1">
          <div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#5B1121] tracking-tight">
              Table Booking History
            </h1>
            <p className="text-[#6E6466] text-sm sm:text-[15px] mt-1 font-sans">
              View your past and upcoming table reservations.
            </p>
          </div>

          {/* Top Right Filter Pill Dropdown */}
          <div className="relative self-start sm:self-auto">
            <div className="inline-flex items-center gap-2.5 bg-white border border-[#E5DDD9] rounded-full px-4 py-2 shadow-xs text-xs sm:text-sm font-medium text-[#4A3B32] hover:bg-[#FAF7F2] transition cursor-pointer">
              <span>{dropdownLabels[activeFilter] || 'All Bookings'}</span>
              <ChevronDown className="w-4 h-4 text-[#5B1121]" />
              <select
                value={activeFilter}
                onChange={(e) => {
                  setActiveFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                aria-label="Filter bookings"
              >
                <option value="all">All Bookings</option>
                <option value="upcoming">Upcoming</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>
        </div>

        {/* Main Card Container */}
        <div className="bg-white rounded-3xl p-5 sm:p-7 shadow-[0_4px_24px_rgba(0,0,0,0.03)] border border-[#EFE7E4] space-y-6">
          
          {/* Filter Tabs matching Reference Image */}
          <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
            <button
              onClick={() => { setActiveFilter('all'); setCurrentPage(1); }}
              className={`px-4 sm:px-5 py-2 rounded-full text-xs sm:text-sm font-medium flex items-center gap-2 transition cursor-pointer ${
                activeFilter === 'all'
                  ? 'bg-[#671628] text-white shadow-xs'
                  : 'bg-white border border-[#671628]/35 text-[#671628] hover:bg-[#671628]/5'
              }`}
            >
              <Calendar className="w-4 h-4" />
              <span>All Bookings</span>
            </button>

            <button
              onClick={() => { setActiveFilter('upcoming'); setCurrentPage(1); }}
              className={`px-4 sm:px-5 py-2 rounded-full text-xs sm:text-sm font-medium flex items-center gap-2 transition cursor-pointer ${
                activeFilter === 'upcoming'
                  ? 'bg-[#671628] text-white shadow-xs'
                  : 'bg-white border border-[#671628]/35 text-[#671628] hover:bg-[#671628]/5'
              }`}
            >
              <CalendarCheck className="w-4 h-4" />
              <span>Upcoming</span>
            </button>

            <button
              onClick={() => { setActiveFilter('completed'); setCurrentPage(1); }}
              className={`px-4 sm:px-5 py-2 rounded-full text-xs sm:text-sm font-medium flex items-center gap-2 transition cursor-pointer ${
                activeFilter === 'completed'
                  ? 'bg-[#671628] text-white shadow-xs'
                  : 'bg-white border border-[#671628]/35 text-[#671628] hover:bg-[#671628]/5'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Completed</span>
            </button>

            <button
              onClick={() => { setActiveFilter('cancelled'); setCurrentPage(1); }}
              className={`px-4 sm:px-5 py-2 rounded-full text-xs sm:text-sm font-medium flex items-center gap-2 transition cursor-pointer ${
                activeFilter === 'cancelled'
                  ? 'bg-[#671628] text-white shadow-xs'
                  : 'bg-white border border-[#671628]/35 text-[#671628] hover:bg-[#671628]/5'
              }`}
            >
              <XCircle className="w-4 h-4" />
              <span>Cancelled</span>
            </button>
          </div>

          {/* Table Container */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[860px]">
              {/* Pill-shaped Dark Maroon Table Header */}
              <thead>
                <tr className="bg-[#671628] text-white text-xs sm:text-sm font-medium">
                  <th className="py-3 px-3 sm:px-4 text-center rounded-l-xl w-12">#</th>
                  <th className="py-3 px-3 sm:px-4 w-32">Booking ID</th>
                  <th className="py-3 px-3 sm:px-4 w-32">Date</th>
                  <th className="py-3 px-3 sm:px-4 w-28">Time</th>
                  <th className="py-3 px-3 sm:px-4 w-28">Guests</th>
                  <th className="py-3 px-3 sm:px-4 w-24">Table</th>
                  <th className="py-3 px-3 sm:px-4 w-36">Dining Area</th>
                  <th className="py-3 px-3 sm:px-4 text-center w-36">Status</th>
                  <th className="py-3 px-3 sm:px-4 text-center rounded-r-xl w-56">Actions</th>
                </tr>
              </thead>

              {/* Table Body */}
              <tbody className="divide-y divide-[#F4EBE8] text-xs sm:text-sm">
                {currentBookings.length === 0 ? (
                  <tr>
                    <td colSpan="9" className="py-12 text-center text-[#75696B]">
                      No table bookings found matching "{dropdownLabels[activeFilter]}".
                    </td>
                  </tr>
                ) : (
                  currentBookings.map((booking, index) => {
                    const statusLower = (booking.status || '').toLowerCase();
                    const isUpcoming = statusLower === 'confirmed' || statusLower === 'checked-in';
                    const isFirstRow = index === 0 && currentPage === 1;

                    return (
                      <tr 
                        key={booking.id}
                        className={`transition-colors duration-150 ${
                          isFirstRow ? 'bg-[#FFF9F7]' : 'bg-white'
                        } hover:bg-[#FAF5F3]`}
                      >
                        {/* # */}
                        <td className="py-4 px-3 sm:px-4 text-center font-medium text-[#4A3F41]">
                          {startIndex + index + 1}
                        </td>

                        {/* Booking ID */}
                        <td className="py-4 px-3 sm:px-4 font-semibold text-[#2D2224]">
                          {booking.id}
                        </td>

                        {/* Date */}
                        <td className="py-4 px-3 sm:px-4 text-[#4A3F41]">
                          {formatBookingDate(booking.date)}
                        </td>

                        {/* Time */}
                        <td className="py-4 px-3 sm:px-4 text-[#4A3F41]">
                          {booking.time}
                        </td>

                        {/* Guests */}
                        <td className="py-4 px-3 sm:px-4 text-[#4A3F41]">
                          {formatGuests(booking)}
                        </td>

                        {/* Table */}
                        <td className="py-4 px-3 sm:px-4 font-medium text-[#4A3F41]">
                          {formatTableNo(booking)}
                        </td>

                        {/* Dining Area */}
                        <td className="py-4 px-3 sm:px-4 text-[#4A3F41]">
                          {getDiningArea(booking)}
                        </td>

                        {/* Status */}
                        <td className="py-4 px-3 sm:px-4 text-center">
                          {renderStatusBadge(booking.status)}
                        </td>

                        {/* Actions */}
                        <td className="py-4 px-3 sm:px-4 text-center">
                          <div className="flex items-center justify-center gap-2">
                            {/* View Details Button */}
                            <button
                              onClick={() => setSelectedBooking(booking)}
                              className="rounded-full border border-[#671628] text-[#671628] hover:bg-[#671628]/5 px-3 py-1 text-xs font-medium flex items-center gap-1.5 transition cursor-pointer"
                              title="View voucher details"
                            >
                              <Eye className="w-3.5 h-3.5 text-[#671628]" />
                              <span>View Details</span>
                            </button>

                            {/* Cancel Button */}
                            {isUpcoming ? (
                              <button
                                onClick={() => handleCancel(booking.id)}
                                className={`rounded-full px-3 py-1 text-xs font-medium flex items-center gap-1 transition cursor-pointer ${
                                  isFirstRow
                                    ? 'bg-[#671628] text-white hover:bg-[#521120]'
                                    : 'border border-[#671628] text-[#671628] hover:bg-[#671628]/10'
                                }`}
                                title="Cancel booking"
                              >
                                <X className="w-3.5 h-3.5" />
                                <span>Cancel</span>
                              </button>
                            ) : (
                              <button
                                disabled
                                className="rounded-full border border-[#ECE4E1] bg-[#FAF8F7] text-[#C2B7B4] px-3 py-1 text-xs font-medium flex items-center gap-1 opacity-60 cursor-not-allowed select-none"
                                title="Cannot cancel past or cancelled bookings"
                              >
                                <X className="w-3.5 h-3.5 text-[#C2B7B4]" />
                                <span>Cancel</span>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Footer: Count and Pagination matching Reference Image */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-[#F4EBE8]/60">
            {/* Info Count */}
            <div className="flex items-center gap-1.5 text-xs text-[#796B6E]">
              <Info className="w-3.5 h-3.5 text-[#796B6E]" />
              <span>
                Showing {filteredBookings.length === 0 ? 0 : startIndex + 1}-{endIndex} of {filteredBookings.length} bookings
              </span>
            </div>

            {/* Pagination Controls */}
            {totalPages > 0 && (
              <div className="flex items-center gap-2 self-end sm:self-auto">
                {/* Previous */}
                <button
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="w-7 h-7 rounded-full border border-[#E8DDD8] flex items-center justify-center text-[#796B6E] hover:bg-[#FAF7F2] disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
                  title="Previous page"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>

                {/* Page numbers */}
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                  <button
                    key={pageNum}
                    onClick={() => setCurrentPage(pageNum)}
                    className={`w-7 h-7 rounded-full text-xs font-semibold flex items-center justify-center transition cursor-pointer ${
                      currentPage === pageNum
                        ? 'bg-[#671628] text-white shadow-xs'
                        : 'border border-[#E8DDD8] text-[#796B6E] hover:bg-[#FAF7F2]'
                    }`}
                  >
                    {pageNum}
                  </button>
                ))}

                {/* Next */}
                <button
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="w-7 h-7 rounded-full border border-[#E8DDD8] flex items-center justify-center text-[#796B6E] hover:bg-[#FAF7F2] disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
                  title="Next page"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Detailed Modal Voucher View */}
        {selectedBooking && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-lg w-full p-7 border border-[#E8DDD8] shadow-2xl space-y-6 relative animate-fadeIn">
              <button
                onClick={() => setSelectedBooking(null)}
                className="absolute top-5 right-5 p-2 rounded-full hover:bg-[#F4EDE8] text-[#75696B] transition cursor-pointer"
                title="Close"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="space-y-1">
                <span className="text-xs font-bold uppercase tracking-wider text-[#671628]">
                  Reservation Voucher
                </span>
                <h3 className="font-serif text-2xl font-bold text-[#2D2528]">
                  Booking Reference: {selectedBooking.id}
                </h3>
              </div>

              <div className="bg-[#FAF7F2] p-5 rounded-2xl border border-[#E8DDD8] space-y-3 text-sm">
                <div className="flex justify-between items-center pb-2.5 border-b border-[#E8DDD8]">
                  <span className="text-[#75696B]">Current Status</span>
                  {renderStatusBadge(selectedBooking.status)}
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[#75696B]">Guest Name</span>
                  <span className="font-semibold text-[#2D2528]">{selectedBooking.customerName || 'Sophia Montgomery'}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[#75696B]">Contact</span>
                  <span className="font-semibold text-[#2D2528]">{selectedBooking.contactNumber || '+1 (555) 392-8819'}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[#75696B]">Date & Time</span>
                  <span className="font-semibold text-[#2D2528]">
                    {formatBookingDate(selectedBooking.date)} at {selectedBooking.time}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[#75696B]">Party Size</span>
                  <span className="font-semibold text-[#2D2528]">{formatGuests(selectedBooking)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[#75696B]">Assigned Table</span>
                  <span className="font-bold text-[#671628] bg-white px-2.5 py-0.5 rounded-md border border-[#E8DDD8]">
                    {formatTableNo(selectedBooking)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[#75696B]">Dining Area</span>
                  <span className="font-semibold text-[#2D2528]">{getDiningArea(selectedBooking)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[#75696B]">Location</span>
                  <span className="font-semibold text-[#2D2528] text-right truncate max-w-[200px]">
                    {selectedBooking.location || 'Main Dining Room'}
                  </span>
                </div>
                {selectedBooking.specialRequests && (
                  <div className="pt-2 border-t border-[#E8DDD8]">
                    <span className="text-[#75696B] text-xs block mb-1">Special Notes / Requests:</span>
                    <p className="text-xs italic text-[#2D2528] bg-white p-2.5 rounded-lg border border-[#E8DDD8]">
                      "{selectedBooking.specialRequests}"
                    </p>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                {((selectedBooking.status || '').toLowerCase() === 'confirmed' ||
                  (selectedBooking.status || '').toLowerCase() === 'checked-in') && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-red-700 hover:bg-red-50"
                    onClick={() => handleCancel(selectedBooking.id)}
                  >
                    Cancel Booking
                  </Button>
                )}
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => setSelectedBooking(null)}
                >
                  Close Voucher
                </Button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default CustomerBookingsPage;
