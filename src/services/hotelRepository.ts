import type {
  ContactInquiry,
  Reservation,
  ReservationStatus,
  Room,
  SpecialOffer,
} from '../types/hotel';
import {
  createSeedOffers,
  createSeedReservations,
  SEED_ROOMS,
} from '../data/seedData';
import { getTodayIso } from '../utils/bookingEngine';

const STORAGE_KEYS = {
  ROOMS: 'lime_hotel_rooms_v1',
  RESERVATIONS: 'lime_hotel_reservations_v1',
  OFFERS: 'lime_hotel_offers_v1',
  INQUIRIES: 'lime_hotel_inquiries_v1',
} as const;

/**
 * HotelRepository defines a clean persistence boundary so LIME HOTEL can later
 * connect to Firebase Firestore, Supabase, Stripe, or an external PMS/HMS API
 * without changing UI components.
 */
export interface HotelRepository {
  getRooms(): Room[];
  saveRoom(room: Room): Room[];
  deleteRoom(roomId: string): Room[];
  getReservations(): Reservation[];
  addReservation(reservation: Reservation): Reservation[];
  updateReservationStatus(
    reservationId: string,
    status: ReservationStatus,
  ): Reservation[];
  getOffers(): SpecialOffer[];
  saveOffer(offer: SpecialOffer): SpecialOffer[];
  deleteOffer(offerId: string): SpecialOffer[];
  getInquiries(): ContactInquiry[];
  addInquiry(inquiry: ContactInquiry): ContactInquiry[];
  resetDemoData(): void;
}

function readStorage<T>(key: string, fallback: () => T): T {
  if (typeof window === 'undefined') return fallback();
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      const initial = fallback();
      window.localStorage.setItem(key, JSON.stringify(initial));
      return initial;
    }
    return JSON.parse(raw) as T;
  } catch {
    return fallback();
  }
}

function writeStorage<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

class LocalHotelRepository implements HotelRepository {
  getRooms(): Room[] {
    return readStorage<Room[]>(STORAGE_KEYS.ROOMS, () => SEED_ROOMS);
  }

  saveRoom(room: Room): Room[] {
    const current = this.getRooms();
    const exists = current.some((r) => r.id === room.id);
    const updated = exists
      ? current.map((r) => (r.id === room.id ? room : r))
      : [...current, room];
    writeStorage(STORAGE_KEYS.ROOMS, updated);
    return updated;
  }

  deleteRoom(roomId: string): Room[] {
    const updated = this.getRooms().filter((r) => r.id !== roomId);
    writeStorage(STORAGE_KEYS.ROOMS, updated);
    return updated;
  }

  getReservations(): Reservation[] {
    return readStorage<Reservation[]>(STORAGE_KEYS.RESERVATIONS, () =>
      createSeedReservations(getTodayIso()),
    );
  }

  addReservation(reservation: Reservation): Reservation[] {
    const updated = [reservation, ...this.getReservations()];
    writeStorage(STORAGE_KEYS.RESERVATIONS, updated);
    return updated;
  }

  updateReservationStatus(
    reservationId: string,
    status: ReservationStatus,
  ): Reservation[] {
    const updated = this.getReservations().map((res) => {
      if (res.id !== reservationId) return res;
      const paymentStatus =
        status === 'Cancelled'
          ? res.paymentStatus === 'Paid'
            ? ('Refunded' as const)
            : ('Pending' as const)
          : status === 'Confirmed' || status === 'Checked In'
            ? ('Paid' as const)
            : res.paymentStatus;
      return { ...res, status, paymentStatus };
    });
    writeStorage(STORAGE_KEYS.RESERVATIONS, updated);
    return updated;
  }

  getOffers(): SpecialOffer[] {
    return readStorage<SpecialOffer[]>(STORAGE_KEYS.OFFERS, () =>
      createSeedOffers(getTodayIso()),
    );
  }

  saveOffer(offer: SpecialOffer): SpecialOffer[] {
    const current = this.getOffers();
    const exists = current.some((o) => o.id === offer.id);
    const updated = exists
      ? current.map((o) => (o.id === offer.id ? offer : o))
      : [...current, offer];
    writeStorage(STORAGE_KEYS.OFFERS, updated);
    return updated;
  }

  deleteOffer(offerId: string): SpecialOffer[] {
    const updated = this.getOffers().filter((o) => o.id !== offerId);
    writeStorage(STORAGE_KEYS.OFFERS, updated);
    return updated;
  }

  getInquiries(): ContactInquiry[] {
    return readStorage<ContactInquiry[]>(STORAGE_KEYS.INQUIRIES, () => []);
  }

  addInquiry(inquiry: ContactInquiry): ContactInquiry[] {
    const updated = [inquiry, ...this.getInquiries()];
    writeStorage(STORAGE_KEYS.INQUIRIES, updated);
    return updated;
  }

  resetDemoData(): void {
    const today = getTodayIso();
    writeStorage(STORAGE_KEYS.ROOMS, SEED_ROOMS);
    writeStorage(STORAGE_KEYS.OFFERS, createSeedOffers(today));
    writeStorage(STORAGE_KEYS.RESERVATIONS, createSeedReservations(today));
    writeStorage(STORAGE_KEYS.INQUIRIES, []);
  }
}

export const hotelRepository: HotelRepository = new LocalHotelRepository();
