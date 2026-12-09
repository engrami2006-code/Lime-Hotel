import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useHotel } from '../context/HotelContext';
import type { Room } from '../types/hotel';
import { formatCurrency, getAvailableUnitsForRoom } from '../utils/bookingEngine';
import { LuxuryImage } from './LuxuryImage';

interface RoomCardProps {
  room: Room;
}

export const RoomCard: React.FC<RoomCardProps> = ({ room }) => {
  const { navigate, selectRoomForBooking, bookingDraft, reservations } = useHotel();
  const availableUnits = getAvailableUnitsForRoom(
    room,
    reservations,
    bookingDraft.checkIn,
    bookingDraft.checkOut,
  );
  const topAmenities = room.amenities.slice(0, 3);

  return (
    <article className="group bg-white rounded-xl border border-[#E6E1D6] overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5">
      <div className="relative aspect-[4/3] overflow-hidden bg-[#EFECE4]">
        <LuxuryImage
          src={room.images[0]?.url ?? ''}
          alt={room.images[0]?.alt ?? room.name}
          fallbackLabel={room.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
      </div>

      <div className="p-6 flex flex-col flex-1">
        {/* Unboxed metadata line per zero-pill discipline */}
        <div className="flex items-center justify-between gap-3 text-xs text-[#5A605C] mb-2">
          <span>
            {room.category} <span aria-hidden="true">·</span> {room.sizeSqm} m²{' '}
            <span aria-hidden="true">·</span> Up to {room.maxGuests} Guests
          </span>
          <span className="tabular-nums font-medium text-[#143024]">
            {availableUnits > 0 ? `${availableUnits} available` : 'Sold out'}
          </span>
        </div>

        <div className="flex items-baseline justify-between gap-4 mb-2.5">
          <h3 className="font-serif text-2xl font-semibold text-[#143024] leading-snug">
            {room.name}
          </h3>
          <div className="text-right shrink-0">
            <span className="text-lg font-semibold text-[#143024] tabular-nums">
              {formatCurrency(room.pricePerNight)}
            </span>
            <span className="block text-[11px] text-[#5A605C]">per night</span>
          </div>
        </div>

        <p className="text-sm text-[#4B524E] leading-relaxed mb-4 line-clamp-2">
          {room.shortDescription}
        </p>

        {/* Bed & concise amenities list */}
        <div className="text-xs text-[#5A605C] pb-5 mb-5 border-b border-[#EFECE4] space-y-1">
          <p className="font-medium text-[#2A302C]">
            {room.bedType} <span aria-hidden="true">·</span> {room.viewType}
          </p>
          <p className="truncate">{topAmenities.join(' · ')}</p>
        </div>

        <div className="mt-auto flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate({ page: 'room-details', roomId: room.id })}
            className="flex-1 py-2.5 px-4 text-sm font-medium text-[#143024] border border-[#D4CEC0] hover:border-[#143024] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            View Details
          </button>
          <button
            type="button"
            disabled={availableUnits < 1}
            onClick={() => selectRoomForBooking(room.id)}
            className="flex-1 py-2.5 px-4 inline-flex items-center justify-center gap-1.5 text-sm font-medium text-[#FAF8F4] bg-[#143024] hover:bg-[#1B3F30] disabled:bg-[#9BA39E] disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Book Now</span>
            <ArrowUpRight className="w-4 h-4 text-[#8EC43B]" />
          </button>
        </div>
      </div>
    </article>
  );
};
