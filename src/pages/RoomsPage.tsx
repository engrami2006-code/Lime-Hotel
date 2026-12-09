import React, { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, RotateCcw } from 'lucide-react';
import { BookingSearchBar } from '../components/BookingSearchBar';
import { RoomCard } from '../components/RoomCard';
import { useHotel } from '../context/HotelContext';
import type { RoomCategory, RoomSearchFilter } from '../types/hotel';
import { filterRooms, formatCurrency } from '../utils/bookingEngine';

const CATEGORIES: Array<RoomCategory | 'All'> = [
  'All',
  'Standard',
  'Deluxe',
  'Executive',
  'Junior Suite',
  'Presidential Suite',
];

export const RoomsPage: React.FC = () => {
  const { rooms, reservations, bookingDraft, updateDraft } = useHotel();

  const [category, setCategory] = useState<RoomCategory | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [maxPrice, setMaxPrice] = useState(2500);
  const [sortBy, setSortBy] = useState<RoomSearchFilter['sortBy']>('featured');

  const totalGuests = bookingDraft.adults + bookingDraft.children;

  const filteredRooms = useMemo(
    () =>
      filterRooms(rooms, reservations, {
        category,
        searchQuery,
        minGuests: totalGuests,
        maxPrice,
        checkIn: bookingDraft.checkIn,
        checkOut: bookingDraft.checkOut,
        roomsCount: bookingDraft.roomsCount,
        sortBy,
      }),
    [
      rooms,
      reservations,
      category,
      searchQuery,
      totalGuests,
      maxPrice,
      bookingDraft.checkIn,
      bookingDraft.checkOut,
      bookingDraft.roomsCount,
      sortBy,
    ],
  );

  const resetFilters = () => {
    setCategory('All');
    setSearchQuery('');
    setMaxPrice(2500);
    setSortBy('featured');
    updateDraft({ adults: 2, children: 0, roomsCount: 1 });
  };

  return (
    <div className="bg-[#FAF8F4] min-h-screen">
      {/* Page Header */}
      <section className="bg-[#EFECE4] border-b border-[#E2DDD0] py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#6C9B23] mb-2">
                Accommodations &amp; Suites
              </p>
              <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#143024]">
                Rooms &amp; Private Residences
              </h1>
            </div>
            {bookingDraft.offerCode && (
              <div className="text-sm text-[#143024] bg-white border border-[#D8D2C5] px-4 py-2.5 rounded-lg flex items-center gap-3">
                <span>
                  Active privilege code:{' '}
                  <strong className="font-mono">{bookingDraft.offerCode}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => updateDraft({ offerCode: '' })}
                  className="text-xs text-[#5A605C] underline hover:text-[#143024] cursor-pointer"
                >
                  Clear
                </button>
              </div>
            )}
          </div>

          <BookingSearchBar variant="compact" />
        </div>
      </section>

      {/* Filter & Controls Toolbar */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-10">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 pb-8 border-b border-[#E6E1D6]">
          {/* Category Segmented Tabs */}
          <div
            role="tablist"
            aria-label="Room categories"
            className="flex flex-wrap xl:flex-nowrap items-center gap-1.5"
          >
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCategory(cat)}
                  className={`px-3 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#143024] text-[#FAF8F4]'
                      : 'bg-[#EFECE4] text-[#3C423E] hover:bg-[#E4DFD3]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Search, Price & Sort */}
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 shrink-0">
            <div className="relative flex-1 sm:w-48">
              <Search
                className="w-4 h-4 text-[#5A605C] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                aria-label="Search rooms or amenities"
                placeholder="Search view, amenity..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-10 pl-9 pr-3 rounded-lg bg-white border border-[#DCD6C8] text-xs sm:text-sm text-[#1E211F]"
              />
            </div>

            <div className="flex items-center gap-2 bg-white border border-[#DCD6C8] rounded-lg px-3 h-10 shrink-0">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#5A605C]" aria-hidden="true" />
              <label htmlFor="max-price-select" className="text-xs text-[#5A605C] whitespace-nowrap">
                Max:
              </label>
              <select
                id="max-price-select"
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="text-xs sm:text-sm font-medium text-[#143024] bg-transparent focus:outline-none tabular-nums"
              >
                <option value={500}>Up to {formatCurrency(500)}</option>
                <option value={800}>Up to {formatCurrency(800)}</option>
                <option value={1200}>Up to {formatCurrency(1200)}</option>
                <option value={2500}>Any Rate</option>
              </select>
            </div>

            <select
              aria-label="Sort rooms"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as RoomSearchFilter['sortBy'])}
              className="h-10 px-3 rounded-lg bg-white border border-[#DCD6C8] text-xs sm:text-sm text-[#143024] shrink-0"
            >
              <option value="featured">Curated Order</option>
              <option value="price-asc">Rate: Low to High</option>
              <option value="price-desc">Rate: High to Low</option>
              <option value="size-desc">Largest Suite First</option>
            </select>
          </div>
        </div>

        {/* Results Count */}
        <div className="py-5 flex items-center justify-between text-xs text-[#5A605C]">
          <span>
            Showing <strong className="text-[#143024] tabular-nums">{filteredRooms.length}</strong>{' '}
            {filteredRooms.length === 1 ? 'residence' : 'residences'} available for {totalGuests}{' '}
            {totalGuests === 1 ? 'guest' : 'guests'}
          </span>
        </div>

        {/* Rooms Grid or Empty State */}
        {filteredRooms.length === 0 ? (
          <div className="bg-white rounded-xl border border-[#E6E1D6] p-12 text-center space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-[#143024]">
              No suites match your current selection
            </h2>
            <p className="text-sm text-[#5A605C] max-w-md mx-auto">
              Try adjusting your maximum nightly rate, guest count, or travel dates to view other
              available sanctuaries.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-[#FAF8F4] bg-[#143024] hover:bg-[#1B3F30] rounded-lg transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset All Filters</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 pb-12">
            {filteredRooms.map((room) => (
              <RoomCard key={room.id} room={room} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
