import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Users, Maximize2, BedDouble, Eye } from 'lucide-react';
import { AvailabilityCalendar } from '../components/AvailabilityCalendar';
import { LuxuryImage } from '../components/LuxuryImage';
import { useHotel } from '../context/HotelContext';
import {
  addDaysIso,
  calculateBookingPricing,
  calculateNights,
  findApplicableOffer,
  formatCurrency,
  getAvailableUnitsForRoom,
  getTodayIso,
} from '../utils/bookingEngine';

interface RoomDetailsPageProps {
  roomId: string;
}

export const RoomDetailsPage: React.FC<RoomDetailsPageProps> = ({ roomId }) => {
  const {
    rooms,
    reservations,
    offers,
    bookingDraft,
    updateDraft,
    navigate,
    selectRoomForBooking,
  } = useHotel();

  const room = rooms.find((r) => r.id === roomId) ?? rooms[0];
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  if (!room) {
    return (
      <div className="max-w-7xl mx-auto px-5 py-24 text-center">
        <h1 className="font-serif text-3xl text-[#143024] mb-4">Residence Not Found</h1>
        <button
          type="button"
          onClick={() => navigate({ page: 'rooms' })}
          className="px-5 py-2.5 bg-[#143024] text-[#FAF8F4] rounded-lg text-sm font-medium cursor-pointer"
        >
          Return to All Rooms
        </button>
      </div>
    );
  }

  const todayIso = getTodayIso();
  const nights = Math.max(1, calculateNights(bookingDraft.checkIn, bookingDraft.checkOut));
  const availableUnits = getAvailableUnitsForRoom(
    room,
    reservations,
    bookingDraft.checkIn,
    bookingDraft.checkOut,
  );
  const matchedOffer = findApplicableOffer(
    offers,
    bookingDraft.offerCode,
    room.category,
    nights,
    todayIso,
  );
  const pricing = calculateBookingPricing(
    room.pricePerNight,
    nights,
    bookingDraft.roomsCount,
    matchedOffer,
  );

  const currentImage = room.images[activeImageIdx] ?? room.images[0];

  return (
    <div className="bg-[#FAF8F4] min-h-screen pb-20">
      {/* Breadcrumb Bar */}
      <div className="bg-[#EFECE4] border-b border-[#E2DDD0]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-4 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => navigate({ page: 'rooms' })}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#143024] hover:text-[#25523F] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>All Rooms &amp; Suites</span>
          </button>
          <span className="text-xs text-[#5A605C]">
            {room.category} <span aria-hidden="true">·</span> {room.floorWing}
          </span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-10">
        {/* Title & Rate Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#6C9B23] mb-2">
              {room.category} Residence
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#143024]">
              {room.name}
            </h1>
          </div>
          <div className="md:text-right">
            <p className="text-2xl sm:text-3xl font-semibold text-[#143024] tabular-nums">
              {formatCurrency(room.pricePerNight)}
              <span className="text-sm font-normal text-[#5A605C]"> / night</span>
            </p>
            <p className="text-xs text-[#5A605C] mt-0.5">
              {availableUnits > 0
                ? `${availableUnits} suite${availableUnits > 1 ? 's' : ''} available for selected dates`
                : 'No suites available on selected dates'}
            </p>
          </div>
        </div>

        {/* Interactive Gallery */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-12">
          <div className="lg:col-span-9">
            <div className="relative aspect-[16/10] rounded-xl overflow-hidden bg-[#EFECE4] border border-[#E6E1D6]">
              <LuxuryImage
                src={currentImage?.url ?? ''}
                alt={currentImage?.alt ?? room.name}
                fallbackLabel={room.name}
                className="w-full h-full object-cover"
              />
              {currentImage?.caption && (
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/35 to-transparent px-6 py-4">
                  <p className="text-sm text-[#FAF8F4]">{currentImage.caption}</p>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-3 grid grid-cols-3 lg:grid-cols-1 gap-3">
            {room.images.map((img, idx) => {
              const isSelected = idx === activeImageIdx;
              return (
                <button
                  key={`${img.url}-${idx}`}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  aria-label={`View gallery photo ${idx + 1}: ${img.caption}`}
                  className={`relative aspect-[4/3] lg:aspect-[16/10] rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                    isSelected
                      ? 'border-[#143024] ring-2 ring-[#8EC43B]'
                      : 'border-transparent opacity-75 hover:opacity-100'
                  }`}
                >
                  <LuxuryImage
                    src={img.url}
                    alt={img.alt}
                    className="w-full h-full object-cover"
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Content + Sticky Booking Module */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left 7 Columns: Specifications, Description, Facilities, Availability */}
          <div className="lg:col-span-7 space-y-10">
            {/* Key Specs Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-6 border-y border-[#E2DDD0]">
              <div className="space-y-1">
                <span className="flex items-center gap-1.5 text-xs text-[#5A605C]">
                  <Maximize2 className="w-3.5 h-3.5 text-[#143024]" />
                  Area
                </span>
                <p className="text-sm font-semibold text-[#143024] tabular-nums">
                  {room.sizeSqm} m²
                </p>
              </div>
              <div className="space-y-1">
                <span className="flex items-center gap-1.5 text-xs text-[#5A605C]">
                  <Users className="w-3.5 h-3.5 text-[#143024]" />
                  Capacity
                </span>
                <p className="text-sm font-semibold text-[#143024] tabular-nums">
                  Up to {room.maxGuests} Guests
                </p>
              </div>
              <div className="space-y-1">
                <span className="flex items-center gap-1.5 text-xs text-[#5A605C]">
                  <BedDouble className="w-3.5 h-3.5 text-[#143024]" />
                  Bedding
                </span>
                <p className="text-sm font-semibold text-[#143024]">{room.bedType}</p>
              </div>
              <div className="space-y-1">
                <span className="flex items-center gap-1.5 text-xs text-[#5A605C]">
                  <Eye className="w-3.5 h-3.5 text-[#143024]" />
                  Aspect
                </span>
                <p className="text-sm font-semibold text-[#143024]">{room.viewType}</p>
              </div>
            </div>

            {/* Editorial Description */}
            <div className="space-y-4">
              <h2 className="font-serif text-2xl font-semibold text-[#143024]">
                The Space &amp; Architecture
              </h2>
              <p className="text-base text-[#3C423E] leading-relaxed">{room.fullDescription}</p>
            </div>

            {/* Stay Privileges */}
            <div className="space-y-4">
              <h2 className="font-serif text-2xl font-semibold text-[#143024]">
                Included Stay Privileges
              </h2>
              <ul className="space-y-2.5">
                {room.highlights.map((highlight) => (
                  <li key={highlight} className="flex items-start gap-3 text-sm text-[#3C423E]">
                    <Check className="w-4 h-4 text-[#6C9B23] mt-0.5 shrink-0" />
                    <span>{highlight}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Room Facilities */}
            <div className="space-y-4">
              <h2 className="font-serif text-2xl font-semibold text-[#143024]">
                In-Suite Facilities &amp; Appointments
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {room.amenities.map((amenity) => (
                  <div
                    key={amenity}
                    className="flex items-center gap-2.5 py-2.5 px-3.5 rounded-lg bg-white border border-[#E6E1D6] text-sm text-[#2A302C]"
                  >
                    <Check className="w-3.5 h-3.5 text-[#143024] shrink-0" />
                    <span>{amenity}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Availability Calendar */}
            <AvailabilityCalendar
              room={room}
              reservations={reservations}
              selectedCheckIn={bookingDraft.checkIn}
              selectedCheckOut={bookingDraft.checkOut}
              onSelectRange={(checkIn, checkOut) => updateDraft({ checkIn, checkOut })}
            />
          </div>

          {/* Right 5 Columns: Sticky Contiguous Reservation Module */}
          <aside className="lg:col-span-5 lg:sticky lg:top-24 bg-white rounded-xl border border-[#E6E1D6] p-6 sm:p-7 space-y-5">
            <div className="pb-4 border-b border-[#EFECE4] flex items-baseline justify-between">
              <h2 className="font-serif text-2xl font-semibold text-[#143024]">
                Reserve This Residence
              </h2>
              <span className="text-sm font-semibold text-[#143024] tabular-nums">
                {formatCurrency(room.pricePerNight)} / night
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="detail-checkin"
                  className="block text-xs font-medium text-[#5A605C] mb-1"
                >
                  Check-In
                </label>
                <input
                  id="detail-checkin"
                  type="date"
                  min={todayIso}
                  value={bookingDraft.checkIn}
                  onChange={(e) => {
                    const val = e.target.value;
                    updateDraft({
                      checkIn: val,
                      checkOut:
                        bookingDraft.checkOut <= val ? addDaysIso(val, 2) : bookingDraft.checkOut,
                    });
                  }}
                  className="w-full h-10 px-3 rounded-lg bg-[#FAF8F4] border border-[#DCD6C8] text-sm tabular-nums"
                />
              </div>

              <div>
                <label
                  htmlFor="detail-checkout"
                  className="block text-xs font-medium text-[#5A605C] mb-1"
                >
                  Check-Out
                </label>
                <input
                  id="detail-checkout"
                  type="date"
                  min={addDaysIso(bookingDraft.checkIn || todayIso, 1)}
                  value={bookingDraft.checkOut}
                  onChange={(e) => updateDraft({ checkOut: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg bg-[#FAF8F4] border border-[#DCD6C8] text-sm tabular-nums"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="detail-guests"
                  className="block text-xs font-medium text-[#5A605C] mb-1"
                >
                  Guests
                </label>
                <select
                  id="detail-guests"
                  value={bookingDraft.adults + bookingDraft.children}
                  onChange={(e) => updateDraft({ adults: Number(e.target.value), children: 0 })}
                  className="w-full h-10 px-3 rounded-lg bg-[#FAF8F4] border border-[#DCD6C8] text-sm"
                >
                  {Array.from({ length: room.maxGuests * bookingDraft.roomsCount }, (_, i) => i + 1).map(
                    (num) => (
                      <option key={num} value={num}>
                        {num} {num === 1 ? 'Guest' : 'Guests'}
                      </option>
                    ),
                  )}
                </select>
              </div>

              <div>
                <label
                  htmlFor="detail-rooms"
                  className="block text-xs font-medium text-[#5A605C] mb-1"
                >
                  Suites
                </label>
                <select
                  id="detail-rooms"
                  value={bookingDraft.roomsCount}
                  onChange={(e) => updateDraft({ roomsCount: Number(e.target.value) })}
                  className="w-full h-10 px-3 rounded-lg bg-[#FAF8F4] border border-[#DCD6C8] text-sm"
                >
                  {[1, 2, 3].map((num) => (
                    <option key={num} value={num}>
                      {num} {num === 1 ? 'Suite' : 'Suites'}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Estimate Breakdown */}
            <div className="bg-[#FAF8F4] rounded-lg p-4 space-y-2 text-sm">
              <div className="flex justify-between text-[#4B524E]">
                <span>
                  {formatCurrency(room.pricePerNight)} × {nights} night{nights > 1 ? 's' : ''} ×{' '}
                  {bookingDraft.roomsCount}
                </span>
                <span className="tabular-nums font-medium text-[#1E211F]">
                  {formatCurrency(pricing.roomSubtotal)}
                </span>
              </div>
              {pricing.discountAmount > 0 && (
                <div className="flex justify-between text-[#6C9B23]">
                  <span>Offer ({pricing.offerCode})</span>
                  <span className="tabular-nums">−{formatCurrency(pricing.discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#4B524E]">
                <span>Occupancy Tax &amp; Sanctuary Fee</span>
                <span className="tabular-nums">
                  {formatCurrency(pricing.occupancyTax + pricing.serviceFee)}
                </span>
              </div>
              <div className="pt-2 border-t border-[#E2DDD0] flex justify-between font-semibold text-[#143024] text-base">
                <span>Estimated Total</span>
                <span className="tabular-nums">{formatCurrency(pricing.total)}</span>
              </div>
            </div>

            <button
              type="button"
              disabled={availableUnits < bookingDraft.roomsCount}
              onClick={() => selectRoomForBooking(room.id)}
              className="w-full py-3.5 px-5 inline-flex items-center justify-center gap-2 rounded-lg bg-[#143024] hover:bg-[#1B3F30] disabled:bg-[#9BA39E] disabled:cursor-not-allowed text-[#FAF8F4] text-sm font-medium transition-colors cursor-pointer"
            >
              <span>
                {availableUnits >= bookingDraft.roomsCount
                  ? 'Proceed to Reservation'
                  : 'Insufficient Availability'}
              </span>
              <ArrowRight className="w-4 h-4 text-[#8EC43B]" />
            </button>

            <p className="text-xs text-[#5A605C] text-center">
              Complimentary cancellation up to 48 hours prior to arrival.
            </p>
          </aside>
        </div>
      </div>
    </div>
  );
};
