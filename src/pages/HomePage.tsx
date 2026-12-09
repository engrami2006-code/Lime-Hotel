import React from 'react';
import { ArrowRight, MapPin, Phone, Mail } from 'lucide-react';
import { BookingSearchBar } from '../components/BookingSearchBar';
import { LuxuryImage } from '../components/LuxuryImage';
import { RoomCard } from '../components/RoomCard';
import { useHotel } from '../context/HotelContext';
import {
  HOTEL_AMENITIES,
  HOTEL_HERO_IMAGE,
  SEED_TESTIMONIALS,
} from '../data/seedData';
import { formatDisplayDate } from '../utils/bookingEngine';

export const HomePage: React.FC = () => {
  const { rooms, offers, navigate, applyOfferAndNavigate } = useHotel();

  const featuredRooms = rooms
    .filter((r) => r.status === 'Active' && r.featured)
    .slice(0, 3);
  const activeOffers = offers.filter((o) => o.active).slice(0, 3);

  return (
    <div className="bg-[#FAF8F4]">
      {/* 1. Immersive Luxury Hero */}
      <section className="relative min-h-[640px] lg:min-h-[720px] flex flex-col justify-end overflow-hidden bg-[#0D2118]">
        <LuxuryImage
          src={HOTEL_HERO_IMAGE}
          alt="LIME HOTEL limestone pavilion and reflective infinity pool surrounded by forest canopy at golden hour"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0D2118]/92 via-[#0D2118]/50 to-[#0D2118]/25"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#0D2118]/75 via-[#0D2118]/35 to-transparent"
        />

        <div className="relative z-10 max-w-7xl w-full mx-auto px-5 sm:px-8 pt-24 pb-10 lg:pb-14">
          <div className="max-w-3xl mb-8 lg:mb-10">
            <p className="text-xs font-medium tracking-[0.22em] uppercase text-[#B4DA74] mb-3">
              St. Helena Sanctuary · Napa Valley
            </p>
            <h1 className="font-serif text-[clamp(2.5rem,4.8vw,4.25rem)] font-semibold leading-[1.08] tracking-tight text-[#FAF8F4] mb-4">
              Experience Luxury. Discover Comfort.
            </h1>
            <p className="text-base sm:text-lg text-[#E6EAE6] leading-relaxed max-w-2xl">
              An intimate architectural retreat set among heritage redwoods and olive terraces—where
              quiet minimalism, botanical thermal waters, and attentive hospitality meet.
            </p>
          </div>

          <BookingSearchBar variant="hero" />
        </div>
      </section>

      {/* 2. Featured Rooms & Suites */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-20 lg:py-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-xl">
            <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#6C9B23] mb-2">
              Accommodations
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#143024] leading-tight">
              Featured Rooms &amp; Suites
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate({ page: 'rooms' })}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#143024] hover:text-[#25523F] border-b border-[#143024] pb-1 self-start md:self-auto whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Explore All 5 Categories</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {featuredRooms.map((room) => (
            <RoomCard key={room.id} room={room} />
          ))}
        </div>
      </section>

      {/* 3. Hotel Amenities & Services */}
      <section className="bg-[#EFECE4] border-y border-[#E2DDD0]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-4 space-y-4">
              <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#6C9B23]">
                The Sanctuary Experience
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#143024] leading-tight">
                Curated Amenities &amp; Botanical Rituals
              </h2>
              <p className="text-sm sm:text-base text-[#4B524E] leading-relaxed">
                Every stay includes unhurried access to our cedar thermal baths, heated mineral
                reflecting pool, and estate-grown seasonal dining.
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => navigate({ page: 'about' })}
                  className="px-5 py-2.5 text-sm font-medium text-[#FAF8F4] bg-[#143024] hover:bg-[#1B3F30] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Discover Our Story
                </button>
              </div>
            </div>

            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-10">
              {HOTEL_AMENITIES.map((amenity) => (
                <div
                  key={amenity.index}
                  className="pt-5 border-t border-[#D6D0C2] space-y-2.5"
                >
                  <div className="flex items-baseline justify-between gap-4">
                    <h3 className="font-serif text-2xl font-semibold text-[#143024]">
                      {amenity.index}. {amenity.title}
                    </h3>
                  </div>
                  <p className="text-xs font-medium text-[#6C9B23]">{amenity.hours}</p>
                  <p className="text-sm text-[#4B524E] leading-relaxed">
                    {amenity.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. Special Offers */}
      {activeOffers.length > 0 && (
        <section className="max-w-7xl mx-auto px-5 sm:px-8 py-20 lg:py-24">
          <div className="max-w-xl mb-12">
            <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#6C9B23] mb-2">
              Seasonal Privileges
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#143024] leading-tight">
              Direct Reservation Offers
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {activeOffers.map((offer) => (
              <div
                key={offer.id}
                className="bg-white rounded-xl border border-[#E6E1D6] p-7 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 text-xs text-[#5A605C] mb-3">
                    <span className="font-mono font-medium text-[#143024]">
                      Code: {offer.code}
                    </span>
                    <span className="tabular-nums font-semibold text-[#6C9B23]">
                      {offer.discountPercent}% Savings
                    </span>
                  </div>
                  <h3 className="font-serif text-2xl font-semibold text-[#143024] mb-1.5">
                    {offer.title}
                  </h3>
                  <p className="text-xs font-medium text-[#5A605C] mb-3">
                    {offer.subtitle} · Valid through {formatDisplayDate(offer.validUntil)}
                  </p>
                  <p className="text-sm text-[#4B524E] leading-relaxed mb-6">
                    {offer.description}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => applyOfferAndNavigate(offer.code)}
                  className="w-full py-2.5 px-4 inline-flex items-center justify-center gap-2 text-sm font-medium text-[#143024] bg-[#EFECE4] hover:bg-[#143024] hover:text-[#FAF8F4] rounded-lg transition-colors cursor-pointer"
                >
                  <span>Apply Offer &amp; View Rooms</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 5. Guest Testimonials */}
      <section className="bg-[#143024] text-[#FAF8F4]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-20 lg:py-24">
          <div className="max-w-xl mb-12">
            <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#8EC43B] mb-2">
              Guest Perspectives
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#FAF8F4] leading-tight">
              Reflections From Recent Stays
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {SEED_TESTIMONIALS.map((item) => (
              <blockquote
                key={item.id}
                className="pt-6 border-t border-[#28503F] flex flex-col justify-between space-y-6"
              >
                <p className="font-serif text-xl leading-relaxed text-[#EFF2EF] italic">
                  &ldquo;{item.quote}&rdquo;
                </p>
                <footer className="space-y-1">
                  <p className="text-sm font-semibold text-[#FAF8F4]">{item.guestName}</p>
                  <p className="text-xs text-[#B3C3BA]">{item.roleOrOrigin}</p>
                  <p className="text-xs text-[#8EC43B]">
                    {item.stayRoom} · {item.stayDuration}
                  </p>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Location & Concierge Strip */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-20">
        <div className="bg-white rounded-xl border border-[#E6E1D6] p-8 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-3">
            <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#6C9B23]">
              Arrive in Stillness
            </p>
            <h2 className="font-serif text-3xl font-semibold text-[#143024]">
              St. Helena, Napa Valley
            </h2>
            <p className="text-sm text-[#4B524E] leading-relaxed max-w-xl">
              Set on 18 private woodland acres sixty minutes north of San Francisco. Private SUV
              transfers and helicopter landing coordination are arranged upon request.
            </p>
          </div>

          <div className="lg:col-span-5 space-y-3 text-sm text-[#2A302C]">
            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-[#143024] mt-0.5 shrink-0" />
              <span>480 Meadowood Ridge Road, St. Helena, CA 94574</span>
            </div>
            <div className="flex items-center gap-3">
              <Phone className="w-4 h-4 text-[#143024] shrink-0" />
              <span className="tabular-nums">+1 (707) 555-0194</span>
            </div>
            <div className="flex items-center gap-3">
              <Mail className="w-4 h-4 text-[#143024] shrink-0" />
              <span>concierge@limehotel.com</span>
            </div>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => navigate({ page: 'contact' })}
                className="px-5 py-2.5 text-sm font-medium text-[#143024] border border-[#143024] hover:bg-[#143024] hover:text-[#FAF8F4] rounded-lg transition-colors cursor-pointer"
              >
                Directions &amp; Concierge Inquiry
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
