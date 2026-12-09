import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { hotelRepository } from '../services/hotelRepository';
import type {
  AppRoute,
  BookingDraft,
  ContactInquiry,
  GuestInfo,
  Reservation,
  ReservationStatus,
  Room,
  SpecialOffer,
} from '../types/hotel';
import {
  addDaysIso,
  calculateBookingPricing,
  calculateNights,
  findApplicableOffer,
  generateBookingReference,
  getTodayIso,
} from '../utils/bookingEngine';

const BASE_PATH = import.meta.env.BASE_URL.replace(/\/+$/, '');

function parsePathnameToRoute(pathname: string): AppRoute {
  const relative = pathname.startsWith(BASE_PATH) ? pathname.slice(BASE_PATH.length) : pathname;
  const clean = relative.replace(/\/+$/, '') || '/';
  if (clean === '/') return { page: 'home' };
  if (clean === '/rooms') return { page: 'rooms' };
  if (clean.startsWith('/rooms/')) {
    const roomId = decodeURIComponent(clean.slice('/rooms/'.length));
    return { page: 'room-details', roomId };
  }
  if (clean === '/booking') return { page: 'booking' };
  if (clean === '/payment') return { page: 'payment' };
  if (clean === '/my-bookings') return { page: 'my-bookings' };
  if (clean === '/about') return { page: 'about' };
  if (clean === '/contact') return { page: 'contact' };
  if (clean === '/admin') return { page: 'admin' };
  return { page: 'home' };
}

export function routeToPathname(route: AppRoute): string {
  return `${BASE_PATH}${routeToRelativePath(route)}`;
}

function routeToRelativePath(route: AppRoute): string {
  switch (route.page) {
    case 'home':
      return '/';
    case 'rooms':
      return '/rooms';
    case 'room-details':
      return `/rooms/${encodeURIComponent(route.roomId)}`;
    case 'booking':
      return '/booking';
    case 'payment':
      return '/payment';
    case 'my-bookings':
      return '/my-bookings';
    case 'about':
      return '/about';
    case 'contact':
      return '/contact';
    case 'admin':
      return '/admin';
  }
}

const DEFAULT_GUEST: GuestInfo = {
  fullName: '',
  email: '',
  phone: '',
  country: 'United States',
  arrivalTime: '15:00',
  specialRequests: '',
};

interface HotelContextValue {
  route: AppRoute;
  navigate: (nextRoute: AppRoute) => void;
  rooms: Room[];
  reservations: Reservation[];
  offers: SpecialOffer[];
  inquiries: ContactInquiry[];
  bookingDraft: BookingDraft;
  lastCompletedReservation: Reservation | null;
  updateDraft: (patch: Partial<BookingDraft>) => void;
  updateDraftGuest: (patch: Partial<GuestInfo>) => void;
  selectRoomForBooking: (roomId: string) => void;
  applyOfferAndNavigate: (offerCode: string) => void;
  completeReservationPayment: (cardLast4: string) => Reservation;
  cancelReservation: (reservationId: string) => void;
  adminSaveRoom: (room: Room) => void;
  adminDeleteRoom: (roomId: string) => void;
  adminUpdateReservationStatus: (reservationId: string, status: ReservationStatus) => void;
  adminSaveOffer: (offer: SpecialOffer) => void;
  adminDeleteOffer: (offerId: string) => void;
  submitInquiry: (input: Omit<ContactInquiry, 'id' | 'createdAt'>) => ContactInquiry;
  clearCompletedReservation: () => void;
  resetAllDemoData: () => void;
}

const HotelContext = createContext<HotelContextValue | null>(null);

export const HotelProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [route, setRoute] = useState<AppRoute>(() =>
    parsePathnameToRoute(typeof window !== 'undefined' ? window.location.pathname : '/'),
  );
  const [rooms, setRooms] = useState<Room[]>(() => hotelRepository.getRooms());
  const [reservations, setReservations] = useState<Reservation[]>(() =>
    hotelRepository.getReservations(),
  );
  const [offers, setOffers] = useState<SpecialOffer[]>(() => hotelRepository.getOffers());
  const [inquiries, setInquiries] = useState<ContactInquiry[]>(() =>
    hotelRepository.getInquiries(),
  );
  const [lastCompletedReservation, setLastCompletedReservation] =
    useState<Reservation | null>(null);

  const [bookingDraft, setBookingDraft] = useState<BookingDraft>(() => {
    const today = getTodayIso();
    const initialRooms = hotelRepository.getRooms();
    return {
      roomId: initialRooms[1]?.id ?? initialRooms[0]?.id ?? 'room-deluxe',
      checkIn: addDaysIso(today, 3),
      checkOut: addDaysIso(today, 6),
      adults: 2,
      children: 0,
      roomsCount: 1,
      offerCode: '',
      guest: DEFAULT_GUEST,
    };
  });

  useEffect(() => {
    const onPopState = () => {
      setRoute(parsePathnameToRoute(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((nextRoute: AppRoute) => {
    const targetPath = routeToPathname(nextRoute);
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const updateDraft = useCallback((patch: Partial<BookingDraft>) => {
    setBookingDraft((prev) => ({ ...prev, ...patch }));
  }, []);

  const updateDraftGuest = useCallback((patch: Partial<GuestInfo>) => {
    setBookingDraft((prev) => ({
      ...prev,
      guest: { ...prev.guest, ...patch },
    }));
  }, []);

  const selectRoomForBooking = useCallback(
    (roomId: string) => {
      setBookingDraft((prev) => ({ ...prev, roomId }));
      navigate({ page: 'booking' });
    },
    [navigate],
  );

  const applyOfferAndNavigate = useCallback(
    (offerCode: string) => {
      setBookingDraft((prev) => ({ ...prev, offerCode }));
      navigate({ page: 'rooms' });
    },
    [navigate],
  );

  const completeReservationPayment = useCallback(
    (cardLast4: string): Reservation => {
      const selectedRoom =
        rooms.find((r) => r.id === bookingDraft.roomId) ?? rooms[0];
      const nights = Math.max(1, calculateNights(bookingDraft.checkIn, bookingDraft.checkOut));
      const todayIso = getTodayIso();
      const matchedOffer = findApplicableOffer(
        offers,
        bookingDraft.offerCode,
        selectedRoom.category,
        nights,
        todayIso,
      );
      const pricing = calculateBookingPricing(
        selectedRoom.pricePerNight,
        nights,
        bookingDraft.roomsCount,
        matchedOffer,
      );

      const newReservation: Reservation = {
        id: `res-${Date.now()}`,
        referenceCode: generateBookingReference(),
        roomId: selectedRoom.id,
        roomName: selectedRoom.name,
        roomCategory: selectedRoom.category,
        checkIn: bookingDraft.checkIn,
        checkOut: bookingDraft.checkOut,
        nights,
        adults: bookingDraft.adults,
        children: bookingDraft.children,
        roomsCount: bookingDraft.roomsCount,
        guest: { ...bookingDraft.guest },
        pricing,
        status: 'Confirmed',
        paymentStatus: 'Paid',
        cardLast4,
        createdAt: new Date().toISOString(),
      };

      const updated = hotelRepository.addReservation(newReservation);
      setReservations(updated);
      setLastCompletedReservation(newReservation);
      setBookingDraft((prev) => ({
        ...prev,
        offerCode: '',
        guest: DEFAULT_GUEST,
      }));
      return newReservation;
    },
    [bookingDraft, offers, rooms],
  );

  const cancelReservation = useCallback((reservationId: string) => {
    const updated = hotelRepository.updateReservationStatus(reservationId, 'Cancelled');
    setReservations(updated);
  }, []);

  const adminSaveRoom = useCallback((room: Room) => {
    const updated = hotelRepository.saveRoom(room);
    setRooms(updated);
  }, []);

  const adminDeleteRoom = useCallback((roomId: string) => {
    const updated = hotelRepository.deleteRoom(roomId);
    setRooms(updated);
  }, []);

  const adminUpdateReservationStatus = useCallback(
    (reservationId: string, status: ReservationStatus) => {
      const updated = hotelRepository.updateReservationStatus(reservationId, status);
      setReservations(updated);
    },
    [],
  );

  const adminSaveOffer = useCallback((offer: SpecialOffer) => {
    const updated = hotelRepository.saveOffer(offer);
    setOffers(updated);
  }, []);

  const adminDeleteOffer = useCallback((offerId: string) => {
    const updated = hotelRepository.deleteOffer(offerId);
    setOffers(updated);
  }, []);

  const submitInquiry = useCallback(
    (input: Omit<ContactInquiry, 'id' | 'createdAt'>): ContactInquiry => {
      const inquiry: ContactInquiry = {
        ...input,
        id: `inq-${Date.now()}`,
        createdAt: new Date().toISOString(),
      };
      const updated = hotelRepository.addInquiry(inquiry);
      setInquiries(updated);
      return inquiry;
    },
    [],
  );

  const clearCompletedReservation = useCallback(() => {
    setLastCompletedReservation(null);
  }, []);

  const resetAllDemoData = useCallback(() => {
    hotelRepository.resetDemoData();
    setRooms(hotelRepository.getRooms());
    setReservations(hotelRepository.getReservations());
    setOffers(hotelRepository.getOffers());
    setInquiries(hotelRepository.getInquiries());
  }, []);

  const value = useMemo<HotelContextValue>(
    () => ({
      route,
      navigate,
      rooms,
      reservations,
      offers,
      inquiries,
      bookingDraft,
      lastCompletedReservation,
      updateDraft,
      updateDraftGuest,
      selectRoomForBooking,
      applyOfferAndNavigate,
      completeReservationPayment,
      cancelReservation,
      adminSaveRoom,
      adminDeleteRoom,
      adminUpdateReservationStatus,
      adminSaveOffer,
      adminDeleteOffer,
      submitInquiry,
      clearCompletedReservation,
      resetAllDemoData,
    }),
    [
      route,
      navigate,
      rooms,
      reservations,
      offers,
      inquiries,
      bookingDraft,
      lastCompletedReservation,
      updateDraft,
      updateDraftGuest,
      selectRoomForBooking,
      applyOfferAndNavigate,
      completeReservationPayment,
      cancelReservation,
      adminSaveRoom,
      adminDeleteRoom,
      adminUpdateReservationStatus,
      adminSaveOffer,
      adminDeleteOffer,
      submitInquiry,
      clearCompletedReservation,
      resetAllDemoData,
    ],
  );

  return <HotelContext.Provider value={value}>{children}</HotelContext.Provider>;
};

export function useHotel(): HotelContextValue {
  const ctx = useContext(HotelContext);
  if (!ctx) throw new Error('useHotel must be used within HotelProvider');
  return ctx;
}
