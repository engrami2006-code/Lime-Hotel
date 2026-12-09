import type { Reservation, Room, SpecialOffer, Testimonial } from '../types/hotel';
import { addDaysIso, calculateBookingPricing, getTodayIso } from '../utils/bookingEngine';

const BASE = import.meta.env?.BASE_URL ?? '/';

export const HOTEL_HERO_IMAGE = `${BASE}src/assets/images/hero_lime_hotel_1796857094995.jpg`;

const IMG_STANDARD = `${BASE}src/assets/images/room_standard_king_1796857094904.jpg`;
const IMG_DELUXE = `${BASE}src/assets/images/room_deluxe_garden_1796857095145.jpg`;
const IMG_EXECUTIVE = `${BASE}src/assets/images/room_executive_corner_1796857095509.jpg`;
const IMG_JUNIOR = `${BASE}src/assets/images/room_junior_suite_1796857095383.jpg`;
const IMG_PRESIDENTIAL = `${BASE}src/assets/images/room_presidential_suite_1796857095624.jpg`;

export const SEED_ROOMS: Room[] = [
  {
    id: 'room-standard',
    slug: 'standard-forest-king',
    name: 'Standard Forest King',
    category: 'Standard',
    pricePerNight: 340,
    maxGuests: 2,
    bedType: 'California King',
    sizeSqm: 38,
    totalUnits: 10,
    floorWing: 'North Courtyard Wing',
    viewType: 'Woodland Courtyard',
    shortDescription:
      'Quietly tailored oak-paneled sanctuary with organic Belgian linen bedding, travertine bath, and soft woodland light.',
    fullDescription:
      'Designed around calm architectural proportions, the Standard Forest King pairs warm quarter-sawn oak millwork with tactile limewash walls and custom travertine stone vanities. Floor-to-ceiling sheer linen drapes frame dappled morning sunlight from our quiet woodland courtyard.',
    amenities: [
      'Organic Belgian Linen',
      'Honed Travertine Rain Shower',
      'Artisanal Espresso Bar',
      'High-Speed Fiber Wi-Fi',
      'Radiant Heated Bathroom Floors',
      'Botanical Bath Apothecary',
    ],
    highlights: [
      'Complimentary morning thermal spa access',
      'Curated minibar stocked with local pressed juices',
      'Twice-daily housekeeping & evening turndown',
    ],
    images: [
      {
        url: IMG_STANDARD,
        alt: 'Standard Forest King bedroom with oak paneling and ivory linen bedding',
        caption: 'Sanctuary sleeping quarters with oak millwork and moss wool throw',
      },
      {
        url: IMG_DELUXE,
        alt: 'Natural daylight and courtyard greenery seen from the lounge seating',
        caption: 'Adjacent botanical courtyard pathway',
      },
      {
        url: HOTEL_HERO_IMAGE,
        alt: 'LIME HOTEL reflective limestone pool pavilion at twilight',
        caption: 'Direct access to the thermal courtyard pool',
      },
    ],
    status: 'Active',
    featured: true,
  },
  {
    id: 'room-deluxe',
    slug: 'deluxe-botanical-terrace',
    name: 'Deluxe Botanical Terrace',
    category: 'Deluxe',
    pricePerNight: 480,
    maxGuests: 3,
    bedType: 'King Bed + Daybed',
    sizeSqm: 48,
    totalUnits: 8,
    floorWing: 'Garden Pavilion',
    viewType: 'Private Olive & Lavender Terrace',
    shortDescription:
      'Expansive garden-level sanctuary opening onto a private limestone terrace surrounded by heritage olive trees and lavender.',
    fullDescription:
      'Seamless indoor-outdoor living defines the Deluxe Botanical Terrace. Retractable steel-and-glass doors open onto your private furnished stone terrace scented with rosemary and olive blossoms, while inside a sculptural walnut lounge chair and champagne linen bedding invite unhurried rest.',
    amenities: [
      'Private Furnished Garden Terrace',
      'Deep Soaking Stone Tub',
      'Walnut Lounge Seating',
      'Sonos Architectural Audio',
      'In-Room Tea Sommelier Kit',
      'High-Speed Fiber Wi-Fi',
    ],
    highlights: [
      'Direct private pathway to the Botanical Spa',
      'Complimentary sunset aperitif service on terrace',
      'Custom aromatherapy pillow menu',
    ],
    images: [
      {
        url: IMG_DELUXE,
        alt: 'Deluxe Botanical Terrace room opening onto manicured garden patio',
        caption: 'Private garden terrace overlooking heritage olive grove',
      },
      {
        url: IMG_STANDARD,
        alt: 'Tailored king bedroom detail with warm oak paneling',
        caption: 'Hand-loomed champagne textiles and organic linens',
      },
      {
        url: HOTEL_HERO_IMAGE,
        alt: 'Evening pool reflections at LIME HOTEL',
        caption: 'Steps from the infinity reflection pavilion',
      },
    ],
    status: 'Active',
    featured: true,
  },
  {
    id: 'room-executive',
    slug: 'executive-canopy-corner',
    name: 'Executive Canopy Corner',
    category: 'Executive',
    pricePerNight: 640,
    maxGuests: 3,
    bedType: 'King Bed',
    sizeSqm: 58,
    totalUnits: 6,
    floorWing: 'Upper Ridge Wing',
    viewType: 'Panoramic Forest Canopy',
    shortDescription:
      'Corner architectural retreat with wrap-around floor-to-ceiling glazing, bespoke travertine study desk, and elevated canopy vistas.',
    fullDescription:
      'Positioned on the upper corners of the Ridge Wing, the Executive Canopy Corner commands uninterrupted 270-degree views across the emerald valley canopy. A monolithic honed travertine workspace balances productivity with tranquility, complemented by a deep forest-green bouclé reading nook.',
    amenities: [
      '270° Canopy Glazing',
      'Honed Travertine Executive Desk',
      'Private Espresso & Wine Bar',
      'Walk-In Dressing Alcove',
      'Dual-Vanity Limestone Bath',
      'Priority Dining Concierge',
    ],
    highlights: [
      'Complimentary pressing of two garments per stay',
      'Private evening chauffeur within St. Helena',
      'Dedicated high-speed private VLAN workspace',
    ],
    images: [
      {
        url: IMG_EXECUTIVE,
        alt: 'Executive Canopy Corner room with panoramic forest window and travertine desk',
        caption: 'Panoramic ridge view and travertine executive study',
      },
      {
        url: IMG_JUNIOR,
        alt: 'Warm natural wood and limestone architectural finishes',
        caption: 'Warm oak and plaster lounge atmosphere',
      },
      {
        url: HOTEL_HERO_IMAGE,
        alt: 'LIME HOTEL forest sanctuary architecture',
        caption: 'Upper ridge pavilion overlooking the botanical reserve',
      },
    ],
    status: 'Active',
    featured: true,
  },
  {
    id: 'room-junior-suite',
    slug: 'junior-hearth-suite',
    name: 'Junior Hearth Suite',
    category: 'Junior Suite',
    pricePerNight: 890,
    maxGuests: 4,
    bedType: 'King Bed + Living Salon',
    sizeSqm: 76,
    totalUnits: 4,
    floorWing: 'South Sanctuary Wing',
    viewType: 'Valley Ridge & Reflecting Pool',
    shortDescription:
      'Open-plan suite anchored by a floor-to-ceiling travertine fireplace dividing an intimate salon from the sleeping sanctuary.',
    fullDescription:
      'Crafted as a private residence for extended retreats, the Junior Hearth Suite centers around a dual-sided travertine hearth. A curved ivory bouclé sofa and bespoke bronze lighting create an effortless evening salon, while the adjoining balcony overlooks the valley mist.',
    amenities: [
      'Dual-Sided Travertine Fireplace',
      'Separate Living Salon & Balcony',
      'Freestanding Limestone Soaking Tub',
      'Curated Vinyl & Hi-Fi System',
      'Private Wine Cellar Fridge',
      'Dedicated Butler Pantry Access',
    ],
    highlights: [
      'Complimentary daily breakfast in-suite or at Canopy',
      '60-minute botanical massage credit per stay',
      'Flexible early check-in & late check-out subject to availability',
    ],
    images: [
      {
        url: IMG_JUNIOR,
        alt: 'Junior Hearth Suite featuring travertine fireplace and curved ivory sofa',
        caption: 'Living salon anchored by the custom travertine hearth',
      },
      {
        url: IMG_DELUXE,
        alt: 'Private balcony garden view at golden hour',
        caption: 'Sunlit outdoor terrace lounge',
      },
      {
        url: IMG_PRESIDENTIAL,
        alt: 'Warm twilight timber beams and architectural dining space',
        caption: 'Evening lighting and private sanctuary ambiance',
      },
    ],
    status: 'Active',
    featured: true,
  },
  {
    id: 'room-presidential',
    slug: 'lime-sanctuary-presidential-suite',
    name: 'Presidential Sanctuary Suite',
    category: 'Presidential Suite',
    pricePerNight: 1850,
    maxGuests: 4,
    bedType: 'Master King + Private Residence',
    sizeSqm: 165,
    totalUnits: 2,
    floorWing: 'Private Estate Pavilion',
    viewType: 'Private Plunge Pool & Misty Ridge',
    shortDescription:
      'Our flagship architectural residence featuring double-height timber trusses, private dining salon, hearth, and heated infinity plunge pool.',
    fullDescription:
      'Occupying its own secluded ridge pavilion, the Presidential Sanctuary Suite embodies the pinnacle of LIME HOTEL hospitality. Double-height reclaimed timber ceilings shelter a formal dining room for eight, wood-burning limestone hearth, private library, and expansive travertine terrace with a heated infinity plunge pool.',
    amenities: [
      'Private Heated Infinity Plunge Pool',
      'Formal Dining Pavilion for 8',
      '24-Hour Dedicated Estate Host',
      'Private Cedar Sauna & Rain Shower',
      'Wood-Burning Limestone Hearth',
      'Private Chauffeur Airport Transfers',
    ],
    highlights: [
      'Round-trip luxury SUV or helipad arrival coordination',
      'Private chef in-residence dinner for two included',
      'Unlimited access to private thermal hydrotherapy circuit',
    ],
    images: [
      {
        url: IMG_PRESIDENTIAL,
        alt: 'Presidential Sanctuary Suite with timber ceiling and private infinity plunge pool',
        caption: 'Grand timber salon opening onto the heated plunge pool terrace',
      },
      {
        url: IMG_JUNIOR,
        alt: 'Master sleeping sanctuary and travertine fireplace detail',
        caption: 'Master sleeping pavilion with custom bronze lighting',
      },
      {
        url: HOTEL_HERO_IMAGE,
        alt: 'LIME HOTEL Estate Pavilion exterior at sunset',
        caption: 'Secluded estate pavilion surrounded by coastal redwoods',
      },
    ],
    status: 'Active',
    featured: true,
  },
];

export function createSeedOffers(todayIso: string = getTodayIso()): SpecialOffer[] {
  return [
    {
      id: 'offer-botanical',
      title: 'Botanical Autumn & Winter Retreat',
      subtitle: '15% savings on stays of 3 nights or longer',
      code: 'BOTANICAL15',
      discountPercent: 15,
      validFrom: addDaysIso(todayIso, -30),
      validUntil: addDaysIso(todayIso, 180),
      minNights: 3,
      applicableCategories: 'All',
      active: true,
      description:
        'Unwind with three or more nights among the redwoods and enjoy 15% off our Best Available Rate plus complimentary morning thermal spa rituals.',
    },
    {
      id: 'offer-suite-indulgence',
      title: 'Suite Sanctuary Privilege',
      subtitle: '20% savings on Junior & Presidential Suites',
      code: 'SANCTUARY20',
      discountPercent: 20,
      validFrom: addDaysIso(todayIso, -15),
      validUntil: addDaysIso(todayIso, 120),
      minNights: 2,
      applicableCategories: ['Junior Suite', 'Presidential Suite'],
      active: true,
      description:
        'Elevate your stay in our Junior Hearth Suite or Presidential Sanctuary Suite with 20% off nightly rates and priority private dining.',
    },
    {
      id: 'offer-early-horizon',
      title: 'Advance Horizon Rate',
      subtitle: '10% savings for direct reservations',
      code: 'DIRECT10',
      discountPercent: 10,
      validFrom: addDaysIso(todayIso, -10),
      validUntil: addDaysIso(todayIso, 365),
      minNights: 1,
      applicableCategories: 'All',
      active: true,
      description:
        'Reserve directly through LIME HOTEL to unlock 10% preferred savings on any room or suite category, including flexible modification.',
    },
  ];
}

export function createSeedReservations(todayIso: string = getTodayIso()): Reservation[] {
  const mkRes = (
    id: string,
    referenceCode: string,
    room: Room,
    offsetStart: number,
    nights: number,
    adults: number,
    children: number,
    roomsCount: number,
    guest: Reservation['guest'],
    status: Reservation['status'],
    paymentStatus: Reservation['paymentStatus'],
    cardLast4: string,
    offer?: SpecialOffer,
  ): Reservation => {
    const checkIn = addDaysIso(todayIso, offsetStart);
    const checkOut = addDaysIso(checkIn, nights);
    return {
      id,
      referenceCode,
      roomId: room.id,
      roomName: room.name,
      roomCategory: room.category,
      checkIn,
      checkOut,
      nights,
      adults,
      children,
      roomsCount,
      guest,
      pricing: calculateBookingPricing(room.pricePerNight, nights, roomsCount, offer),
      status,
      paymentStatus,
      cardLast4,
      createdAt: `${addDaysIso(todayIso, offsetStart - 10)}T14:22:00Z`,
    };
  };

  const offers = createSeedOffers(todayIso);

  return [
    mkRes(
      'res-seed-1',
      'LIME-940218',
      SEED_ROOMS[3], // Junior Suite
      2,
      4,
      2,
      0,
      1,
      {
        fullName: 'Evelyn Mercer',
        email: 'evelyn.mercer@ateliermercer.com',
        phone: '+1 (415) 890-3321',
        country: 'United States',
        arrivalTime: '15:00',
        specialRequests: 'Hypoallergenic pillows and late afternoon herbal tea upon arrival.',
      },
      'Confirmed',
      'Paid',
      '4242',
      offers[1],
    ),
    mkRes(
      'res-seed-2',
      'LIME-718304',
      SEED_ROOMS[4], // Presidential Suite
      0,
      3,
      2,
      0,
      1,
      {
        fullName: 'Henrik Lindqvist',
        email: 'h.lindqvist@nordiccapital.se',
        phone: '+46 8 501 244 10',
        country: 'Sweden',
        arrivalTime: '14:00',
        specialRequests: 'Private chef tasting menu requested for second evening.',
      },
      'Checked In',
      'Paid',
      '8819',
    ),
    mkRes(
      'res-seed-3',
      'LIME-562901',
      SEED_ROOMS[1], // Deluxe
      -1,
      3,
      2,
      1,
      1,
      {
        fullName: 'Sophia Chen-Vandenberg',
        email: 'sophia@vandenbergstudio.co.uk',
        phone: '+44 20 7946 0812',
        country: 'United Kingdom',
        arrivalTime: '16:00',
        specialRequests: 'Ground-level garden terrace preferred.',
      },
      'Checked In',
      'Paid',
      '1094',
    ),
    mkRes(
      'res-seed-4',
      'LIME-382745',
      SEED_ROOMS[2], // Executive
      5,
      2,
      1,
      0,
      1,
      {
        fullName: 'Marcus Alverez',
        email: 'm.alverez@veridianarch.com',
        phone: '+1 (212) 555-0147',
        country: 'United States',
        arrivalTime: '18:00',
        specialRequests: 'Quiet corner suite near upper ridge.',
      },
      'Pending',
      'Pending',
      '5512',
    ),
    mkRes(
      'res-seed-5',
      'LIME-229184',
      SEED_ROOMS[0], // Standard
      -12,
      3,
      2,
      0,
      1,
      {
        fullName: 'Evelyn Mercer',
        email: 'evelyn.mercer@ateliermercer.com',
        phone: '+1 (415) 890-3321',
        country: 'United States',
        arrivalTime: '15:00',
        specialRequests: 'Early morning spa booking.',
      },
      'Confirmed',
      'Paid',
      '4242',
    ),
    mkRes(
      'res-seed-6',
      'LIME-109442',
      SEED_ROOMS[1], // Deluxe
      9,
      2,
      2,
      0,
      1,
      {
        fullName: 'Amélie Laurent',
        email: 'amelie@maisonlaurent.fr',
        phone: '+33 1 42 68 55 10',
        country: 'France',
        arrivalTime: '17:00',
        specialRequests: 'Champagne celebration setup.',
      },
      'Cancelled',
      'Refunded',
      '3714',
    ),
  ];
}

export const SEED_TESTIMONIALS: Testimonial[] = [
  {
    id: 'test-1',
    guestName: 'Claire Beaumont',
    roleOrOrigin: 'Architectural Director, Studio Beaumont Paris',
    stayRoom: 'Junior Hearth Suite',
    stayDuration: '4-night autumn stay',
    quote:
      'Every proportion at LIME HOTEL feels intentional—from the warmth of the travertine hearth to the silence of the olive courtyard at dawn. It is rare to find modern minimalism that feels this deeply welcoming.',
  },
  {
    id: 'test-2',
    guestName: 'Dr. Kenji Takahashi',
    roleOrOrigin: 'Chair of Design, Kyoto Urban Institute',
    stayRoom: 'Executive Canopy Corner',
    stayDuration: '3-night retreat',
    quote:
      'Waking above the forest canopy and walking straight into the thermal cedar spa transformed my schedule. The staff anticipated every request before we even voiced it.',
  },
  {
    id: 'test-3',
    guestName: 'Natalie & David Thorne',
    roleOrOrigin: 'Founders, Thorne Botanicals San Francisco',
    stayRoom: 'Presidential Sanctuary Suite',
    stayDuration: '5-night anniversary',
    quote:
      'Dining beside our private plunge pool while valley mist rolled through the redwoods was unforgettable. LIME HOTEL sets a new standard for understated luxury.',
  },
];

export const HOTEL_AMENITIES = [
  {
    index: '01',
    title: 'Botanical Thermal Spa',
    subtitle: 'Cedar saunas, cold plunge & herbal hydrotherapy',
    description:
      'Carved into limestone beneath the garden courtyard, our thermal sanctuary pairs wild-harvested eucalyptus steam rooms with mineral soaking pools and bespoke botanical bodywork.',
    hours: '07:00 – 21:00 Daily',
  },
  {
    index: '02',
    title: 'Canopy Tasting Kitchen',
    subtitle: 'Estate-grown seasonal gastronomy',
    description:
      'Led by Executive Chef Mateo Solis, our wood-fired kitchen celebrates biodynamic valley produce, heritage grains, and cellar pairings curated from neighboring family vineyards.',
    hours: 'Breakfast, Lunch & Evening Tasting',
  },
  {
    index: '03',
    title: 'Reflecting Infinity Pool',
    subtitle: 'Heated mineral water overlooking the valley',
    description:
      'Open year-round at a constant 31°C, our 28-meter travertine pool mirrors the surrounding canopy with private daybed cabanas and poolside botanical refreshments.',
    hours: '06:30 – 22:00 Daily',
  },
  {
    index: '04',
    title: 'Private Estate Concierge',
    subtitle: 'Chauffeur transfers & curated excursions',
    description:
      'From private vineyard tastings and guided redwood dawn walks to seamless electric SUV transfers, our dedicated concierge orchestrates every detail of your itinerary.',
    hours: '24-Hour Guest Desk',
  },
];
