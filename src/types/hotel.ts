export type RoomCategory =
  | 'Standard'
  | 'Deluxe'
  | 'Executive'
  | 'Junior Suite'
  | 'Presidential Suite';

export interface RoomImage {
  url: string;
  alt: string;
  caption: string;
}

export interface Room {
  id: string;
  slug: string;
  name: string;
  category: RoomCategory;
  pricePerNight: number;
  maxGuests: number;
  bedType: string;
  sizeSqm: number;
  totalUnits: number;
  floorWing: string;
  viewType: string;
  shortDescription: string;
  fullDescription: string;
  amenities: string[];
  highlights: string[];
  images: RoomImage[];
  status: 'Active' | 'Maintenance';
  featured: boolean;
}

export type ReservationStatus = 'Confirmed' | 'Pending' | 'Checked In' | 'Cancelled';
export type PaymentStatus = 'Paid' | 'Pending' | 'Refunded';

export interface GuestInfo {
  fullName: string;
  email: string;
  phone: string;
  country: string;
  arrivalTime: string;
  specialRequests: string;
}

export interface BookingPricing {
  nightlyRate: number;
  nights: number;
  roomsCount: number;
  roomSubtotal: number;
  offerCode?: string;
  discountAmount: number;
  taxableSubtotal: number;
  occupancyTax: number;
  serviceFee: number;
  total: number;
}

export interface Reservation {
  id: string;
  referenceCode: string;
  roomId: string;
  roomName: string;
  roomCategory: RoomCategory;
  checkIn: string; // YYYY-MM-DD
  checkOut: string; // YYYY-MM-DD
  nights: number;
  adults: number;
  children: number;
  roomsCount: number;
  guest: GuestInfo;
  pricing: BookingPricing;
  status: ReservationStatus;
  paymentStatus: PaymentStatus;
  cardLast4?: string;
  createdAt: string;
}

export interface SpecialOffer {
  id: string;
  title: string;
  subtitle: string;
  code: string;
  discountPercent: number;
  validFrom: string;
  validUntil: string;
  minNights: number;
  applicableCategories: RoomCategory[] | 'All';
  active: boolean;
  description: string;
}

export interface Testimonial {
  id: string;
  guestName: string;
  roleOrOrigin: string;
  stayRoom: string;
  stayDuration: string;
  quote: string;
}

export interface ContactInquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  createdAt: string;
}

export interface BookingDraft {
  roomId: string;
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
  roomsCount: number;
  offerCode: string;
  guest: GuestInfo;
}

export interface RoomSearchFilter {
  category: RoomCategory | 'All';
  searchQuery: string;
  minGuests: number;
  maxPrice: number;
  checkIn?: string;
  checkOut?: string;
  roomsCount: number;
  sortBy: 'featured' | 'price-asc' | 'price-desc' | 'size-desc';
}

export interface GuestDirectoryEntry {
  email: string;
  fullName: string;
  phone: string;
  country: string;
  totalStays: number;
  totalSpent: number;
  lastCheckIn: string;
  tier: 'Sanctuary Member' | 'Emerald Circle' | 'Private Patron';
}

export type AppRoute =
  | { page: 'home' }
  | { page: 'rooms' }
  | { page: 'room-details'; roomId: string }
  | { page: 'booking' }
  | { page: 'payment' }
  | { page: 'my-bookings' }
  | { page: 'about' }
  | { page: 'contact' }
  | { page: 'admin' };
