import React from 'react';
import { routeToPathname, useHotel } from '../context/HotelContext';
import type { AppRoute } from '../types/hotel';

export const Footer: React.FC = () => {
  const { navigate } = useHotel();

  const go = (e: React.MouseEvent, route: AppRoute) => {
    e.preventDefault();
    navigate(route);
  };

  return (
    <footer className="bg-[#143024] text-[#FAF8F4] border-t border-[#214535]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 md:py-20">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-14 border-b border-[#254B3B]">
          <div className="md:col-span-5 space-y-4">
            <p className="font-serif text-3xl font-semibold tracking-[0.14em] text-[#FAF8F4]">
              LIME HOTEL
            </p>
            <p className="text-sm leading-relaxed text-[#D8DDD8] max-w-md">
              An architectural sanctuary nestled in the St. Helena redwoods, pairing serene
              travertine residences with botanical thermal wellness and estate gastronomy.
            </p>
            <p className="text-xs tracking-wide text-[#9BB0A5]">
              480 Meadowood Ridge Road · St. Helena, Napa Valley · California 94574
            </p>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="font-sans text-xs font-semibold tracking-widest uppercase text-[#8EC43B]">
              Residences
            </h3>
            <ul className="space-y-2.5 text-sm text-[#D8DDD8]">
              <li>
                <a
                  href={routeToPathname({ page: 'rooms' })}
                  onClick={(e) => go(e, { page: 'rooms' })}
                  className="hover:text-white transition-colors"
                >
                  All Rooms & Suites
                </a>
              </li>
              <li>
                <a
                  href={routeToPathname({ page: 'booking' })}
                  onClick={(e) => go(e, { page: 'booking' })}
                  className="hover:text-white transition-colors"
                >
                  Reserve a Stay
                </a>
              </li>
              <li>
                <a
                  href={routeToPathname({ page: 'my-bookings' })}
                  onClick={(e) => go(e, { page: 'my-bookings' })}
                  className="hover:text-white transition-colors"
                >
                  My Bookings
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="font-sans text-xs font-semibold tracking-widest uppercase text-[#8EC43B]">
              Sanctuary
            </h3>
            <ul className="space-y-2.5 text-sm text-[#D8DDD8]">
              <li>
                <a
                  href={routeToPathname({ page: 'about' })}
                  onClick={(e) => go(e, { page: 'about' })}
                  className="hover:text-white transition-colors"
                >
                  Our Philosophy
                </a>
              </li>
              <li>
                <a
                  href={routeToPathname({ page: 'contact' })}
                  onClick={(e) => go(e, { page: 'contact' })}
                  className="hover:text-white transition-colors"
                >
                  Concierge & Location
                </a>
              </li>
              <li>
                <a
                  href={routeToPathname({ page: 'admin' })}
                  onClick={(e) => go(e, { page: 'admin' })}
                  className="hover:text-white transition-colors"
                >
                  Hotel Operations
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="font-sans text-xs font-semibold tracking-widest uppercase text-[#8EC43B]">
              Reservations Desk
            </h3>
            <div className="space-y-2 text-sm text-[#D8DDD8]">
              <p className="tabular-nums">+1 (707) 555-0194</p>
              <p>concierge@limehotel.com</p>
              <p className="text-xs text-[#9BB0A5] pt-1">
                Check-in from 15:00 · Check-out until 12:00
              </p>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#9BB0A5]">
          <p>© {new Date().getFullYear()} LIME HOTEL Hospitality Group. All rights reserved.</p>
          <p>Direct Best Rate Guarantee · St. Helena, Napa Valley</p>
        </div>
      </div>
    </footer>
  );
};
