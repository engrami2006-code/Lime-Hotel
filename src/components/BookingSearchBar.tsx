import React, { useState } from 'react';
import { Calendar, Users, ArrowRight } from 'lucide-react';
import { useHotel } from '../context/HotelContext';
import { addDaysIso, calculateNights, getTodayIso, isDateRangeValid } from '../utils/bookingEngine';

interface BookingSearchBarProps {
  onExplore?: () => void;
  variant?: 'hero' | 'compact';
}

export const BookingSearchBar: React.FC<BookingSearchBarProps> = ({
  onExplore,
  variant = 'hero',
}) => {
  const { bookingDraft, updateDraft, navigate } = useHotel();
  const [dateError, setDateError] = useState('');
  const todayIso = getTodayIso();

  const handleCheckInChange = (value: string) => {
    setDateError('');
    if (bookingDraft.checkOut <= value) {
      updateDraft({ checkIn: value, checkOut: addDaysIso(value, 2) });
    } else {
      updateDraft({ checkIn: value });
    }
  };

  const handleCheckOutChange = (value: string) => {
    setDateError('');
    updateDraft({ checkOut: value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isDateRangeValid(bookingDraft.checkIn, bookingDraft.checkOut, todayIso)) {
      setDateError('Check-out date must be after check-in date.');
      return;
    }
    if (onExplore) {
      onExplore();
    } else {
      navigate({ page: 'rooms' });
    }
  };

  const nights = calculateNights(bookingDraft.checkIn, bookingDraft.checkOut);

  return (
    <form
      onSubmit={handleSubmit}
      aria-label="Room availability search"
      className={`bg-[#FAF8F4] text-[#1E211F] rounded-xl border border-[#E2DDD0] ${
        variant === 'hero' ? 'p-4 sm:p-5 shadow-xl' : 'p-4'
      }`}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3.5 items-end">
        <div className="lg:col-span-3">
          <label
            htmlFor="search-checkin"
            className="flex items-center gap-1.5 text-xs font-medium text-[#5A605C] mb-1.5"
          >
            <Calendar className="w-3.5 h-3.5 text-[#143024]" />
            <span>Check-In</span>
          </label>
          <input
            id="search-checkin"
            type="date"
            min={todayIso}
            value={bookingDraft.checkIn}
            onChange={(e) => handleCheckInChange(e.target.value)}
            className="w-full h-11 px-3 rounded-lg bg-white border border-[#DCD6C8] text-sm text-[#1E211F] tabular-nums"
          />
        </div>

        <div className="lg:col-span-3">
          <label
            htmlFor="search-checkout"
            className="flex items-center justify-between text-xs font-medium text-[#5A605C] mb-1.5"
          >
            <span className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#143024]" />
              <span>Check-Out</span>
            </span>
            {nights > 0 && (
              <span className="text-[#143024] font-medium tabular-nums">
                {nights} {nights === 1 ? 'night' : 'nights'}
              </span>
            )}
          </label>
          <input
            id="search-checkout"
            type="date"
            min={addDaysIso(bookingDraft.checkIn || todayIso, 1)}
            value={bookingDraft.checkOut}
            onChange={(e) => handleCheckOutChange(e.target.value)}
            className="w-full h-11 px-3 rounded-lg bg-white border border-[#DCD6C8] text-sm text-[#1E211F] tabular-nums"
          />
        </div>

        <div className="lg:col-span-2">
          <label
            htmlFor="search-adults"
            className="flex items-center gap-1.5 text-xs font-medium text-[#5A605C] mb-1.5"
          >
            <Users className="w-3.5 h-3.5 text-[#143024]" />
            <span>Guests</span>
          </label>
          <select
            id="search-adults"
            value={bookingDraft.adults + bookingDraft.children}
            onChange={(e) => {
              const total = Number(e.target.value);
              updateDraft({ adults: Math.max(1, total), children: 0 });
            }}
            className="w-full h-11 px-3 rounded-lg bg-white border border-[#DCD6C8] text-sm text-[#1E211F]"
          >
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <option key={n} value={n}>
                {n} {n === 1 ? 'Guest' : 'Guests'}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-2">
          <label
            htmlFor="search-rooms"
            className="block text-xs font-medium text-[#5A605C] mb-1.5"
          >
            Rooms
          </label>
          <select
            id="search-rooms"
            value={bookingDraft.roomsCount}
            onChange={(e) => updateDraft({ roomsCount: Number(e.target.value) })}
            className="w-full h-11 px-3 rounded-lg bg-white border border-[#DCD6C8] text-sm text-[#1E211F]"
          >
            {[1, 2, 3, 4].map((n) => (
              <option key={n} value={n}>
                {n} {n === 1 ? 'Room' : 'Rooms'}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2 lg:col-span-2">
          <button
            type="submit"
            className="w-full h-11 px-5 inline-flex items-center justify-center gap-2 rounded-lg bg-[#143024] hover:bg-[#1B3F30] text-[#FAF8F4] text-sm font-medium transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Explore Rooms</span>
            <ArrowRight className="w-4 h-4 text-[#8EC43B]" />
          </button>
        </div>
      </div>

      {dateError && (
        <p role="alert" className="mt-2.5 text-xs font-medium text-[#B42318]">
          {dateError}
        </p>
      )}
    </form>
  );
};
