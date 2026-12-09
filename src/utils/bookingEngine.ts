import type {
  BookingPricing,
  GuestDirectoryEntry,
  GuestInfo,
  Reservation,
  Room,
  RoomCategory,
  RoomSearchFilter,
  SpecialOffer,
} from '../types/hotel';

export const OCCUPANCY_TAX_RATE = 0.12; // 12% hospitality occupancy tax
export const SERVICE_FEE_RATE = 0.05; // 5% resort concierge & sanctuary fee

export function addDaysIso(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d + days));
  return date.toISOString().slice(0, 10);
}

export function getTodayIso(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatDisplayDate(isoDate: string): string {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return isoDate;
  const [y, m, d] = isoDate.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function calculateNights(checkIn: string, checkOut: string): number {
  if (!checkIn || !checkOut) return 0;
  const start = Date.parse(`${checkIn}T00:00:00Z`);
  const end = Date.parse(`${checkOut}T00:00:00Z`);
  if (Number.isNaN(start) || Number.isNaN(end) || end <= start) return 0;
  return Math.round((end - start) / (1000 * 60 * 60 * 24));
}

export function isDateRangeValid(checkIn: string, checkOut: string, todayIso?: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(checkIn) || !/^\d{4}-\d{2}-\d{2}$/.test(checkOut)) {
    return false;
  }
  const nights = calculateNights(checkIn, checkOut);
  if (nights < 1) return false;
  if (todayIso && checkIn < todayIso) return false;
  return true;
}

/**
 * Hotel nights overlap when [startA, endA) intersects [startB, endB)
 * (check-out day of A == check-in day of B does NOT overlap).
 */
export function datesOverlap(
  startA: string,
  endA: string,
  startB: string,
  endB: string,
): boolean {
  return startA < endB && endA > startB;
}

export function getAvailableUnitsForRoom(
  room: Room,
  reservations: Reservation[],
  checkIn: string,
  checkOut: string,
): number {
  if (room.status !== 'Active') return 0;
  if (!isDateRangeValid(checkIn, checkOut)) return room.totalUnits;

  const bookedUnits = reservations
    .filter(
      (res) =>
        res.roomId === room.id &&
        res.status !== 'Cancelled' &&
        datesOverlap(checkIn, checkOut, res.checkIn, res.checkOut),
    )
    .reduce((sum, res) => sum + res.roomsCount, 0);

  return Math.max(0, room.totalUnits - bookedUnits);
}

export function isRoomAvailable(
  room: Room,
  reservations: Reservation[],
  checkIn: string,
  checkOut: string,
  requestedRooms: number = 1,
): boolean {
  return getAvailableUnitsForRoom(room, reservations, checkIn, checkOut) >= requestedRooms;
}

export function findApplicableOffer(
  offers: SpecialOffer[],
  code: string,
  category: RoomCategory,
  nights: number,
  todayIso: string,
): SpecialOffer | null {
  const normalized = code.trim().toUpperCase();
  if (!normalized) return null;
  const offer = offers.find((item) => item.code.toUpperCase() === normalized);
  if (!offer || !offer.active) return null;
  if (nights < offer.minNights) return null;
  if (todayIso < offer.validFrom || todayIso > offer.validUntil) return null;
  if (offer.applicableCategories !== 'All' && !offer.applicableCategories.includes(category)) {
    return null;
  }
  return offer;
}

export function calculateBookingPricing(
  nightlyRate: number,
  nights: number,
  roomsCount: number,
  offer?: SpecialOffer | null,
): BookingPricing {
  const safeNights = Math.max(0, nights);
  const safeRooms = Math.max(1, roomsCount);
  const roomSubtotal = roundCents(nightlyRate * safeNights * safeRooms);
  const discountAmount = offer
    ? roundCents(roomSubtotal * (offer.discountPercent / 100))
    : 0;
  const taxableSubtotal = roundCents(Math.max(0, roomSubtotal - discountAmount));
  const occupancyTax = roundCents(taxableSubtotal * OCCUPANCY_TAX_RATE);
  const serviceFee = roundCents(taxableSubtotal * SERVICE_FEE_RATE);
  const total = roundCents(taxableSubtotal + occupancyTax + serviceFee);

  return {
    nightlyRate,
    nights: safeNights,
    roomsCount: safeRooms,
    roomSubtotal,
    offerCode: offer ? offer.code : undefined,
    discountAmount,
    taxableSubtotal,
    occupancyTax,
    serviceFee,
    total,
  };
}

export function roundCents(value: number): number {
  return Math.round(value * 100) / 100;
}

export function filterRooms(
  rooms: Room[],
  reservations: Reservation[],
  filter: RoomSearchFilter,
): Room[] {
  const query = filter.searchQuery.trim().toLowerCase();
  const hasDates = Boolean(
    filter.checkIn &&
      filter.checkOut &&
      isDateRangeValid(filter.checkIn, filter.checkOut),
  );

  const filtered = rooms.filter((room) => {
    if (room.status !== 'Active') return false;
    if (filter.category !== 'All' && room.category !== filter.category) return false;
    if (room.pricePerNight > filter.maxPrice) return false;
    if (room.maxGuests * Math.max(1, filter.roomsCount) < filter.minGuests) return false;

    if (query) {
      const searchable = [
        room.name,
        room.category,
        room.shortDescription,
        room.viewType,
        ...room.amenities,
      ]
        .join(' ')
        .toLowerCase();
      if (!searchable.includes(query)) return false;
    }

    if (hasDates && filter.checkIn && filter.checkOut) {
      if (!isRoomAvailable(room, reservations, filter.checkIn, filter.checkOut, filter.roomsCount)) {
        return false;
      }
    }

    return true;
  });

  return filtered.sort((a, b) => {
    switch (filter.sortBy) {
      case 'price-asc':
        return a.pricePerNight - b.pricePerNight;
      case 'price-desc':
        return b.pricePerNight - a.pricePerNight;
      case 'size-desc':
        return b.sizeSqm - a.sizeSqm;
      case 'featured':
      default:
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        return a.pricePerNight - b.pricePerNight;
    }
  });
}

export function generateBookingReference(seedSuffix?: string): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return seedSuffix ? `LIME-${seedSuffix}` : `LIME-${code}`;
}

export interface GuestValidationErrors {
  fullName?: string;
  email?: string;
  phone?: string;
  country?: string;
}

export function validateGuestInfo(guest: GuestInfo): GuestValidationErrors {
  const errors: GuestValidationErrors = {};
  if (!guest.fullName.trim() || guest.fullName.trim().length < 2) {
    errors.fullName = 'Please enter the primary guest full name.';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guest.email.trim())) {
    errors.email = 'Please enter a valid email address for confirmation.';
  }
  const digitsOnly = guest.phone.replace(/\D/g, '');
  if (digitsOnly.length < 7) {
    errors.phone = 'Please enter a valid contact telephone number.';
  }
  if (!guest.country.trim()) {
    errors.country = 'Please specify your country or region of residence.';
  }
  return errors;
}

export interface PaymentCardInput {
  cardholderName: string;
  cardNumber: string;
  expiry: string; // MM/YY
  cvc: string;
  postalCode: string;
}

export interface PaymentValidationErrors {
  cardholderName?: string;
  cardNumber?: string;
  expiry?: string;
  cvc?: string;
  postalCode?: string;
}

export function detectCardBrand(cardNumber: string): 'Visa' | 'Mastercard' | 'Amex' | 'Card' {
  const digits = cardNumber.replace(/\D/g, '');
  if (digits.startsWith('4')) return 'Visa';
  if (/^5[1-5]/.test(digits) || /^2[2-7]/.test(digits)) return 'Mastercard';
  if (/^3[47]/.test(digits)) return 'Amex';
  return 'Card';
}

export function formatCardNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

export function validatePaymentCard(
  input: PaymentCardInput,
  now: Date = new Date(),
): PaymentValidationErrors {
  const errors: PaymentValidationErrors = {};
  if (!input.cardholderName.trim() || input.cardholderName.trim().length < 2) {
    errors.cardholderName = 'Cardholder name is required.';
  }

  const digits = input.cardNumber.replace(/\D/g, '');
  if (digits.length < 15 || digits.length > 16) {
    errors.cardNumber = 'Enter a valid 15 or 16-digit card number.';
  }

  const expiryMatch = /^(\d{2})\/(\d{2})$/.exec(input.expiry.trim());
  if (!expiryMatch) {
    errors.expiry = 'Use MM/YY format.';
  } else {
    const expMonth = Number(expiryMatch[1]);
    const expYear = 2000 + Number(expiryMatch[2]);
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth() + 1;
    if (expMonth < 1 || expMonth > 12) {
      errors.expiry = 'Enter a valid month (01–12).';
    } else if (expYear < currentYear || (expYear === currentYear && expMonth < currentMonth)) {
      errors.expiry = 'Card expiry date is in the past.';
    }
  }

  const cvcDigits = input.cvc.replace(/\D/g, '');
  if (cvcDigits.length < 3 || cvcDigits.length > 4) {
    errors.cvc = 'Enter a 3 or 4-digit security code.';
  }

  if (!input.postalCode.trim() || input.postalCode.trim().length < 3) {
    errors.postalCode = 'Billing postal code is required.';
  }

  return errors;
}

export function canCancelReservation(reservation: Reservation, todayIso: string): boolean {
  if (reservation.status === 'Cancelled' || reservation.status === 'Checked In') {
    return false;
  }
  return reservation.checkOut > todayIso;
}

export interface AdminMetrics {
  totalBookings: number;
  activeBookings: number;
  cancelledBookings: number;
  totalRevenue: number;
  occupancyRate: number;
  totalInventoryUnits: number;
  occupiedUnitsToday: number;
  availableRoomsToday: number;
  averageDailyRate: number;
  revenueByCategory: Array<{ category: RoomCategory; revenue: number; bookings: number }>;
}

export function computeAdminMetrics(
  rooms: Room[],
  reservations: Reservation[],
  todayIso: string,
): AdminMetrics {
  const activeRooms = rooms.filter((r) => r.status === 'Active');
  const totalInventoryUnits = activeRooms.reduce((sum, r) => sum + r.totalUnits, 0);

  const nonCancelled = reservations.filter((r) => r.status !== 'Cancelled');
  const cancelledBookings = reservations.length - nonCancelled.length;

  const totalRevenue = roundCents(
    nonCancelled.reduce((sum, r) => sum + r.pricing.total, 0),
  );

  const todayCheckOut = addDaysIso(todayIso, 1);
  const occupiedUnitsToday = nonCancelled
    .filter((r) => datesOverlap(todayIso, todayCheckOut, r.checkIn, r.checkOut))
    .reduce((sum, r) => sum + r.roomsCount, 0);

  const clampedOccupied = Math.min(totalInventoryUnits, occupiedUnitsToday);
  const availableRoomsToday = Math.max(0, totalInventoryUnits - clampedOccupied);
  const occupancyRate =
    totalInventoryUnits > 0
      ? Math.round((clampedOccupied / totalInventoryUnits) * 100)
      : 0;

  const totalRoomNights = nonCancelled.reduce(
    (sum, r) => sum + r.nights * r.roomsCount,
    0,
  );
  const totalRoomRevenue = nonCancelled.reduce(
    (sum, r) => sum + r.pricing.taxableSubtotal,
    0,
  );
  const averageDailyRate =
    totalRoomNights > 0 ? roundCents(totalRoomRevenue / totalRoomNights) : 0;

  const categories: RoomCategory[] = [
    'Standard',
    'Deluxe',
    'Executive',
    'Junior Suite',
    'Presidential Suite',
  ];

  const revenueByCategory = categories.map((category) => {
    const catRes = nonCancelled.filter((r) => r.roomCategory === category);
    return {
      category,
      revenue: roundCents(catRes.reduce((sum, r) => sum + r.pricing.total, 0)),
      bookings: catRes.length,
    };
  });

  return {
    totalBookings: reservations.length,
    activeBookings: nonCancelled.length,
    cancelledBookings,
    totalRevenue,
    occupancyRate,
    totalInventoryUnits,
    occupiedUnitsToday: clampedOccupied,
    availableRoomsToday,
    averageDailyRate,
    revenueByCategory,
  };
}

export function buildGuestDirectory(reservations: Reservation[]): GuestDirectoryEntry[] {
  const byEmail = new Map<string, GuestDirectoryEntry>();

  for (const res of reservations) {
    const key = res.guest.email.trim().toLowerCase();
    const existing = byEmail.get(key);
    const spend = res.status !== 'Cancelled' ? res.pricing.total : 0;
    const stays = res.status !== 'Cancelled' ? 1 : 0;

    if (!existing) {
      byEmail.set(key, {
        email: res.guest.email,
        fullName: res.guest.fullName,
        phone: res.guest.phone,
        country: res.guest.country,
        totalStays: stays,
        totalSpent: roundCents(spend),
        lastCheckIn: res.checkIn,
        tier: 'Sanctuary Member',
      });
    } else {
      existing.totalStays += stays;
      existing.totalSpent = roundCents(existing.totalSpent + spend);
      if (res.checkIn > existing.lastCheckIn) {
        existing.lastCheckIn = res.checkIn;
      }
    }
  }

  return Array.from(byEmail.values())
    .map((entry) => ({
      ...entry,
      tier:
        entry.totalSpent >= 4000
          ? ('Private Patron' as const)
          : entry.totalSpent >= 1500
            ? ('Emerald Circle' as const)
            : ('Sanctuary Member' as const),
    }))
    .sort((a, b) => b.totalSpent - a.totalSpent);
}
