import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { routeToPathname, useHotel } from '../context/HotelContext';
import type { AppRoute } from '../types/hotel';

const NAV_ITEMS: Array<{ label: string; route: AppRoute; matchPages: string[] }> = [
  { label: 'Rooms', route: { page: 'rooms' }, matchPages: ['rooms', 'room-details'] },
  { label: 'My Bookings', route: { page: 'my-bookings' }, matchPages: ['my-bookings'] },
  { label: 'About', route: { page: 'about' }, matchPages: ['about'] },
  { label: 'Contact', route: { page: 'contact' }, matchPages: ['contact'] },
  { label: 'Admin', route: { page: 'admin' }, matchPages: ['admin'] },
];

export const Header: React.FC = () => {
  const { route, navigate } = useHotel();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavClick = (e: React.MouseEvent, target: AppRoute) => {
    e.preventDefault();
    setMobileOpen(false);
    navigate(target);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAF8F4]/95 backdrop-blur-md border-b border-[#E5E0D5]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 md:h-20 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href={routeToPathname({ page: 'home' })}
          onClick={(e) => handleNavClick(e, { page: 'home' })}
          className="font-serif text-2xl font-semibold tracking-[0.14em] text-[#143024] whitespace-nowrap shrink-0 hover:opacity-85 transition-opacity"
        >
          LIME HOTEL
        </a>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#3C423E]"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = item.matchPages.includes(route.page);
            return (
              <a
                key={item.label}
                href={routeToPathname(item.route)}
                onClick={(e) => handleNavClick(e, item.route)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-200 ${
                  isActive
                    ? 'text-[#143024] font-semibold'
                    : 'text-[#4B524E] hover:text-[#143024]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-0.5 h-[2px] bg-[#8EC43B]"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary CTA + mobile drawer toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              navigate({ page: 'booking' });
            }}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-sm font-medium text-[#FAF8F4] bg-[#143024] hover:bg-[#1B3F30] rounded-lg transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Book Stay
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-[#143024] hover:bg-[#EFECE4] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#E5E0D5] bg-[#FAF8F4] px-5 py-4 space-y-2">
          <nav aria-label="Mobile Navigation" className="flex flex-col space-y-1">
            {NAV_ITEMS.map((item) => {
              const isActive = item.matchPages.includes(route.page);
              return (
                <a
                  key={item.label}
                  href={routeToPathname(item.route)}
                  onClick={(e) => handleNavClick(e, item.route)}
                  className={`px-3 py-3 rounded-lg text-base font-medium transition-colors ${
                    isActive
                      ? 'bg-[#EFECE4] text-[#143024]'
                      : 'text-[#3C423E] hover:bg-[#EFECE4]/60'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                navigate({ page: 'booking' });
              }}
              className="w-full py-3 px-4 text-sm font-medium text-[#FAF8F4] bg-[#143024] hover:bg-[#1B3F30] rounded-lg transition-colors cursor-pointer"
            >
              Book Stay
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
