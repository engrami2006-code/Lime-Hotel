import React, { useMemo, useState } from 'react';
import {
  LayoutDashboard,
  BedDouble,
  CalendarCheck,
  Users,
  Tag,
  Plus,
  Pencil,
  Trash2,
  RotateCcw,
  Check,
  X,
} from 'lucide-react';
import { useHotel } from '../context/HotelContext';
import type { Room, RoomCategory, SpecialOffer } from '../types/hotel';
import {
  addDaysIso,
  buildGuestDirectory,
  computeAdminMetrics,
  formatCurrency,
  formatDisplayDate,
  getTodayIso,
} from '../utils/bookingEngine';

type AdminTab = 'overview' | 'rooms' | 'reservations' | 'guests' | 'offers';

const ROOM_CATEGORIES: RoomCategory[] = [
  'Standard',
  'Deluxe',
  'Executive',
  'Junior Suite',
  'Presidential Suite',
];

export const AdminDashboardPage: React.FC = () => {
  const {
    rooms,
    reservations,
    offers,
    adminSaveRoom,
    adminDeleteRoom,
    adminUpdateReservationStatus,
    adminSaveOffer,
    adminDeleteOffer,
    resetAllDemoData,
  } = useHotel();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [resFilter, setResFilter] = useState<string>('All');
  const [guestSearch, setGuestSearch] = useState('');

  // Room Modal State
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [isRoomModalOpen, setIsRoomModalOpen] = useState(false);

  // Offer Modal State
  const [editingOffer, setEditingOffer] = useState<SpecialOffer | null>(null);
  const [isOfferModalOpen, setIsOfferModalOpen] = useState(false);

  // Inline quick price edit
  const [quickPrices, setQuickPrices] = useState<Record<string, string>>({});

  const todayIso = getTodayIso();
  const metrics = useMemo(
    () => computeAdminMetrics(rooms, reservations, todayIso),
    [rooms, reservations, todayIso],
  );
  const guestDirectory = useMemo(() => buildGuestDirectory(reservations), [reservations]);

  const filteredGuests = useMemo(() => {
    const q = guestSearch.trim().toLowerCase();
    if (!q) return guestDirectory;
    return guestDirectory.filter((g) =>
      `${g.fullName} ${g.email} ${g.country}`.toLowerCase().includes(q),
    );
  }, [guestDirectory, guestSearch]);

  const filteredReservations = useMemo(() => {
    if (resFilter === 'All') return reservations;
    return reservations.filter((r) => r.status === resFilter);
  }, [reservations, resFilter]);

  const maxCategoryRevenue = Math.max(
    1,
    ...metrics.revenueByCategory.map((item) => item.revenue),
  );

  const openNewRoomModal = () => {
    setEditingRoom({
      id: `room-${Date.now()}`,
      slug: `custom-suite-${Date.now()}`,
      name: '',
      category: 'Deluxe',
      pricePerNight: 520,
      maxGuests: 2,
      bedType: 'King Bed',
      sizeSqm: 50,
      totalUnits: 3,
      floorWing: 'Garden Wing',
      viewType: 'Botanical Courtyard',
      shortDescription: '',
      fullDescription: '',
      amenities: ['Organic Belgian Linen', 'High-Speed Fiber Wi-Fi', 'Espresso Bar'],
      highlights: ['Complimentary thermal spa access'],
      images: [
        {
          url: `${import.meta.env.BASE_URL}src/assets/images/room_deluxe_garden_1796857095145.jpg`,
          alt: 'LIME HOTEL suite interior',
          caption: 'Suite sanctuary interior',
        },
      ],
      status: 'Active',
      featured: false,
    });
    setIsRoomModalOpen(true);
  };

  const handleSaveRoomModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRoom || !editingRoom.name.trim()) return;
    adminSaveRoom({
      ...editingRoom,
      slug: editingRoom.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      fullDescription:
        editingRoom.fullDescription.trim() || editingRoom.shortDescription.trim(),
    });
    setIsRoomModalOpen(false);
    setEditingRoom(null);
  };

  const openNewOfferModal = () => {
    setEditingOffer({
      id: `offer-${Date.now()}`,
      title: '',
      subtitle: '',
      code: '',
      discountPercent: 15,
      validFrom: todayIso,
      validUntil: addDaysIso(todayIso, 90),
      minNights: 2,
      applicableCategories: 'All',
      active: true,
      description: '',
    });
    setIsOfferModalOpen(true);
  };

  const handleSaveOfferModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingOffer || !editingOffer.title.trim() || !editingOffer.code.trim()) return;
    adminSaveOffer({
      ...editingOffer,
      code: editingOffer.code.trim().toUpperCase(),
    });
    setIsOfferModalOpen(false);
    setEditingOffer(null);
  };

  const NAV_TABS: Array<{ id: AdminTab; label: string; icon: React.ReactNode }> = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'rooms', label: 'Rooms & Pricing', icon: <BedDouble className="w-4 h-4" /> },
    { id: 'reservations', label: 'Reservations', icon: <CalendarCheck className="w-4 h-4" /> },
    { id: 'guests', label: 'Guests', icon: <Users className="w-4 h-4" /> },
    { id: 'offers', label: 'Special Offers', icon: <Tag className="w-4 h-4" /> },
  ];

  return (
    <div className="bg-[#FAF8F4] min-h-screen pb-16">
      {/* Top Operations Header */}
      <div className="bg-[#143024] text-[#FAF8F4] border-b border-[#254B3B]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs tracking-[0.18em] uppercase text-[#8EC43B]">
              Hospitality Operations Console
            </p>
            <h1 className="font-serif text-3xl font-semibold text-[#FAF8F4]">
              LIME HOTEL Management
            </h1>
          </div>
          <button
            type="button"
            onClick={resetAllDemoData}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#FAF8F4] border border-[#315E4B] hover:bg-[#1B3F30] rounded-lg transition-colors self-start sm:self-auto whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#8EC43B]" />
            <span>Reset Sample Data</span>
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3 bg-white rounded-xl border border-[#E6E1D6] p-3 space-y-1">
          {NAV_TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[#143024] text-[#FAF8F4]'
                    : 'text-[#3C423E] hover:bg-[#EFECE4]'
                }`}
              >
                <span className={active ? 'text-[#8EC43B]' : 'text-[#5A605C]'}>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </aside>

        {/* Main Workspace */}
        <div className="lg:col-span-9 space-y-8">
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <>
              {/* 4 KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="bg-white rounded-xl border border-[#E6E1D6] p-5 space-y-1">
                  <p className="text-xs font-medium text-[#5A605C]">Total Bookings</p>
                  <p className="font-sans text-3xl font-semibold text-[#143024] tabular-nums tracking-tight">
                    {metrics.totalBookings}
                  </p>
                  <p className="text-xs text-[#25523F] tabular-nums">
                    {metrics.activeBookings} active · {metrics.cancelledBookings} cancelled
                  </p>
                </div>

                <div className="bg-white rounded-xl border border-[#E6E1D6] p-5 space-y-1">
                  <p className="text-xs font-medium text-[#5A605C]">Total Revenue</p>
                  <p className="font-sans text-3xl font-semibold text-[#143024] tabular-nums tracking-tight">
                    {formatCurrency(metrics.totalRevenue)}
                  </p>
                  <p className="text-xs text-[#5A605C] tabular-nums">
                    ADR: {formatCurrency(metrics.averageDailyRate)}
                  </p>
                </div>

                <div className="bg-white rounded-xl border border-[#E6E1D6] p-5 space-y-1">
                  <p className="text-xs font-medium text-[#5A605C]">Today Occupancy Rate</p>
                  <p className="font-sans text-3xl font-semibold text-[#143024] tabular-nums tracking-tight">
                    {metrics.occupancyRate}%
                  </p>
                  <p className="text-xs text-[#5A605C] tabular-nums">
                    {metrics.occupiedUnitsToday} of {metrics.totalInventoryUnits} suites occupied
                  </p>
                </div>

                <div className="bg-white rounded-xl border border-[#E6E1D6] p-5 space-y-1">
                  <p className="text-xs font-medium text-[#5A605C]">Available Rooms Today</p>
                  <p className="font-sans text-3xl font-semibold text-[#143024] tabular-nums tracking-tight">
                    {metrics.availableRoomsToday}
                  </p>
                  <p className="text-xs text-[#6C9B23] font-medium">Ready for arrival</p>
                </div>
              </div>

              {/* Charts Row */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                {/* Revenue by Room Tier SVG Chart */}
                <div className="xl:col-span-8 bg-white rounded-xl border border-[#E6E1D6] p-6 space-y-5">
                  <div className="flex items-baseline justify-between">
                    <h2 className="font-serif text-2xl font-semibold text-[#143024]">
                      Revenue by Room Category
                    </h2>
                    <span className="text-xs text-[#5A605C]">Active reservations</span>
                  </div>

                  <div className="space-y-4">
                    {metrics.revenueByCategory.map((row) => {
                      const pct = Math.round((row.revenue / maxCategoryRevenue) * 100);
                      return (
                        <div key={row.category} className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-medium text-[#1E211F]">
                              {row.category}{' '}
                              <span className="text-[#5A605C] font-normal">
                                ({row.bookings} {row.bookings === 1 ? 'booking' : 'bookings'})
                              </span>
                            </span>
                            <span className="font-mono font-semibold text-[#143024] tabular-nums">
                              {formatCurrency(row.revenue)}
                            </span>
                          </div>
                          <div className="h-2.5 w-full bg-[#EFECE4] rounded-full overflow-hidden">
                            <div
                              className="h-full bg-[#143024] rounded-full transition-all duration-300"
                              style={{ width: `${Math.max(pct, row.revenue > 0 ? 4 : 0)}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Occupancy Gauge SVG */}
                <div className="xl:col-span-4 bg-white rounded-xl border border-[#E6E1D6] p-6 flex flex-col items-center justify-center text-center space-y-4">
                  <h2 className="font-serif text-2xl font-semibold text-[#143024]">
                    Live Occupancy
                  </h2>
                  <svg width="140" height="140" viewBox="0 0 140 140" aria-hidden="true">
                    <circle
                      cx="70"
                      cy="70"
                      r="54"
                      fill="none"
                      stroke="#EFECE4"
                      strokeWidth="12"
                    />
                    <circle
                      cx="70"
                      cy="70"
                      r="54"
                      fill="none"
                      stroke="#8EC43B"
                      strokeWidth="12"
                      strokeDasharray={2 * Math.PI * 54}
                      strokeDashoffset={
                        2 * Math.PI * 54 * (1 - metrics.occupancyRate / 100)
                      }
                      strokeLinecap="round"
                      transform="rotate(-90 70 70)"
                    />
                    <text
                      x="70"
                      y="76"
                      textAnchor="middle"
                      className="font-sans text-2xl font-semibold fill-[#143024] tabular-nums"
                    >
                      {metrics.occupancyRate}%
                    </text>
                  </svg>
                  <p className="text-xs text-[#5A605C]">
                    {metrics.occupiedUnitsToday} suites occupied · {metrics.availableRoomsToday}{' '}
                    available tonight
                  </p>
                </div>
              </div>

              {/* Recent Reservations Snapshot */}
              <div className="bg-white rounded-xl border border-[#E6E1D6] overflow-hidden">
                <div className="px-6 py-4 border-b border-[#EFECE4] flex items-center justify-between">
                  <h2 className="font-serif text-2xl font-semibold text-[#143024]">
                    Recent Reservations
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('reservations')}
                    className="text-xs font-medium text-[#143024] underline cursor-pointer"
                  >
                    Manage All
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-[#FAF8F4] text-xs text-[#5A605C] border-b border-[#EFECE4]">
                      <tr>
                        <th className="py-3 px-5 font-medium">Reference</th>
                        <th className="py-3 px-5 font-medium">Guest</th>
                        <th className="py-3 px-5 font-medium">Suite</th>
                        <th className="py-3 px-5 font-medium">Dates</th>
                        <th className="py-3 px-5 font-medium">Status</th>
                        <th className="py-3 px-5 font-medium text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EFECE4]">
                      {reservations.slice(0, 5).map((r) => (
                        <tr key={r.id} className="hover:bg-[#FAF8F4]/70">
                          <td className="py-3 px-5 font-mono text-xs font-semibold text-[#143024] tabular-nums whitespace-nowrap">
                            {r.referenceCode}
                          </td>
                          <td className="py-3 px-5 font-medium text-[#1E211F] whitespace-nowrap">
                            {r.guest.fullName}
                          </td>
                          <td className="py-3 px-5 text-[#4B524E]">{r.roomName}</td>
                          <td className="py-3 px-5 text-xs text-[#5A605C] tabular-nums whitespace-nowrap">
                            {formatDisplayDate(r.checkIn)} – {formatDisplayDate(r.checkOut)}
                          </td>
                          <td className="py-3 px-5 text-xs font-semibold whitespace-nowrap">
                            <span
                              className={
                                r.status === 'Cancelled'
                                  ? 'text-[#B42318]'
                                  : r.status === 'Pending'
                                    ? 'text-[#9A6700]'
                                    : 'text-[#25523F]'
                              }
                            >
                              {r.status}
                            </span>
                          </td>
                          <td className="py-3 px-5 text-right font-semibold text-[#143024] tabular-nums">
                            {formatCurrency(r.pricing.total)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {/* TAB 2: ROOMS & PRICING */}
          {activeTab === 'rooms' && (
            <div className="bg-white rounded-xl border border-[#E6E1D6] overflow-hidden">
              <div className="px-6 py-5 border-b border-[#EFECE4] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-serif text-2xl font-semibold text-[#143024]">
                    Rooms &amp; Rate Management
                  </h2>
                  <p className="text-xs text-[#5A605C]">
                    Update nightly rates inline, add new categories, or manage inventory units.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openNewRoomModal}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#143024] hover:bg-[#1B3F30] text-[#FAF8F4] text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="w-4 h-4 text-[#8EC43B]" />
                  <span>Add Room Listing</span>
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#FAF8F4] text-xs text-[#5A605C] border-b border-[#EFECE4]">
                    <tr>
                      <th className="py-3 px-5 font-medium">Room Name</th>
                      <th className="py-3 px-5 font-medium">Category</th>
                      <th className="py-3 px-5 font-medium">Units</th>
                      <th className="py-3 px-5 font-medium">Nightly Rate (USD)</th>
                      <th className="py-3 px-5 font-medium">Status</th>
                      <th className="py-3 px-5 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFECE4]">
                    {rooms.map((room) => {
                      const draftPrice = quickPrices[room.id] ?? String(room.pricePerNight);
                      const priceChanged = Number(draftPrice) !== room.pricePerNight;

                      return (
                        <tr key={room.id} className="hover:bg-[#FAF8F4]/70">
                          <td className="py-3.5 px-5 font-medium text-[#143024]">
                            {room.name}
                            <span className="block text-xs text-[#5A605C] font-normal">
                              {room.sizeSqm} m² · Max {room.maxGuests} guests
                            </span>
                          </td>
                          <td className="py-3.5 px-5 text-[#4B524E]">{room.category}</td>
                          <td className="py-3.5 px-5 tabular-nums">{room.totalUnits}</td>
                          <td className="py-3.5 px-5">
                            <div className="flex items-center gap-2">
                              <input
                                type="number"
                                min={50}
                                aria-label={`Nightly price for ${room.name}`}
                                value={draftPrice}
                                onChange={(e) =>
                                  setQuickPrices((prev) => ({
                                    ...prev,
                                    [room.id]: e.target.value,
                                  }))
                                }
                                className="w-24 h-8 px-2.5 rounded border border-[#DCD6C8] bg-[#FAF8F4] text-sm font-mono tabular-nums"
                              />
                              {priceChanged && (
                                <button
                                  type="button"
                                  aria-label={`Save price for ${room.name}`}
                                  onClick={() => {
                                    const val = Number(draftPrice);
                                    if (val > 0) {
                                      adminSaveRoom({ ...room, pricePerNight: val });
                                    }
                                  }}
                                  className="px-2.5 h-8 rounded bg-[#143024] text-white text-xs font-medium cursor-pointer"
                                >
                                  Save
                                </button>
                              )}
                            </div>
                          </td>
                          <td className="py-3.5 px-5">
                            <button
                              type="button"
                              onClick={() =>
                                adminSaveRoom({
                                  ...room,
                                  status: room.status === 'Active' ? 'Maintenance' : 'Active',
                                })
                              }
                              className={`text-xs font-semibold underline cursor-pointer ${
                                room.status === 'Active' ? 'text-[#25523F]' : 'text-[#9A6700]'
                              }`}
                            >
                              {room.status}
                            </button>
                          </td>
                          <td className="py-3.5 px-5 text-right">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                aria-label={`Edit ${room.name}`}
                                onClick={() => {
                                  setEditingRoom(room);
                                  setIsRoomModalOpen(true);
                                }}
                                className="p-1.5 rounded hover:bg-[#EFECE4] text-[#143024] cursor-pointer"
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                aria-label={`Delete ${room.name}`}
                                onClick={() => adminDeleteRoom(room.id)}
                                className="p-1.5 rounded hover:bg-[#FEF3F2] text-[#B42318] cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: RESERVATIONS */}
          {activeTab === 'reservations' && (
            <div className="bg-white rounded-xl border border-[#E6E1D6] overflow-hidden">
              <div className="px-6 py-5 border-b border-[#EFECE4] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <h2 className="font-serif text-2xl font-semibold text-[#143024]">
                  Manage Reservations
                </h2>
                <div className="flex flex-wrap gap-1.5">
                  {['All', 'Confirmed', 'Pending', 'Checked In', 'Cancelled'].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setResFilter(s)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                        resFilter === s
                          ? 'bg-[#143024] text-[#FAF8F4]'
                          : 'bg-[#EFECE4] text-[#3C423E]'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#FAF8F4] text-xs text-[#5A605C] border-b border-[#EFECE4]">
                    <tr>
                      <th className="py-3 px-5 font-medium">Ref</th>
                      <th className="py-3 px-5 font-medium">Guest</th>
                      <th className="py-3 px-5 font-medium">Suite &amp; Stay</th>
                      <th className="py-3 px-5 font-medium">Status</th>
                      <th className="py-3 px-5 font-medium text-right">Total</th>
                      <th className="py-3 px-5 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFECE4]">
                    {filteredReservations.map((res) => (
                      <tr key={res.id} className="hover:bg-[#FAF8F4]/70">
                        <td className="py-3.5 px-5 font-mono text-xs font-semibold text-[#143024] tabular-nums">
                          {res.referenceCode}
                        </td>
                        <td className="py-3.5 px-5">
                          <span className="font-medium text-[#1E211F] block">
                            {res.guest.fullName}
                          </span>
                          <span className="text-xs text-[#5A605C]">{res.guest.email}</span>
                        </td>
                        <td className="py-3.5 px-5">
                          <span className="text-[#1E211F] block">{res.roomName}</span>
                          <span className="text-xs text-[#5A605C] tabular-nums">
                            {formatDisplayDate(res.checkIn)} – {formatDisplayDate(res.checkOut)}
                          </span>
                        </td>
                        <td className="py-3.5 px-5 text-xs font-semibold">
                          <span
                            className={
                              res.status === 'Cancelled'
                                ? 'text-[#B42318]'
                                : res.status === 'Pending'
                                  ? 'text-[#9A6700]'
                                  : 'text-[#25523F]'
                            }
                          >
                            {res.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-5 text-right font-semibold text-[#143024] tabular-nums">
                          {formatCurrency(res.pricing.total)}
                        </td>
                        <td className="py-3.5 px-5 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            {res.status === 'Pending' && (
                              <button
                                type="button"
                                onClick={() => adminUpdateReservationStatus(res.id, 'Confirmed')}
                                className="px-2.5 py-1 rounded bg-[#143024] text-[#FAF8F4] text-xs font-medium cursor-pointer"
                              >
                                Confirm
                              </button>
                            )}
                            {res.status === 'Confirmed' && (
                              <button
                                type="button"
                                onClick={() => adminUpdateReservationStatus(res.id, 'Checked In')}
                                className="px-2.5 py-1 rounded bg-[#EFECE4] text-[#143024] hover:bg-[#143024] hover:text-white text-xs font-medium cursor-pointer"
                              >
                                Check In
                              </button>
                            )}
                            {res.status !== 'Cancelled' && (
                              <button
                                type="button"
                                onClick={() => adminUpdateReservationStatus(res.id, 'Cancelled')}
                                className="px-2.5 py-1 rounded border border-[#F2C7C4] text-[#B42318] hover:bg-[#FEF3F2] text-xs font-medium cursor-pointer"
                              >
                                Cancel
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 4: GUESTS */}
          {activeTab === 'guests' && (
            <div className="bg-white rounded-xl border border-[#E6E1D6] overflow-hidden">
              <div className="px-6 py-5 border-b border-[#EFECE4] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-serif text-2xl font-semibold text-[#143024]">
                    Guest Directory
                  </h2>
                  <p className="text-xs text-[#5A605C]">
                    Patronage history, total spend, and loyalty recognition tiers.
                  </p>
                </div>
                <input
                  type="search"
                  placeholder="Search guest name or email..."
                  aria-label="Search guest directory"
                  value={guestSearch}
                  onChange={(e) => setGuestSearch(e.target.value)}
                  className="h-9 px-3 rounded-lg bg-[#FAF8F4] border border-[#DCD6C8] text-sm w-full sm:w-64"
                />
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#FAF8F4] text-xs text-[#5A605C] border-b border-[#EFECE4]">
                    <tr>
                      <th className="py-3 px-5 font-medium">Guest</th>
                      <th className="py-3 px-5 font-medium">Country</th>
                      <th className="py-3 px-5 font-medium">Tier</th>
                      <th className="py-3 px-5 font-medium">Stays</th>
                      <th className="py-3 px-5 font-medium">Last Check-In</th>
                      <th className="py-3 px-5 font-medium text-right">Lifetime Spend</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFECE4]">
                    {filteredGuests.map((g) => (
                      <tr key={g.email} className="hover:bg-[#FAF8F4]/70">
                        <td className="py-3.5 px-5">
                          <span className="font-medium text-[#143024] block">{g.fullName}</span>
                          <span className="text-xs text-[#5A605C]">{g.email}</span>
                        </td>
                        <td className="py-3.5 px-5 text-[#4B524E]">{g.country}</td>
                        <td className="py-3.5 px-5 text-xs font-semibold text-[#6C9B23]">
                          {g.tier}
                        </td>
                        <td className="py-3.5 px-5 tabular-nums">{g.totalStays}</td>
                        <td className="py-3.5 px-5 text-xs text-[#5A605C] tabular-nums">
                          {formatDisplayDate(g.lastCheckIn)}
                        </td>
                        <td className="py-3.5 px-5 text-right font-semibold text-[#143024] tabular-nums">
                          {formatCurrency(g.totalSpent)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 5: SPECIAL OFFERS */}
          {activeTab === 'offers' && (
            <div className="bg-white rounded-xl border border-[#E6E1D6] overflow-hidden">
              <div className="px-6 py-5 border-b border-[#EFECE4] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-serif text-2xl font-semibold text-[#143024]">
                    Special Offers &amp; Privilege Codes
                  </h2>
                  <p className="text-xs text-[#5A605C]">
                    Active offers appear immediately on the LIME HOTEL Home Page and apply at
                    checkout.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openNewOfferModal}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#143024] hover:bg-[#1B3F30] text-[#FAF8F4] text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="w-4 h-4 text-[#8EC43B]" />
                  <span>Create Offer</span>
                </button>
              </div>

              <div className="divide-y divide-[#EFECE4]">
                {offers.map((offer) => (
                  <div
                    key={offer.id}
                    className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-3 text-xs">
                        <span className="font-mono font-semibold text-[#143024]">
                          {offer.code}
                        </span>
                        <span className="text-[#6C9B23] font-semibold tabular-nums">
                          {offer.discountPercent}% Off
                        </span>
                        <span className="text-[#5A605C]">
                          Min {offer.minNights} nights · Valid until{' '}
                          {formatDisplayDate(offer.validUntil)}
                        </span>
                      </div>
                      <h3 className="font-serif text-xl font-semibold text-[#143024]">
                        {offer.title}
                      </h3>
                      <p className="text-sm text-[#4B524E]">{offer.description}</p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => adminSaveOffer({ ...offer, active: !offer.active })}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                          offer.active
                            ? 'bg-[#E8F1DA] text-[#143024]'
                            : 'bg-[#EFECE4] text-[#5A605C]'
                        }`}
                      >
                        {offer.active ? 'Active' : 'Paused'}
                      </button>
                      <button
                        type="button"
                        aria-label={`Edit offer ${offer.code}`}
                        onClick={() => {
                          setEditingOffer(offer);
                          setIsOfferModalOpen(true);
                        }}
                        className="p-1.5 rounded hover:bg-[#EFECE4] text-[#143024] cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete offer ${offer.code}`}
                        onClick={() => adminDeleteOffer(offer.id)}
                        className="p-1.5 rounded hover:bg-[#FEF3F2] text-[#B42318] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add / Edit Room Modal */}
      {isRoomModalOpen && editingRoom && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="room-modal-title"
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleSaveRoomModal}
            className="bg-white rounded-xl border border-[#E6E1D6] max-w-lg w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#EFECE4]">
              <h2 id="room-modal-title" className="font-serif text-2xl font-semibold text-[#143024]">
                {rooms.some((r) => r.id === editingRoom.id) ? 'Edit Room Listing' : 'Add Room Listing'}
              </h2>
              <button
                type="button"
                aria-label="Close room editor"
                onClick={() => setIsRoomModalOpen(false)}
                className="p-1.5 rounded hover:bg-[#EFECE4] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#5A605C] mb-1">Room Name *</label>
              <input
                type="text"
                required
                value={editingRoom.name}
                onChange={(e) => setEditingRoom({ ...editingRoom, name: e.target.value })}
                placeholder="e.g. Vineyard Pavilion Suite"
                className="w-full h-10 px-3 rounded-lg bg-[#FAF8F4] border border-[#DCD6C8] text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#5A605C] mb-1">Category</label>
                <select
                  value={editingRoom.category}
                  onChange={(e) =>
                    setEditingRoom({ ...editingRoom, category: e.target.value as RoomCategory })
                  }
                  className="w-full h-10 px-3 rounded-lg bg-[#FAF8F4] border border-[#DCD6C8] text-sm"
                >
                  {ROOM_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#5A605C] mb-1">
                  Nightly Rate (USD)
                </label>
                <input
                  type="number"
                  min={50}
                  required
                  value={editingRoom.pricePerNight}
                  onChange={(e) =>
                    setEditingRoom({ ...editingRoom, pricePerNight: Number(e.target.value) })
                  }
                  className="w-full h-10 px-3 rounded-lg bg-[#FAF8F4] border border-[#DCD6C8] text-sm tabular-nums"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#5A605C] mb-1">Max Guests</label>
                <input
                  type="number"
                  min={1}
                  max={8}
                  value={editingRoom.maxGuests}
                  onChange={(e) =>
                    setEditingRoom({ ...editingRoom, maxGuests: Number(e.target.value) })
                  }
                  className="w-full h-10 px-3 rounded-lg bg-[#FAF8F4] border border-[#DCD6C8] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#5A605C] mb-1">Size (m²)</label>
                <input
                  type="number"
                  min={20}
                  value={editingRoom.sizeSqm}
                  onChange={(e) =>
                    setEditingRoom({ ...editingRoom, sizeSqm: Number(e.target.value) })
                  }
                  className="w-full h-10 px-3 rounded-lg bg-[#FAF8F4] border border-[#DCD6C8] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#5A605C] mb-1">Units</label>
                <input
                  type="number"
                  min={1}
                  value={editingRoom.totalUnits}
                  onChange={(e) =>
                    setEditingRoom({ ...editingRoom, totalUnits: Number(e.target.value) })
                  }
                  className="w-full h-10 px-3 rounded-lg bg-[#FAF8F4] border border-[#DCD6C8] text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#5A605C] mb-1">
                Short Description *
              </label>
              <textarea
                rows={3}
                required
                value={editingRoom.shortDescription}
                onChange={(e) =>
                  setEditingRoom({ ...editingRoom, shortDescription: e.target.value })
                }
                className="w-full p-3 rounded-lg bg-[#FAF8F4] border border-[#DCD6C8] text-sm resize-none"
              />
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setIsRoomModalOpen(false)}
                className="px-4 py-2 text-sm border border-[#DCD6C8] rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-5 py-2 text-sm font-medium bg-[#143024] text-[#FAF8F4] rounded-lg cursor-pointer"
              >
                <Check className="w-4 h-4 text-[#8EC43B]" />
                <span>Save Room</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add / Edit Offer Modal */}
      {isOfferModalOpen && editingOffer && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="offer-modal-title"
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleSaveOfferModal}
            className="bg-white rounded-xl border border-[#E6E1D6] max-w-lg w-full p-6 space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#EFECE4]">
              <h2 id="offer-modal-title" className="font-serif text-2xl font-semibold text-[#143024]">
                Special Offer Privilege
              </h2>
              <button
                type="button"
                aria-label="Close offer editor"
                onClick={() => setIsOfferModalOpen(false)}
                className="p-1.5 rounded hover:bg-[#EFECE4] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#5A605C] mb-1">Offer Title *</label>
              <input
                type="text"
                required
                value={editingOffer.title}
                onChange={(e) => setEditingOffer({ ...editingOffer, title: e.target.value })}
                placeholder="e.g. Spring Vineyard Privilege"
                className="w-full h-10 px-3 rounded-lg bg-[#FAF8F4] border border-[#DCD6C8] text-sm"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#5A605C] mb-1">Code *</label>
                <input
                  type="text"
                  required
                  value={editingOffer.code}
                  onChange={(e) => setEditingOffer({ ...editingOffer, code: e.target.value })}
                  placeholder="SPRING20"
                  className="w-full h-10 px-3 rounded-lg bg-[#FAF8F4] border border-[#DCD6C8] text-sm font-mono uppercase"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#5A605C] mb-1">Discount %</label>
                <input
                  type="number"
                  min={5}
                  max={60}
                  value={editingOffer.discountPercent}
                  onChange={(e) =>
                    setEditingOffer({
                      ...editingOffer,
                      discountPercent: Number(e.target.value),
                    })
                  }
                  className="w-full h-10 px-3 rounded-lg bg-[#FAF8F4] border border-[#DCD6C8] text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#5A605C] mb-1">Min Nights</label>
                <input
                  type="number"
                  min={1}
                  max={14}
                  value={editingOffer.minNights}
                  onChange={(e) =>
                    setEditingOffer({ ...editingOffer, minNights: Number(e.target.value) })
                  }
                  className="w-full h-10 px-3 rounded-lg bg-[#FAF8F4] border border-[#DCD6C8] text-sm tabular-nums"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#5A605C] mb-1">Subtitle</label>
              <input
                type="text"
                value={editingOffer.subtitle}
                onChange={(e) => setEditingOffer({ ...editingOffer, subtitle: e.target.value })}
                placeholder="20% off 2+ nights"
                className="w-full h-10 px-3 rounded-lg bg-[#FAF8F4] border border-[#DCD6C8] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#5A605C] mb-1">Description</label>
              <textarea
                rows={3}
                value={editingOffer.description}
                onChange={(e) =>
                  setEditingOffer({ ...editingOffer, description: e.target.value })
                }
                className="w-full p-3 rounded-lg bg-[#FAF8F4] border border-[#DCD6C8] text-sm resize-none"
              />
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setIsOfferModalOpen(false)}
                className="px-4 py-2 text-sm border border-[#DCD6C8] rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-sm font-medium bg-[#143024] text-[#FAF8F4] rounded-lg cursor-pointer"
              >
                Save Offer
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
