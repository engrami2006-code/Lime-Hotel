import React, { useState } from 'react';
import { ArrowRight, Check, Tag } from 'lucide-react';
import { BookingStepper } from '../components/BookingStepper';
import { LuxuryImage } from '../components/LuxuryImage';
import { useHotel } from '../context/HotelContext';
import {
  addDaysIso,
  calculateBookingPricing,
  calculateNights,
  findApplicableOffer,
  formatCurrency,
  formatDisplayDate,
  getAvailableUnitsForRoom,
  getTodayIso,
  isDateRangeValid,
  validateGuestInfo,
  type GuestValidationErrors,
} from '../utils/bookingEngine';

export const BookingPage: React.FC = () => {
  const {
    rooms,
    reservations,
    offers,
    bookingDraft,
    updateDraft,
    updateDraftGuest,
    navigate,
  } = useHotel();

  const [promoInput, setPromoInput] = useState(bookingDraft.offerCode);
  const [promoMessage, setPromoMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null,
  );
  const [guestErrors, setGuestErrors] = useState<GuestValidationErrors>({});
  const [dateError, setDateError] = useState('');

  const todayIso = getTodayIso();
  const activeRooms = rooms.filter((r) => r.status === 'Active');
  const selectedRoom =
    activeRooms.find((r) => r.id === bookingDraft.roomId) ?? activeRooms[0];

  const nights = calculateNights(bookingDraft.checkIn, bookingDraft.checkOut);
  const availableUnits = selectedRoom
    ? getAvailableUnitsForRoom(
        selectedRoom,
        reservations,
        bookingDraft.checkIn,
        bookingDraft.checkOut,
      )
    : 0;

  const appliedOffer = selectedRoom
    ? findApplicableOffer(
        offers,
        bookingDraft.offerCode,
        selectedRoom.category,
        nights,
        todayIso,
      )
    : null;

  const pricing = calculateBookingPricing(
    selectedRoom?.pricePerNight ?? 0,
    Math.max(1, nights),
    bookingDraft.roomsCount,
    appliedOffer,
  );

  const handleApplyPromo = () => {
    if (!selectedRoom) return;
    const code = promoInput.trim().toUpperCase();
    if (!code) {
      updateDraft({ offerCode: '' });
      setPromoMessage(null);
      return;
    }
    const found = findApplicableOffer(offers, code, selectedRoom.category, nights, todayIso);
    if (!found) {
      setPromoMessage({
        type: 'err',
        text: 'Code is invalid, expired, or requires a longer stay or suite category.',
      });
      return;
    }
    updateDraft({ offerCode: found.code });
    setPromoMessage({
      type: 'ok',
      text: `${found.title} applied (${found.discountPercent}% off room rate).`,
    });
  };

  const handleProceedToPayment = (e: React.FormEvent) => {
    e.preventDefault();
    let hasError = false;

    if (!isDateRangeValid(bookingDraft.checkIn, bookingDraft.checkOut, todayIso)) {
      setDateError('Please select valid future check-in and check-out dates.');
      hasError = true;
    } else if (availableUnits < bookingDraft.roomsCount) {
      setDateError(
        `Only ${availableUnits} unit(s) of ${selectedRoom?.name} are available for these dates.`,
      );
      hasError = true;
    } else {
      setDateError('');
    }

    const errors = validateGuestInfo(bookingDraft.guest);
    setGuestErrors(errors);
    if (Object.keys(errors).length > 0) {
      hasError = true;
    }

    if (hasError) return;
    navigate({ page: 'payment' });
  };

  if (!selectedRoom) {
    return (
      <div className="max-w-4xl mx-auto px-5 py-24 text-center">
        <h1 className="font-serif text-3xl text-[#143024]">No active rooms available</h1>
      </div>
    );
  }

  return (
    <div className="bg-[#FAF8F4] min-h-screen pb-20">
      <section className="bg-[#EFECE4] border-b border-[#E2DDD0] py-10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-4">
          <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#6C9B23]">
            Reservations
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#143024]">
            Complete Your Stay Reservation
          </h1>
          <BookingStepper currentStep={2} />
        </div>
      </section>

      <form
        onSubmit={handleProceedToPayment}
        noValidate
        className="max-w-7xl mx-auto px-5 sm:px-8 pt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start"
      >
        {/* Left 7 Columns: Steps 1 & 2 */}
        <div className="lg:col-span-7 space-y-8">
          {/* 1. Suite & Dates */}
          <section className="bg-white rounded-xl border border-[#E6E1D6] p-6 sm:p-8 space-y-6">
            <div className="flex items-baseline justify-between border-b border-[#EFECE4] pb-4">
              <h2 className="font-serif text-2xl font-semibold text-[#143024]">
                01. Suite, Dates &amp; Occupancy
              </h2>
              <span className="text-xs text-[#5A605C] tabular-nums">
                {availableUnits} available for dates
              </span>
            </div>

            <div>
              <label
                htmlFor="booking-room-select"
                className="block text-xs font-medium text-[#5A605C] mb-1.5"
              >
                Selected Room or Suite
              </label>
              <select
                id="booking-room-select"
                value={selectedRoom.id}
                onChange={(e) => updateDraft({ roomId: e.target.value })}
                className="w-full h-11 px-3.5 rounded-lg bg-[#FAF8F4] border border-[#DCD6C8] text-sm font-medium text-[#143024]"
              >
                {activeRooms.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} ({r.category}) — {formatCurrency(r.pricePerNight)} / night
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="booking-checkin"
                  className="block text-xs font-medium text-[#5A605C] mb-1.5"
                >
                  Check-In Date
                </label>
                <input
                  id="booking-checkin"
                  type="date"
                  min={todayIso}
                  value={bookingDraft.checkIn}
                  onChange={(e) => {
                    const val = e.target.value;
                    setDateError('');
                    updateDraft({
                      checkIn: val,
                      checkOut:
                        bookingDraft.checkOut <= val ? addDaysIso(val, 2) : bookingDraft.checkOut,
                    });
                  }}
                  className="w-full h-11 px-3.5 rounded-lg bg-[#FAF8F4] border border-[#DCD6C8] text-sm tabular-nums"
                />
              </div>

              <div>
                <label
                  htmlFor="booking-checkout"
                  className="block text-xs font-medium text-[#5A605C] mb-1.5"
                >
                  Check-Out Date
                </label>
                <input
                  id="booking-checkout"
                  type="date"
                  min={addDaysIso(bookingDraft.checkIn || todayIso, 1)}
                  value={bookingDraft.checkOut}
                  onChange={(e) => {
                    setDateError('');
                    updateDraft({ checkOut: e.target.value });
                  }}
                  className="w-full h-11 px-3.5 rounded-lg bg-[#FAF8F4] border border-[#DCD6C8] text-sm tabular-nums"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="booking-adults"
                  className="block text-xs font-medium text-[#5A605C] mb-1.5"
                >
                  Adults
                </label>
                <select
                  id="booking-adults"
                  value={bookingDraft.adults}
                  onChange={(e) => updateDraft({ adults: Number(e.target.value) })}
                  className="w-full h-11 px-3.5 rounded-lg bg-[#FAF8F4] border border-[#DCD6C8] text-sm"
                >
                  {[1, 2, 3, 4].map((n) => (
                    <option key={n} value={n}>
                      {n} {n === 1 ? 'Adult' : 'Adults'}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="booking-children"
                  className="block text-xs font-medium text-[#5A605C] mb-1.5"
                >
                  Children
                </label>
                <select
                  id="booking-children"
                  value={bookingDraft.children}
                  onChange={(e) => updateDraft({ children: Number(e.target.value) })}
                  className="w-full h-11 px-3.5 rounded-lg bg-[#FAF8F4] border border-[#DCD6C8] text-sm"
                >
                  {[0, 1, 2].map((n) => (
                    <option key={n} value={n}>
                      {n} {n === 1 ? 'Child' : 'Children'}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="booking-rooms-count"
                  className="block text-xs font-medium text-[#5A605C] mb-1.5"
                >
                  Suites Count
                </label>
                <select
                  id="booking-rooms-count"
                  value={bookingDraft.roomsCount}
                  onChange={(e) => updateDraft({ roomsCount: Number(e.target.value) })}
                  className="w-full h-11 px-3.5 rounded-lg bg-[#FAF8F4] border border-[#DCD6C8] text-sm"
                >
                  {[1, 2, 3].map((n) => (
                    <option key={n} value={n}>
                      {n} {n === 1 ? 'Suite' : 'Suites'}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {dateError && (
              <p role="alert" className="text-xs font-medium text-[#B42318]">
                {dateError}
              </p>
            )}
          </section>

          {/* 2. Guest Information */}
          <section className="bg-white rounded-xl border border-[#E6E1D6] p-6 sm:p-8 space-y-6">
            <div className="border-b border-[#EFECE4] pb-4">
              <h2 className="font-serif text-2xl font-semibold text-[#143024]">
                02. Primary Guest Information
              </h2>
              <p className="text-xs text-[#5A605C] mt-1">
                Confirmation details and concierge arrival notes will be sent to this address.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="guest-full-name"
                  className="block text-xs font-medium text-[#5A605C] mb-1.5"
                >
                  Full Name *
                </label>
                <input
                  id="guest-full-name"
                  type="text"
                  required
                  placeholder="Evelyn Mercer"
                  value={bookingDraft.guest.fullName}
                  onChange={(e) => {
                    setGuestErrors((p) => ({ ...p, fullName: undefined }));
                    updateDraftGuest({ fullName: e.target.value });
                  }}
                  className={`w-full h-11 px-3.5 rounded-lg bg-[#FAF8F4] border text-sm ${
                    guestErrors.fullName ? 'border-[#B42318]' : 'border-[#DCD6C8]'
                  }`}
                />
                {guestErrors.fullName && (
                  <p className="mt-1 text-xs text-[#B42318]">{guestErrors.fullName}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="guest-email"
                  className="block text-xs font-medium text-[#5A605C] mb-1.5"
                >
                  Email Address *
                </label>
                <input
                  id="guest-email"
                  type="email"
                  required
                  placeholder="guest@domain.com"
                  value={bookingDraft.guest.email}
                  onChange={(e) => {
                    setGuestErrors((p) => ({ ...p, email: undefined }));
                    updateDraftGuest({ email: e.target.value });
                  }}
                  className={`w-full h-11 px-3.5 rounded-lg bg-[#FAF8F4] border text-sm ${
                    guestErrors.email ? 'border-[#B42318]' : 'border-[#DCD6C8]'
                  }`}
                />
                {guestErrors.email && (
                  <p className="mt-1 text-xs text-[#B42318]">{guestErrors.email}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="guest-phone"
                  className="block text-xs font-medium text-[#5A605C] mb-1.5"
                >
                  Telephone Number *
                </label>
                <input
                  id="guest-phone"
                  type="tel"
                  required
                  placeholder="+1 (415) 555-0192"
                  value={bookingDraft.guest.phone}
                  onChange={(e) => {
                    setGuestErrors((p) => ({ ...p, phone: undefined }));
                    updateDraftGuest({ phone: e.target.value });
                  }}
                  className={`w-full h-11 px-3.5 rounded-lg bg-[#FAF8F4] border text-sm ${
                    guestErrors.phone ? 'border-[#B42318]' : 'border-[#DCD6C8]'
                  }`}
                />
                {guestErrors.phone && (
                  <p className="mt-1 text-xs text-[#B42318]">{guestErrors.phone}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="guest-country"
                  className="block text-xs font-medium text-[#5A605C] mb-1.5"
                >
                  Country / Region *
                </label>
                <input
                  id="guest-country"
                  type="text"
                  required
                  value={bookingDraft.guest.country}
                  onChange={(e) => {
                    setGuestErrors((p) => ({ ...p, country: undefined }));
                    updateDraftGuest({ country: e.target.value });
                  }}
                  className={`w-full h-11 px-3.5 rounded-lg bg-[#FAF8F4] border text-sm ${
                    guestErrors.country ? 'border-[#B42318]' : 'border-[#DCD6C8]'
                  }`}
                />
                {guestErrors.country && (
                  <p className="mt-1 text-xs text-[#B42318]">{guestErrors.country}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="guest-arrival"
                  className="block text-xs font-medium text-[#5A605C] mb-1.5"
                >
                  Estimated Arrival Time
                </label>
                <select
                  id="guest-arrival"
                  value={bookingDraft.guest.arrivalTime}
                  onChange={(e) => updateDraftGuest({ arrivalTime: e.target.value })}
                  className="w-full h-11 px-3.5 rounded-lg bg-[#FAF8F4] border border-[#DCD6C8] text-sm"
                >
                  <option value="14:00">14:00 (Early Request)</option>
                  <option value="15:00">15:00 (Standard Check-In)</option>
                  <option value="17:00">17:00</option>
                  <option value="19:00">19:00</option>
                  <option value="21:00">21:00 or later</option>
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="guest-requests"
                className="block text-xs font-medium text-[#5A605C] mb-1.5"
              >
                Special Preferences &amp; Dietary Notes (Optional)
              </label>
              <textarea
                id="guest-requests"
                rows={3}
                placeholder="Pillow preferences, airport transfer request, celebration notes..."
                value={bookingDraft.guest.specialRequests}
                onChange={(e) => updateDraftGuest({ specialRequests: e.target.value })}
                className="w-full p-3.5 rounded-lg bg-[#FAF8F4] border border-[#DCD6C8] text-sm resize-none"
              />
            </div>
          </section>
        </div>

        {/* Right 5 Columns: Review Booking Details & Taxes */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24 bg-white rounded-xl border border-[#E6E1D6] overflow-hidden">
          <div className="aspect-[16/9] bg-[#EFECE4] overflow-hidden">
            <LuxuryImage
              src={selectedRoom.images[0]?.url ?? ''}
              alt={selectedRoom.name}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="p-6 sm:p-7 space-y-5">
            <div>
              <p className="text-xs text-[#6C9B23] font-semibold uppercase tracking-wider">
                {selectedRoom.category}
              </p>
              <h2 className="font-serif text-2xl font-semibold text-[#143024]">
                {selectedRoom.name}
              </h2>
              <p className="text-xs text-[#5A605C] mt-1">
                {formatDisplayDate(bookingDraft.checkIn)} — {formatDisplayDate(bookingDraft.checkOut)}{' '}
                <span aria-hidden="true">·</span> {Math.max(1, nights)}{' '}
                {nights === 1 ? 'night' : 'nights'} <span aria-hidden="true">·</span>{' '}
                {bookingDraft.adults + bookingDraft.children} guests
              </p>
            </div>

            {/* Privilege / Promo Code */}
            <div className="pt-3 border-t border-[#EFECE4]">
              <label
                htmlFor="booking-promo-code"
                className="flex items-center gap-1.5 text-xs font-medium text-[#5A605C] mb-1.5"
              >
                <Tag className="w-3.5 h-3.5 text-[#143024]" />
                <span>Privilege / Offer Code</span>
              </label>
              <div className="flex gap-2">
                <input
                  id="booking-promo-code"
                  type="text"
                  placeholder="e.g. BOTANICAL15"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  className="flex-1 h-10 px-3 rounded-lg bg-[#FAF8F4] border border-[#DCD6C8] text-sm font-mono uppercase"
                />
                <button
                  type="button"
                  onClick={handleApplyPromo}
                  className="px-4 h-10 rounded-lg border border-[#143024] text-xs font-medium text-[#143024] hover:bg-[#143024] hover:text-[#FAF8F4] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Apply
                </button>
              </div>
              {promoMessage && (
                <p
                  className={`mt-1.5 text-xs ${
                    promoMessage.type === 'ok' ? 'text-[#25523F]' : 'text-[#B42318]'
                  }`}
                >
                  {promoMessage.text}
                </p>
              )}
            </div>

            {/* Itemized Breakdown */}
            <div className="bg-[#FAF8F4] rounded-lg p-4 space-y-2.5 text-sm">
              <div className="flex justify-between text-[#4B524E]">
                <span>
                  Suite Rate ({formatCurrency(pricing.nightlyRate)} × {pricing.nights} nights ×{' '}
                  {pricing.roomsCount})
                </span>
                <span className="tabular-nums font-medium text-[#1E211F]">
                  {formatCurrency(pricing.roomSubtotal)}
                </span>
              </div>

              {pricing.discountAmount > 0 && (
                <div className="flex justify-between text-[#25523F] font-medium">
                  <span>Privilege Discount ({pricing.offerCode})</span>
                  <span className="tabular-nums">−{formatCurrency(pricing.discountAmount)}</span>
                </div>
              )}

              <div className="flex justify-between text-[#4B524E]">
                <span>Occupancy Tax (12%)</span>
                <span className="tabular-nums">{formatCurrency(pricing.occupancyTax)}</span>
              </div>

              <div className="flex justify-between text-[#4B524E]">
                <span>Sanctuary &amp; Thermal Fee (5%)</span>
                <span className="tabular-nums">{formatCurrency(pricing.serviceFee)}</span>
              </div>

              <div className="pt-2.5 border-t border-[#E2DDD0] flex justify-between items-baseline font-semibold text-[#143024] text-base">
                <span>Total Due</span>
                <span className="text-xl tabular-nums">{formatCurrency(pricing.total)}</span>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 px-5 inline-flex items-center justify-center gap-2 rounded-lg bg-[#143024] hover:bg-[#1B3F30] text-[#FAF8F4] text-sm font-medium transition-colors cursor-pointer"
            >
              <span>Confirm Details &amp; Proceed to Payment</span>
              <ArrowRight className="w-4 h-4 text-[#8EC43B]" />
            </button>

            <div className="flex items-center gap-2 text-xs text-[#5A605C]">
              <Check className="w-4 h-4 text-[#6C9B23] shrink-0" />
              <span>Includes morning thermal spa access &amp; 48-hour flexible cancellation.</span>
            </div>
          </div>
        </aside>
      </form>
    </div>
  );
};
