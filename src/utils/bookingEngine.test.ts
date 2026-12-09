import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addDaysIso,
  buildGuestDirectory,
  calculateBookingPricing,
  calculateNights,
  canCancelReservation,
  computeAdminMetrics,
  datesOverlap,
  detectCardBrand,
  filterRooms,
  getAvailableUnitsForRoom,
  isDateRangeValid,
  validateGuestInfo,
  validatePaymentCard,
} from './bookingEngine';
import type { Reservation, Room, SpecialOffer } from '../types/hotel';

const sampleRoom: Room = {
  id: 'room-deluxe',
  slug: 'deluxe-botanical-terrace',
  name: 'Deluxe Botanical Terrace',
  category: 'Deluxe',
  pricePerNight: 480,
  maxGuests: 3,
  bedType: 'King Bed',
  sizeSqm: 48,
  totalUnits: 4,
  floorWing: 'Garden Wing',
  viewType: 'Botanical Courtyard',
  shortDescription: 'Private garden terrace overlooking olive trees.',
  fullDescription: 'Full description here.',
  amenities: ['Private Terrace', 'Rain Shower', 'Espresso Bar'],
  highlights: ['Olive grove views'],
  images: [{ url: '/test.jpg', alt: 'Deluxe', caption: 'Main' }],
  status: 'Active',
  featured: true,
};

const sampleReservation: Reservation = {
  id: 'res-1',
  referenceCode: 'LIME-884210',
  roomId: 'room-deluxe',
  roomName: 'Deluxe Botanical Terrace',
  roomCategory: 'Deluxe',
  checkIn: '2026-12-12',
  checkOut: '2026-12-15',
  nights: 3,
  adults: 2,
  children: 0,
  roomsCount: 2,
  guest: {
    fullName: 'Clara Vance',
    email: 'clara@vance.io',
    phone: '+1 415 555 0198',
    country: 'United States',
    arrivalTime: '15:00',
    specialRequests: '',
  },
  pricing: {
    nightlyRate: 480,
    nights: 3,
    roomsCount: 2,
    roomSubtotal: 2880,
    discountAmount: 0,
    taxableSubtotal: 2880,
    occupancyTax: 345.6,
    serviceFee: 144,
    total: 3369.6,
  },
  status: 'Confirmed',
  paymentStatus: 'Paid',
  cardLast4: '4242',
  createdAt: '2026-12-01T10:00:00Z',
};

test('calculateNights and date range validation work accurately', () => {
  assert.equal(calculateNights('2026-12-10', '2026-12-14'), 4);
  assert.equal(calculateNights('2026-12-14', '2026-12-10'), 0);
  assert.equal(isDateRangeValid('2026-12-10', '2026-12-12', '2026-12-09'), true);
  assert.equal(isDateRangeValid('2026-12-08', '2026-12-12', '2026-12-09'), false);
  assert.equal(addDaysIso('2026-12-30', 3), '2027-01-02');
});

test('datesOverlap respects standard hotel check-in/check-out boundary', () => {
  assert.equal(datesOverlap('2026-12-12', '2026-12-15', '2026-12-15', '2026-12-17'), false);
  assert.equal(datesOverlap('2026-12-12', '2026-12-15', '2026-12-14', '2026-12-17'), true);
});

test('getAvailableUnitsForRoom subtracts overlapping non-cancelled bookings', () => {
  const available = getAvailableUnitsForRoom(
    sampleRoom,
    [sampleReservation],
    '2026-12-13',
    '2026-12-16',
  );
  assert.equal(available, 2);

  const cancelledRes: Reservation = { ...sampleReservation, status: 'Cancelled' };
  const availableAfterCancel = getAvailableUnitsForRoom(
    sampleRoom,
    [cancelledRes],
    '2026-12-13',
    '2026-12-16',
  );
  assert.equal(availableAfterCancel, 4);
});

test('calculateBookingPricing computes subtotal, promo discount, tax, and service fee', () => {
  const offer: SpecialOffer = {
    id: 'offer-1',
    title: 'Winter Botanical Escape',
    subtitle: '15% off 3+ nights',
    code: 'BOTANICAL15',
    discountPercent: 15,
    validFrom: '2026-12-01',
    validUntil: '2027-03-01',
    minNights: 3,
    applicableCategories: 'All',
    active: true,
    description: 'Enjoy 15% savings.',
  };

  const pricing = calculateBookingPricing(500, 4, 1, offer);
  assert.equal(pricing.roomSubtotal, 2000);
  assert.equal(pricing.discountAmount, 300);
  assert.equal(pricing.taxableSubtotal, 1700);
  assert.equal(pricing.occupancyTax, 204);
  assert.equal(pricing.serviceFee, 85);
  assert.equal(pricing.total, 1989);
});

test('filterRooms respects capacity, max price, and date availability', () => {
  const rooms = filterRooms([sampleRoom], [sampleReservation], {
    category: 'All',
    searchQuery: '',
    minGuests: 2,
    maxPrice: 600,
    checkIn: '2026-12-13',
    checkOut: '2026-12-14',
    roomsCount: 3, // only 2 units left on those dates
    sortBy: 'featured',
  });
  assert.equal(rooms.length, 0);

  const availableRooms = filterRooms([sampleRoom], [sampleReservation], {
    category: 'All',
    searchQuery: 'botanical',
    minGuests: 2,
    maxPrice: 600,
    checkIn: '2026-12-13',
    checkOut: '2026-12-14',
    roomsCount: 2,
    sortBy: 'featured',
  });
  assert.equal(availableRooms.length, 1);
});

test('validateGuestInfo and validatePaymentCard catch invalid inputs', () => {
  const guestErrors = validateGuestInfo({
    fullName: 'A',
    email: 'not-an-email',
    phone: '123',
    country: '',
    arrivalTime: '15:00',
    specialRequests: '',
  });
  assert.ok(guestErrors.fullName);
  assert.ok(guestErrors.email);
  assert.ok(guestErrors.phone);
  assert.ok(guestErrors.country);

  const cardErrors = validatePaymentCard(
    {
      cardholderName: 'Clara Vance',
      cardNumber: '4242 4242 4242 4242',
      expiry: '12/28',
      cvc: '842',
      postalCode: '94574',
    },
    new Date('2026-12-09T12:00:00Z'),
  );
  assert.deepEqual(cardErrors, {});
  assert.equal(detectCardBrand('4242 4242'), 'Visa');
});

test('canCancelReservation, computeAdminMetrics, and buildGuestDirectory work correctly', () => {
  assert.equal(canCancelReservation(sampleReservation, '2026-12-09'), true);
  assert.equal(
    canCancelReservation({ ...sampleReservation, status: 'Checked In' }, '2026-12-09'),
    false,
  );

  const metrics = computeAdminMetrics([sampleRoom], [sampleReservation], '2026-12-13');
  assert.equal(metrics.totalBookings, 1);
  assert.equal(metrics.occupiedUnitsToday, 2);
  assert.equal(metrics.availableRoomsToday, 2);
  assert.equal(metrics.occupancyRate, 50);
  assert.equal(metrics.totalRevenue, 3369.6);

  const guests = buildGuestDirectory([sampleReservation]);
  assert.equal(guests.length, 1);
  assert.equal(guests[0].tier, 'Emerald Circle');
});
