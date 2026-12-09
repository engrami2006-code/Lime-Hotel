import React, { useMemo, useState } from 'react';
import { Search, FileText, XCircle, CheckCircle2, Clock, X } from 'lucide-react';
import { useHotel } from '../context/HotelContext';
import type { Reservation, ReservationStatus } from '../types/hotel';
import {
  canCancelReservation,
  formatCurrency,
  formatDisplayDate,
  getTodayIso,
} from '../utils/bookingEngine';

const STATUS_FILTERS: Array<ReservationStatus | 'All'> = [
  'All',
  'Confirmed',
  'Checked In',
  'Pending',
  'Cancelled',
];

export const MyBookingsPage: React.FC = () => {
  const { reservations, cancelReservation, navigate } = useHotel();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<ReservationStatus | 'All'>('All');
  const [selectedReservation, setSelectedReservation] = useState<Reservation | null>(null);
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);

  const todayIso = getTodayIso();

  const filteredReservations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return reservations.filter((res) => {
      if (statusFilter !== 'All' && res.status !== statusFilter) return false;
      if (q) {
        const text =
          `${res.referenceCode} ${res.roomName} ${res.guest.fullName} ${res.guest.email}`.toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });
  }, [reservations, searchQuery, statusFilter]);

  const handleConfirmCancel = (id: string) => {
    cancelReservation(id);
    setConfirmCancelId(null);
    if (selectedReservation?.id === id) {
      setSelectedReservation((prev) =>
        prev ? { ...prev, status: 'Cancelled', paymentStatus: 'Refunded' } : null,
      );
    }
  };

  return (
    <div className="bg-[#FAF8F4] min-h-screen pb-20">
      <section className="bg-[#EFECE4] border-b border-[#E2DDD0] py-12">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#6C9B23] mb-2">
              Guest Portal
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#143024]">
              My Bookings &amp; Stays
            </h1>
          </div>
          <button
            type="button"
            onClick={() => navigate({ page: 'booking' })}
            className="px-5 py-2.5 text-sm font-medium text-[#FAF8F4] bg-[#143024] hover:bg-[#1B3F30] rounded-lg transition-colors self-start md:self-auto whitespace-nowrap shrink-0 cursor-pointer"
          >
            New Reservation
          </button>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-10 space-y-6">
        {/* Search & Filter Toolbar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[#E6E1D6]">
          <div role="tablist" aria-label="Filter bookings by status" className="flex flex-wrap gap-1.5">
            {STATUS_FILTERS.map((status) => {
              const active = statusFilter === status;
              return (
                <button
                  key={status}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setStatusFilter(status)}
                  className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#143024] text-[#FAF8F4]'
                      : 'bg-[#EFECE4] text-[#3C423E] hover:bg-[#E4DFD3]'
                  }`}
                >
                  {status}
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-80">
            <Search
              className="w-4 h-4 text-[#5A605C] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label="Search by booking reference, guest name, or email"
              placeholder="Reference (LIME-...) or guest..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-10 pl-9 pr-3 rounded-lg bg-white border border-[#DCD6C8] text-sm"
            />
          </div>
        </div>

        {/* Reservations List */}
        {filteredReservations.length === 0 ? (
          <div className="bg-white rounded-xl border border-[#E6E1D6] p-12 text-center space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-[#143024]">
              No matching reservations found
            </h2>
            <p className="text-sm text-[#5A605C] max-w-md mx-auto">
              Clear your search filter or reserve a new suite at LIME HOTEL.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setStatusFilter('All');
              }}
              className="px-5 py-2.5 bg-[#143024] text-[#FAF8F4] text-sm font-medium rounded-lg cursor-pointer"
            >
              Show All Reservations
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredReservations.map((res) => {
              const eligibleToCancel = canCancelReservation(res, todayIso);
              const isConfirmingCancel = confirmCancelId === res.id;

              return (
                <article
                  key={res.id}
                  className="bg-white rounded-xl border border-[#E6E1D6] p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
                >
                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                      <span className="font-mono font-semibold text-[#143024] tabular-nums">
                        {res.referenceCode}
                      </span>
                      <span aria-hidden="true" className="text-[#B8B2A4]">
                        ·
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 font-semibold ${
                          res.status === 'Confirmed' || res.status === 'Checked In'
                            ? 'text-[#25523F]'
                            : res.status === 'Pending'
                              ? 'text-[#9A6700]'
                              : 'text-[#B42318]'
                        }`}
                      >
                        {res.status === 'Cancelled' ? (
                          <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : res.status === 'Pending' ? (
                          <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                        {res.status}
                      </span>
                      <span aria-hidden="true" className="text-[#B8B2A4]">
                        ·
                      </span>
                      <span className="text-[#5A605C]">Payment: {res.paymentStatus}</span>
                    </div>

                    <h2 className="font-serif text-2xl font-semibold text-[#143024]">
                      {res.roomName}
                    </h2>

                    <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-[#4B524E]">
                      <span className="tabular-nums">
                        {formatDisplayDate(res.checkIn)} — {formatDisplayDate(res.checkOut)} (
                        {res.nights} nights)
                      </span>
                      <span>
                        Guest: <strong className="font-medium text-[#1E211F]">{res.guest.fullName}</strong>
                      </span>
                      <span>
                        {res.roomsCount} {res.roomsCount === 1 ? 'Suite' : 'Suites'} ·{' '}
                        {res.adults + res.children} Guests
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between gap-4 pt-4 lg:pt-0 border-t lg:border-t-0 border-[#EFECE4]">
                    <div className="lg:text-right">
                      <span className="text-xs text-[#5A605C] block">Total Reservation</span>
                      <span className="text-xl font-semibold text-[#143024] tabular-nums">
                        {formatCurrency(res.pricing.total)}
                      </span>
                    </div>

                    {isConfirmingCancel ? (
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-[#B42318] font-medium">
                          Confirm cancel?
                        </span>
                        <button
                          type="button"
                          onClick={() => handleConfirmCancel(res.id)}
                          className="px-3 py-1.5 text-xs font-medium bg-[#B42318] text-white rounded-lg hover:bg-[#911B12] cursor-pointer"
                        >
                          Yes, Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmCancelId(null)}
                          className="px-3 py-1.5 text-xs font-medium border border-[#DCD6C8] text-[#1E211F] rounded-lg hover:bg-[#EFECE4] cursor-pointer"
                        >
                          Keep
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => setSelectedReservation(res)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-[#143024] border border-[#D4CEC0] hover:border-[#143024] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>View Details</span>
                        </button>
                        {eligibleToCancel && (
                          <button
                            type="button"
                            onClick={() => setConfirmCancelId(res.id)}
                            className="px-4 py-2 text-xs font-medium text-[#B42318] border border-[#F2C7C4] hover:bg-[#FEF3F2] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            Cancel Booking
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Confirmation & Details Modal */}
      {selectedReservation && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-booking-ref"
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-xl border border-[#E6E1D6] max-w-xl w-full p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#EFECE4]">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#6C9B23]">
                  Booking Confirmation
                </p>
                <h2
                  id="modal-booking-ref"
                  className="font-mono text-2xl font-semibold text-[#143024] tabular-nums"
                >
                  {selectedReservation.referenceCode}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close booking details"
                onClick={() => setSelectedReservation(null)}
                className="w-9 h-9 inline-flex items-center justify-center rounded-lg hover:bg-[#EFECE4] text-[#143024] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-sm">
              <div>
                <p className="text-xs text-[#5A605C]">Residence</p>
                <p className="font-serif text-xl font-semibold text-[#143024]">
                  {selectedReservation.roomName} ({selectedReservation.roomCategory})
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-[#5A605C]">Check-In</p>
                  <p className="font-medium text-[#1E211F] tabular-nums">
                    {formatDisplayDate(selectedReservation.checkIn)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#5A605C]">Check-Out</p>
                  <p className="font-medium text-[#1E211F] tabular-nums">
                    {formatDisplayDate(selectedReservation.checkOut)}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-[#5A605C]">Primary Guest</p>
                  <p className="font-medium text-[#1E211F]">
                    {selectedReservation.guest.fullName}
                  </p>
                  <p className="text-xs text-[#5A605C]">{selectedReservation.guest.email}</p>
                </div>
                <div>
                  <p className="text-xs text-[#5A605C]">Status &amp; Payment</p>
                  <p className="font-medium text-[#1E211F]">
                    {selectedReservation.status} · {selectedReservation.paymentStatus}
                  </p>
                  {selectedReservation.cardLast4 && (
                    <p className="text-xs text-[#5A605C] font-mono">
                      Card •••• {selectedReservation.cardLast4}
                    </p>
                  )}
                </div>
              </div>

              {selectedReservation.guest.specialRequests && (
                <div>
                  <p className="text-xs text-[#5A605C]">Guest Requests</p>
                  <p className="text-[#3C423E]">{selectedReservation.guest.specialRequests}</p>
                </div>
              )}

              <div className="bg-[#FAF8F4] rounded-lg p-4 space-y-2">
                <div className="flex justify-between text-[#4B524E]">
                  <span>
                    Room Subtotal ({selectedReservation.nights} nights ×{' '}
                    {selectedReservation.roomsCount})
                  </span>
                  <span className="tabular-nums">
                    {formatCurrency(selectedReservation.pricing.roomSubtotal)}
                  </span>
                </div>
                {selectedReservation.pricing.discountAmount > 0 && (
                  <div className="flex justify-between text-[#25523F]">
                    <span>Offer ({selectedReservation.pricing.offerCode})</span>
                    <span className="tabular-nums">
                      −{formatCurrency(selectedReservation.pricing.discountAmount)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-[#4B524E]">
                  <span>Occupancy Tax &amp; Sanctuary Fee</span>
                  <span className="tabular-nums">
                    {formatCurrency(
                      selectedReservation.pricing.occupancyTax +
                        selectedReservation.pricing.serviceFee,
                    )}
                  </span>
                </div>
                <div className="pt-2 border-t border-[#E2DDD0] flex justify-between font-semibold text-[#143024]">
                  <span>Total</span>
                  <span className="tabular-nums">
                    {formatCurrency(selectedReservation.pricing.total)}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              {canCancelReservation(selectedReservation, todayIso) && (
                <button
                  type="button"
                  onClick={() => handleConfirmCancel(selectedReservation.id)}
                  className="px-4 py-2 text-sm font-medium text-[#B42318] border border-[#F2C7C4] hover:bg-[#FEF3F2] rounded-lg cursor-pointer"
                >
                  Cancel Reservation
                </button>
              )}
              <button
                type="button"
                onClick={() => setSelectedReservation(null)}
                className="px-5 py-2 text-sm font-medium bg-[#143024] text-[#FAF8F4] rounded-lg cursor-pointer"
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
